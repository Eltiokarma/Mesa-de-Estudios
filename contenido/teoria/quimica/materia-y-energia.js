/*
 * Teoría de «Materia y energía» (quimica.materia-y-energia). Molde: docs/teoria.md y docs/molde-unidad.md. Compañera: Bruna (castora), voz resolutiva y cálida.
 * Fuente del contenido: docs/teoria/matriz/quimica.json (unidad 1), docs/teoria/fuentes/historia-ecuaciones-1.pdf
 * (p. 25) y las precisiones de Química del expediente. Errores: docs/investigacion/quimica-materia-nomenclatura-
 * organica-ideas-erroneas.md (MA), atomo-enlace (EN, AT) y gases-soluciones (GQ); los QM- son hipótesis nuevas.
 *
 * Ficha de tarea (diseno-y-animacion)
 *   Promesa: clasificar una muestra por sus partículas y decidir qué hace el calor y la energía con ella.
 *   Persona y condiciones: alumno de 5.º de secundaria o preuniversitario, celular de gama baja a 360 px, sin audio,
 *     a veces sin conexión.
 *   Resultado observable: clasifica una muestra nueva, dice si un cambio es físico, químico o nuclear y calcula
 *     Q = m·cₑ·ΔT, Q = m·L y E = Δm·c² con sus unidades.
 *   Orden de atención: 1.º la lupa (qué partículas hay) · 2.º la lectura en vivo · acción: probar casos · fondo: Bruna.
 *   Estados: juego sin tocar · casos probados · predicción abierta · revelado · paso a paso · caso nuevo · acierto · «No sé».
 *   Duda que resuelve: ¿lo uniforme es puro?, ¿el calor siempre sube la temperatura?, ¿de dónde sale la energía nuclear?
 *
 * Etapa 2 (17 nov 2026, docs/etapa2/propuesta-quimica.md y decisiones.md): cinco ideas, sustancia-mezcla,
 * propiedades (nueva), fisico-quimico-nuclear, calor-sensible-latente y masa-energia, todas contra el contrato «se
 * entiende sin profesor» (misión, leyenda, datos, 15 ejemplos por idea): la unidad declara calidad: 2. Después, la
 * mesa de revisión (decisiones.md, «Cambios posteriores») devolvió la vida media: idea 6, vida-media, con el hueso de
 * carbono-14 de la idea 3 (lupa de átomos, quim-vasos) y su curva de masa (quim-cocina).
 * Un dibujo es de partículas o de variables, nunca de los dos. Partículas (ideas 1 y 3, piezas quim-vasos y
 * quim-particulas): la paleta de elementos (nucleo/elementos.js, var(--el-*)) con su relleno (O lleno, H hueco, Na con
 * punto o con su signo de ion). Variables (ideas 2, 4, 5 y 6, pieza quim-cocina): un color fijo por magnitud en toda la
 * unidad (molde §5b, Gerson, 17 nov), en la teoría y en la práctica. La tabla es COLORES (abajo, exportada como
 * `colores`): masa (m, Δm, m₀) naranja; volumen (V) y el lado de un cubo turquesa; densidad (ρ) violeta; calor (Q) violeta; cₑ y L turquesa;
 * temperatura y ΔT verde; energía (E) violeta; c y c² turquesa; la energía de un balón verde; el número de balones
 * carmín; el tiempo (t) turquesa; la vida media (t₁/₂) violeta; las vidas medias que caben (n) carmín; el factor 1,8
 * de las escalas, turquesa. La prueba de la
 * unidad la compara con lo que se pinta, y cada generador de la práctica la copia en sus `variables` (con `mag`):
 * plantillas/materia-energia/colores.test.js los compara con esta tabla. Letras: cₑ es el calor específico porque c es la rapidez de la luz; T es la
 * temperatura (en física también es el período o la dimensión tiempo: es la notación de los libros).
 * Fuentes (no van al alumno): OpenStax Chemistry 2e §1.2 y §10.3; IUPAC; NIST (c = 299 792 458 m/s, aquí 3 × 10⁸).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/materia-energia/motor.js'), () => require('../../../nucleo/materia3d.js')) : fabrica(root.Kit, root.MotorMateria, () => root.Materia3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, Motor, materia3d) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  // Un color fijo por magnitud en toda la unidad (molde §5b): la tabla de la unidad, la misma en la teoría y en la
  // práctica. Va sin el prefijo «c-» (o, i, f, h, d), como en las `variables` de los generadores.
  const COLORES = {
    masa: 'o', volumen: 'i', longitud: 'i', densidad: 'f', calor: 'f', 'por gramo': 'i', temperatura: 'd', energía: 'f', luz: 'i',
    'energía de un balón': 'd', balones: 'h', tiempo: 'i', 'vida media': 'f', 'vidas medias': 'h', factor: 'i',
  };
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = l => l[Math.floor(r() * l.length)];
    return r;
  }
  function opciones(correcta, distractores, fmt) {
    const vistos = new Set([fmt(correcta)]);
    const ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      const txt = fmt(d.valor);
      if (vistos.has(txt) || !Number.isFinite(d.valor)) continue;
      vistos.add(txt);
      ops.push({ id: d.id, texto: txt, error: d.error, siFuera: d.siFuera });
    }
    return ops.slice(0, 4);
  }
  // 9 × 10¹³ (notación científica con superíndices).
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  // Entre 0,01 y 10 000 va el número tal cual (3 g, no 3 × 10⁰ g).
  function cien(x, d = 1) {
    if (x === 0) return '0';
    if (Math.abs(x) >= 0.01 && Math.abs(x) < 1e4) return f(x, 3);
    let e = Math.floor(Math.log10(Math.abs(x))), mant = x / 10 ** e;
    if (Math.abs(+mant.toFixed(d)) >= 10) { e += 1; mant /= 10; }
    return `${f(mant, d)} × 10${String(e).split('').map(c => SUP[c]).join('')}`;
  }

  // ---------- Idea 1: ¿sustancia pura o mezcla? Se cuentan las clases de partícula ----------
  // Rehecha el 17 nov contra el contrato «se entiende sin profesor» (docs/plan-calidad.md §3; propuesta aprobada en
  // docs/etapa2/propuesta-quimica.md, con docs/etapa2/decisiones.md). Primera pantalla: tres vasos sobre una mesa (pieza
  // quim-vasos, objetos de prueba) y, al jugar, la lupa debajo de cada uno.
  // Cambia: lo que se echa al agua y cuánto se revuelve · Permanece: el vaso de agua destilada al lado, como referencia ·
  // Progresa: el montoncito del fondo se disuelve hasta que el vaso se ve igual que el de agua sola · Se reserva: el
  // hielo (una sustancia en dos fases), que es la predicción · Debe verse: cuántas clases de partícula hay y si forman
  // una fase o dos.
  // Un dibujo de partículas, nunca de variables: los átomos van con la paleta de elementos (AT1, `el`) y los vasos en
  // tinta. Los pares que no se distinguen (C–Na, N–Fe; Elementos.CERCANOS) no comparten dibujo: por eso el trío de
  // «Lee» y «Mira» es agua destilada, agua con azúcar y agua con aceite (la propuesta decía sal; sal y aceite juntarían
  // Na con C). La sal sale en el juego y en los ejemplos, nunca junto al azúcar ni al aceite. Lo comprueba
  // contenido/teoria/quimica/materia-y-energia.test.js en todos los dibujos de la idea.
  // La sal se dibuja como un par de iones, Na⁺ y Cl⁻, con su signo dentro de cada átomo (Gerson, 17 nov: «ponerle las
  // cargas desde ya»). La leyenda dice que son partículas con carga; el porqué de la carga es de estructura atómica y de
  // enlace (punto 9), y aquí no se explica. El agua es «destilada» y no «hervida»: el agua hervida de la llave conserva sales disueltas.
  // La clasificación la decide el motor de la escena materia-energia (MotorMateria.clasificarCaja y contarSistema), con
  // la misma lista de partículas que dibuja la lupa (regla 1).
  // Códigos: MA9 (dos clases de átomo = compuesto, o hielo y agua = dos sustancias), MA10 (uniforme a la vista = pura),
  // QM-HOMO (mezcla de una fase porque «todo es agua»), y las hipótesis nuevas QM-HETERO (dos clases repartidas = dos
  // fases), QM-FASE-DISUELTO (lo disuelto como fase aparte), QM-CADA-COSA (cada cosa nombrada, una fase), QM-INVIERTE
  // (fases y componentes al revés) y AQ-rama-por-sustancia (la rama se elige por la sustancia, no por la tarea).
  const AT1 = {
    H: { el: 'H', estilo: 'hueco', r: 3.6 }, O: { el: 'O', estilo: 'lleno', r: 5 }, C: { el: 'C', estilo: 'lleno', r: 4.2 },
    N: { el: 'N', estilo: 'lleno', r: 5 }, Na: { el: 'Na', estilo: 'punto', r: 5, carga: '+' }, Cl: { el: 'Cl', estilo: 'lleno', r: 5.6, carga: '-' },
    Si: { el: 'Si', estilo: 'punto', r: 5 }, Cu: { el: 'Cu', estilo: 'lleno', r: 6 }, Sn: { el: 'Sn', estilo: 'punto', r: 6 },
    // El mismo hidrógeno, más chico, para las moléculas de muchos átomos (propano, alcohol): así caben todos sus átomos.
    h: { el: 'H', estilo: 'hueco', r: 3 },
  };
  const ESP1 = {
    H2O: [['O', 0, -1.5], ['H', -5.5, 3.5], ['H', 5.5, 3.5]], NaCl: [['Na', -5.2, 0], ['Cl', 5.6, 0]],
    azucar: [['C', -5, -2.5], ['C', 5, -2.5], ['H', 0, -4], ['O', 0, 4]],
    aceite: [['C', -5.5, 2], ['C', 0, -2], ['C', 5.5, 2]], SiO2: [['O', -6, 0], ['O', 6, 0], ['Si', 0, 0]],
    O2: [['O', -4, 0], ['O', 4, 0]], N2: [['N', -4, 0], ['N', 4, 0]], O3: [['O', -5, 2], ['O', 0, -2.5], ['O', 5, 2]],
    CO2: [['O', -6, 0], ['O', 6, 0], ['C', 0, 0]], Cu: [['Cu', 0, 0]], Sn: [['Sn', 0, 0]],
    // La sal disuelta (Gerson, 17 nov): sus iones se separan y quedan sueltos entre las moléculas de agua. En el cristal
    // y en el fondo sin disolver siguen juntos, como par NaCl.
    'Na+': [['Na', 0, 0]], 'Cl-': [['Cl', 0, 0]],
  };
  const NOM1 = { H2O: 'agua (H₂O)', NaCl: 'sal (NaCl)', 'Na+': 'ion sodio (Na⁺)', 'Cl-': 'ion cloruro (Cl⁻)', azucar: 'azúcar', aceite: 'aceite', SiO2: 'arena (SiO₂)', O2: 'oxígeno (O₂)',
    N2: 'nitrógeno (N₂)', O3: 'ozono (O₃)', CO2: 'dióxido de carbono (CO₂)', Cu: 'cobre (Cu)', Sn: 'estaño (Sn)' };
  // La fórmula que entiende el motor por cada especie dibujada (el aceite es una mezcla de grasas: va como una sustancia).
  // Los iones sueltos de la sal disuelta cuentan como NaCl, una vez por par (el Cl⁻ no se cuenta aparte).
  const FORMULA1 = { H2O: { formula: 'H2O' }, NaCl: { formula: 'NaCl' }, 'Na+': { formula: 'NaCl' }, azucar: { formula: 'C12H22O11' }, aceite: { formula: 'C18H34O2', sustancia: 'aceite' },
    SiO2: { formula: 'SiO2' }, O2: { formula: 'O2' }, N2: { formula: 'N2' }, O3: { formula: 'O3' }, CO2: { formula: 'CO2' }, Cu: { formula: 'Cu' }, Sn: { formula: 'Sn' } };
  const mesa1 = (recipientes, extra = {}) => ({ datos: Object.assign({ atomos: AT1, especies: ESP1, nombres: NOM1, clave: true, recipientes }, extra), estado: {} });
  // Las partículas de una lupa como las cuenta el motor: cada capa de la lupa es una fase.
  const listaDe = capas => capas.flatMap((c, k) => (c.particulas || []).filter(p => p.n > 0 && p.e !== 'Cl-').map(p => Object.assign({ n: p.n, fase: `fase ${k + 1}` }, FORMULA1[p.e])));
  // Lo disuelto, en la lupa: la sal como iones sueltos, Na⁺ y Cl⁻; lo demás, como su partícula.
  const disuelto = (e, n) => (e === 'NaCl' ? [{ e: 'Na+', n }, { e: 'Cl-', n }] : [{ e, n }]);
  // elemento | compuesto | homogenea | heterogenea, según el motor.
  const claseDe = capas => { const c = Motor.clasificarCaja(listaDe(capas)); return c.pura ? c.tipo : c.sistema === 'homogéneo' ? 'homogenea' : 'heterogenea'; };
  const dR = t => ({ v: 'c-f', t });

  // Los recipientes que se repiten: el agua destilada de referencia y el trío de «Lee» y «Mira».
  const AGUA9 = [{ particulas: [{ e: 'H2O', n: 8 }] }];
  const destilada = (lupa = true, desde = 0) => ({ tipo: 'vaso', titulo: 'Agua destilada', lupa: lupa ? { foco: 0.4, desde, capas: AGUA9 } : undefined });
  const conAzucar = (lupa = true, desde = 0) => ({ tipo: 'vaso', titulo: 'Agua con azúcar', lupa: lupa ? { foco: 0.4, desde, capas: [{ particulas: [{ e: 'H2O', n: 4 }, { e: 'azucar', n: 3 }] }] } : undefined });
  const conAceite = (lupa = true, desde = 0) => ({ tipo: 'vaso', titulo: 'Agua con aceite', capa: { alto: 0.22 },
    lupa: lupa ? { foco: 0.53, desde, capas: [{ alto: 0.42, particulas: [{ e: 'aceite', n: 2 }], orden: 'filas' }, { alto: 0.58, particulas: [{ e: 'H2O', n: 3 }] }] } : undefined });

  // ---- El juego: un vaso de agua destilada al lado de otro al que le echas algo y lo revuelves ----
  // Lo que se echa se disuelve en DISUELVE segundos de revolver (un modelo para jugar, no una medida): el montoncito del
  // fondo baja de N_SOL partículas a 0. Mientras quede algo sin disolver, el vaso tiene dos fases (el líquido y el sólido
  // del fondo); cuando ya no queda, una sola. El aceite y la arena no se disuelven por más que se revuelva.
  const DISUELVE = 20, N_SOL = 3;
  const ECHA = { azucar: { texto: 'Azúcar', e: 'azucar', nombre: 'el azúcar', disuelve: true }, sal: { texto: 'Sal', e: 'NaCl', nombre: 'la sal', disuelve: true },
    aceite: { texto: 'Aceite', e: 'aceite' }, arena: { texto: 'Arena', e: 'SiO2' }, nada: { texto: 'Nada' } };
  const quedan = t => Math.round(N_SOL * (1 - Math.min(1, Math.max(0, t) / DISUELVE)));
  function tuVaso(echa, t) {
    const x = ECHA[echa];
    if (x.disuelve) {
      const k = quedan(t);
      const capas = k > 0
        ? [{ alto: 0.6, particulas: [{ e: 'H2O', n: 4 }, ...disuelto(x.e, N_SOL - k)] }, { alto: 0.4, particulas: [{ e: x.e, n: k }], orden: 'filas' }]
        : [{ particulas: [{ e: 'H2O', n: 4 }, ...disuelto(x.e, N_SOL)] }];
      return { tipo: 'vaso', titulo: 'Tu vaso', fondo: { tipo: 'sal', cantidad: k / N_SOL }, lupa: { foco: 0.12, capas } };
    }
    if (echa === 'aceite') return Object.assign(conAceite(), { titulo: 'Tu vaso' });
    if (echa === 'arena') return { tipo: 'vaso', titulo: 'Tu vaso', fondo: { tipo: 'arena' }, lupa: { foco: 0.1, capas: [{ alto: 0.55, particulas: [{ e: 'H2O', n: 3 }] }, { alto: 0.45, particulas: [{ e: 'SiO2', n: 3 }], orden: 'filas' }] } };
    return { tipo: 'vaso', titulo: 'Tu vaso', lupa: { foco: 0.4, capas: AGUA9 } };
  }
  const juego1 = v => mesa1([destilada(), tuVaso(v.echa, v.t)]);
  const lectura1 = v => {
    const x = ECHA[v.echa];
    if (x.disuelve) {
      const k = quedan(v.t);
      if (k > 0) return [k === 1 ? 'Queda 1 partícula' : `Quedan ${k} partículas`, ` de ${x.texto.toLowerCase()} sin disolver en el fondo: 2 fases.`];
      return [x.e === 'NaCl' ? 'La sal se disolvió: iones sueltos entre el agua, 1 fase.' : `Ya no se ve ${x.nombre}: 2 clases de partícula, 1 fase.`];
    }
    if (v.echa === 'aceite') return ['El aceite no se mezcla: queda en su capa. 2 fases.'];
    if (v.echa === 'arena') return ['La arena no se disuelve: se asienta abajo. 2 fases.'];
    return ['Solo agua: 1 clase de partícula, como el agua destilada.'];
  };

  // ---- Definiciones que van en `datos` (contrato, punto 13: si el ejercicio practica elegir, van las definiciones
  // entre las que se elige; nunca la clase ya decidida) ----
  const DEF_LUPA = 'En la lupa, cada bolita es un átomo; los átomos pegados forman una partícula';
  const DEF_SM = 'Sustancia pura: una sola clase de partícula. Mezcla: varias clases';
  const DEF_EC = 'Elemento: átomos de una sola clase. Compuesto: átomos distintos unidos';
  const DEF_HH = 'Mezcla homogénea: una sola fase. Heterogénea: dos fases o más';
  const DEF_FASE = 'Fase: zona que se ve igual en todos sus puntos, con un borde';
  const DEF_COMP = 'Componente: cada sustancia distinta del sistema';
  const DEF_FORM = 'En una fórmula, cada símbolo es una clase de átomo: CO₂ tiene C y O';
  const NOMBRE_CLASE = { elemento: 'Un elemento', compuesto: 'Un compuesto', homogenea: 'Una mezcla homogénea', heterogenea: 'Una mezcla heterogénea' };
  const CORTO_CLASE = { elemento: 'un elemento', compuesto: 'un compuesto', homogenea: 'una mezcla homogénea', heterogenea: 'una mezcla heterogénea' };
  // Por qué no es la opción elegida (empieza por lo que el alumno vio bien) y el código del error.
  function siFueraClase(elegida, real) {
    const pura = x => x === 'elemento' || x === 'compuesto';
    if (pura(elegida) && pura(real)) return elegida === 'elemento'
      ? ['MA9', 'Hay una sola clase de partícula, bien: es sustancia pura. Pero sería elemento solo si todos sus átomos fueran del mismo elemento, y aquí cada partícula une átomos de elementos distintos.']
      : ['MA9', 'Hay una sola clase de partícula, bien: es sustancia pura. Sería compuesto si cada partícula uniera átomos de elementos distintos; aquí todos sus átomos son del mismo elemento, aunque vayan de a dos o de a tres.'];
    if (pura(elegida)) return [real === 'homogenea' ? 'MA10' : 'MA9', real === 'homogenea'
      ? 'Miraste cada partícula, pero falta compararlas entre sí. Sería sustancia pura si todas fueran de la misma clase; aquí hay más de una, así que es mezcla aunque se vea pareja.'
      : 'Miraste cada partícula, pero falta compararlas entre sí. Sería sustancia pura si todas fueran de la misma clase; aquí hay más de una, y además forman zonas con borde.'];
    if (pura(real)) return ['MA9', real === 'compuesto'
      ? 'Hay átomos de más de un elemento, bien visto. Sería mezcla si formaran partículas distintas y sueltas; aquí van unidos dentro de cada partícula, y todas las partículas son iguales.'
      : 'Para ser mezcla haría falta más de una clase de partícula, y aquí todas son iguales, con átomos de un mismo elemento. Juntar dos o tres átomos iguales, como en O₂ u O₃, no cambia la clase.'];
    return elegida === 'homogenea'
      ? ['QM-HOMO', 'Hay más de una clase de partícula, bien: es mezcla. Sería homogénea si todo formara una sola zona pareja; aquí un borde separa zonas distintas, así que hay dos fases o más.']
      : ['QM-HETERO', 'Hay más de una clase de partícula, bien: es mezcla. Sería heterogénea si se vieran zonas separadas por un borde; aquí todas las partículas se reparten en una sola zona pareja.'];
  }
  const opcionesClase = real => Object.keys(NOMBRE_CLASE).map(k => (k === real ? { id: 'c', texto: NOMBRE_CLASE[k], correcta: true }
    : (([error, siFuera]) => ({ id: k, texto: NOMBRE_CLASE[k], error, siFuera }))(siFueraClase(k, real))));

  // Tipo 0: una muestra vista con la lupa. La clase la decide el motor con las mismas capas que se dibujan.
  const LUPAS = [
    { tipo: 'vaso', capas: [{ particulas: [{ e: 'H2O', n: 8 }] }] },
    { tipo: 'frasco', capas: [{ particulas: [{ e: 'O2', n: 6 }] }] },
    { tipo: 'frasco', capas: [{ particulas: [{ e: 'N2', n: 6 }] }] },
    { tipo: 'frasco', capas: [{ particulas: [{ e: 'CO2', n: 5 }] }] },
    { tipo: 'frasco', capas: [{ particulas: [{ e: 'O3', n: 5 }] }] },
    { tipo: 'frasco', capas: [{ particulas: [{ e: 'N2', n: 5 }, { e: 'O2', n: 2 }] }] },
    { tipo: 'vaso', capas: [{ particulas: [{ e: 'H2O', n: 5 }, { e: 'azucar', n: 3 }] }] },
    { tipo: 'vaso', capas: [{ particulas: [{ e: 'H2O', n: 5 }, ...disuelto('NaCl', 3)] }] },
    { tipo: 'vaso', capa: { alto: 0.22 }, foco: 0.53, capas: [{ alto: 0.42, particulas: [{ e: 'aceite', n: 2 }], orden: 'filas' }, { alto: 0.58, particulas: [{ e: 'H2O', n: 3 }] }] },
    { tipo: 'vaso', fondo: { tipo: 'arena' }, foco: 0.1, capas: [{ alto: 0.55, particulas: [{ e: 'H2O', n: 3 }] }, { alto: 0.45, particulas: [{ e: 'SiO2', n: 3 }], orden: 'filas' }] },
  ];
  const muestraLupa = m => mesa1([{ tipo: m.tipo, titulo: 'Muestra', capa: m.capa, fondo: m.fondo, lupa: { foco: m.foco === undefined ? 0.4 : m.foco, capas: m.capas } }]);
  const PORQUE_CLASE = {
    elemento: 'Hay una sola clase de partícula, así que es sustancia pura, y todos sus átomos son del mismo elemento. Juntar dos o tres átomos iguales, como en O₂ u O₃, no la vuelve compuesto.',
    compuesto: 'Hay una sola clase de partícula, así que es sustancia pura, y cada partícula une átomos de elementos distintos. Esos átomos no están sueltos, como en una mezcla: van pegados dentro de cada partícula.',
    homogenea: 'Hay más de una clase de partícula, así que es mezcla, y todas se reparten en una sola fase, sin bordes. Por eso se ve pareja aunque no sea pura.',
    heterogenea: 'Hay más de una clase de partícula, así que es mezcla, y forman zonas distintas con bordes entre ellas: dos fases o más. Cada zona se ve pareja, pero el borde se nota.',
  };
  // Con sal disuelta, la lupa tiene agua y dos clases de ion: el porqué lo dice (sigue siendo una mezcla de una fase).
  const porqueClase = (real, m) => (real === 'homogenea' && m.capas.some(c => (c.particulas || []).some(p => p.e === 'Na+'))
    ? 'Hay agua e iones de la sal, Na⁺ y Cl⁻: más de una clase de partícula, así que es mezcla. Los iones se reparten entre el agua en una sola fase, sin bordes, y por eso se ve transparente.' : PORQUE_CLASE[real]);

  // Tipo 1: un material de todos los días, con lo que tiene escrito en los datos. Lo clasifica Motor.material.
  const MATERIALES1 = [
    { nombre: 'el bronce de una campana', corto: 'El bronce', dato: 'Bronce: cobre y estaño fundidos juntos; se ve parejo', motor: 'bronce' },
    { nombre: 'el aire limpio y seco', corto: 'El aire seco', dato: 'Aire seco: nitrógeno (N₂), oxígeno (O₂) y otros gases, repartidos parejo', motor: 'aire' },
    { nombre: 'un diamante', corto: 'El diamante', dato: 'Diamante: solo átomos de carbono, unidos en una red', motor: 'diamante' },
    { nombre: 'la sal de mesa', corto: 'La sal de mesa', dato: 'Sal de mesa: cloruro de sodio, NaCl; un sodio por cada cloro', motor: 'sal de mesa (NaCl)' },
    { nombre: 'el ozono', corto: 'El ozono', dato: 'Ozono: moléculas O₃, de tres átomos de oxígeno', motor: 'ozono' },
    { nombre: 'un trozo de granito', corto: 'El granito', dato: 'Granito: roca con granos de cuarzo, feldespato y mica que se ven a simple vista', motor: 'granito' },
    { nombre: 'el agua de mar', corto: 'El agua de mar', dato: 'Agua de mar: agua con sales disueltas; se ve transparente', motor: 'agua de mar' },
    { nombre: 'una joya de oro de 24 quilates', corto: 'El oro de 24 quilates', dato: 'Oro de 24 quilates: solo átomos de oro', motor: 'oro de 24 quilates' },
    { nombre: 'el azúcar de la azucarera', corto: 'El azúcar', dato: 'Azúcar: moléculas C₁₂H₂₂O₁₁, todas iguales', motor: 'azúcar' },
    { nombre: 'una varilla de acero', corto: 'El acero', dato: 'Acero: hierro con un poco de carbono, fundidos juntos; se ve parejo', motor: 'acero' },
  ];
  const claseMaterial = m => { const c = Motor.material(m.motor); return c.pura ? c.tipo : c.sistema === 'homogéneo' ? 'homogenea' : 'heterogenea'; };

  // Tipo 2 (examen): fases y componentes de un vaso descrito con palabras. Cuenta Motor.contarSistema.
  const PARTES1 = {
    hielo: { nombre: 'cubitos de hielo', sustancia: 'H2O', formula: 'H2O', fase: 'hielo', estado: 's' },
    sal: { nombre: 'sal disuelta', sustancia: 'NaCl', formula: 'NaCl', fase: 'líquido', estado: 's', disuelto: true },
    azucar: { nombre: 'azúcar disuelto', sustancia: 'C12H22O11', formula: 'C12H22O11', fase: 'líquido', estado: 's', disuelto: true },
    aceite: { nombre: 'una capa de aceite', sustancia: 'aceite', fase: 'aceite', estado: 'l' },
    arena: { nombre: 'arena en el fondo', sustancia: 'SiO2', formula: 'SiO2', fase: 'arena', estado: 's' },
  };
  const AGUA_L = { nombre: 'agua', sustancia: 'H2O', formula: 'H2O', fase: 'líquido', estado: 'l' };
  // Combinaciones con hielo o algo disuelto (así siempre hay una trampa que contar) y con tres partes o más.
  const SISTEMAS = [];
  for (const hielo of [0, 1]) for (const dis of [null, 'sal', 'azucar']) for (const aceite of [0, 1]) for (const arena of [0, 1]) {
    const ps = [hielo && 'hielo', dis, aceite && 'aceite', arena && 'arena'].filter(Boolean);
    if ((hielo || dis) && ps.length >= 2) SISTEMAS.push(ps);
  }
  const listaPalabras = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
  function sistema(ps) {
    const partes = [AGUA_L, ...ps.map(p => PARTES1[p])], c = Motor.contarSistema(partes);
    const vaso = { tipo: 'vaso', titulo: 'El vaso', capa: ps.includes('aceite') ? { alto: 0.2 } : undefined,
      fondo: ps.includes('arena') ? { tipo: 'arena' } : undefined, cubitos: ps.includes('hielo') ? 2 : 0 };
    const datos = [DEF_FASE, DEF_COMP];
    if (ps.includes('hielo')) datos.push('Hielo: agua en estado sólido, H₂O');
    return { partes, c, vaso, datos, texto: listaPalabras(partes.map(p => p.nombre)) };
  }
  const fc = (F, C) => `${F} ${F === 1 ? 'fase' : 'fases'} y ${C} ${C === 1 ? 'componente' : 'componentes'}`;
  function opcionesSistema(S) {
    const F = S.c.nFases, C = S.c.nComponentes, ds = [];
    if (S.partes.some(p => p.disuelto)) ds.push({ id: 'disuelto', F: S.c.errores.disueltoEsFase, C, error: 'QM-FASE-DISUELTO', siFuera: 'Contaste bien los componentes, pero lo disuelto no forma otra fase. La sal o el azúcar disueltos se reparten entre el agua y no hacen una zona con borde: el agua y lo disuelto son una sola fase.' });
    if (S.partes.some(p => p.nombre === 'cubitos de hielo')) ds.push({ id: 'hielo', F, C: S.c.errores.hieloOtroComponente, error: 'MA9', siFuera: 'Las fases están bien contadas, pero el hielo no es otro componente. Es la misma sustancia, H₂O, en estado sólido: forma otra fase porque tiene borde, pero cuenta como agua.' });
    ds.push({ id: 'cada', F: S.c.errores.cadaCosaUnaFase, C, error: 'QM-CADA-COSA', siFuera: 'Los componentes están bien, pero una fase no es cada cosa que se nombra. Es cada zona con borde, y lo disuelto no forma zona aparte: queda dentro del líquido, en su misma fase.' });
    ds.push({ id: 'reves', F: C, C: F, error: 'QM-INVIERTE', siFuera: 'Contaste bien los dos números, pero los pusiste al revés. Las fases son las zonas con borde que se ven; los componentes son las sustancias distintas, aunque alguna esté disuelta.' });
    const ops = [{ id: 'c', texto: fc(F, C), correcta: true }], vistos = new Set([fc(F, C)]);
    for (const d of ds) { const t = fc(d.F, d.C); if (vistos.has(t)) continue; vistos.add(t); ops.push({ id: d.id, texto: t, error: d.error, siFuera: d.siFuera }); }
    return ops.slice(0, 4);
  }

  // Tipo 3 (examen): entre cuatro materiales, el único que es mezcla (o el único que es sustancia pura).
  const esPura = m => { const c = claseMaterial(m); return c === 'elemento' || c === 'compuesto'; };
  function cuatro(r, buscaMezcla) {
    const unos = MATERIALES1.filter(m => esPura(m) === buscaMezcla), otros = MATERIALES1.filter(m => esPura(m) !== buscaMezcla);   // unos: los distractores
    const bueno = r.de(otros), resto = [];
    while (resto.length < 3) { const m = r.de(unos); if (!resto.includes(m)) resto.push(m); }
    const todos = [bueno, ...resto].sort((a, b) => MATERIALES1.indexOf(a) - MATERIALES1.indexOf(b));
    return { bueno, resto, todos };
  }

  // Tipo 4 (examen, como San Marcos 2019-I): de qué sustancias está hecha una mezcla. Lo decide Motor.especie.
  const MEZCLAS1 = [
    { nombre: 'el aire húmedo', dato: 'Aire húmedo: N₂, O₂, CO₂ y vapor de agua (H₂O), repartidos parejo', formulas: ['N2', 'O2', 'CO2', 'H2O'] },
    { nombre: 'el agua de una pecera', dato: 'Agua de pecera: agua (H₂O) con oxígeno (O₂) disuelto', formulas: ['H2O', 'O2'] },
    { nombre: 'el gas de un encendedor', dato: 'Gas de encendedor: butano (C₄H₁₀) y propano (C₃H₈) mezclados', formulas: ['C4H10', 'C3H8'] },
    { nombre: 'el agua con gas', dato: 'Agua con gas: agua (H₂O) con dióxido de carbono (CO₂) disuelto', formulas: ['H2O', 'CO2'] },
    { nombre: 'el bronce', dato: 'Bronce: cobre (Cu) y estaño (Sn) fundidos juntos', formulas: ['Cu', 'Sn'] },
    { nombre: 'el acero', dato: 'Acero: hierro (Fe) con un poco de carbono (C), fundidos juntos', formulas: ['Fe', 'C'] },
    { nombre: 'el nitrox de un tanque de buceo', dato: 'Nitrox: gas para bucear, de nitrógeno (N₂) y oxígeno (O₂) mezclados', formulas: ['N2', 'O2'] },
  ];
  const FORMADA = { el: 'Una mezcla de elementos solamente', co: 'Una mezcla de compuestos solamente', am: 'Una mezcla de elementos y compuestos', uno: 'Un compuesto, porque tiene varios elementos' };
  const formadaDe = m => { const t = m.formulas.map(x => Motor.especie(x).tipo); return t.every(x => x === 'elemento') ? 'el' : t.every(x => x === 'compuesto') ? 'co' : 'am'; };
  const SI_FORMADA = {
    el: ['AQ-solo-elementos', 'Sería así si cada fórmula tuviera un solo símbolo, como O₂. Aquí hay fórmulas con dos símbolos o más: unen átomos de elementos distintos, así que son compuestos.'],
    co: ['AQ-solo-compuestos', 'Sería así si todas las fórmulas tuvieran dos símbolos o más. Aquí alguna tiene un solo símbolo, y una fórmula así, como O₂, es un elemento: todos sus átomos son iguales.'],
    am: ['AQ-elementos-y-compuestos', 'Sería así si la lista tuviera fórmulas de un solo símbolo y también de varios. Aquí todas son del mismo tipo: o todas tienen un símbolo, o todas tienen dos o más.'],
    uno: ['MA9', 'Tiene varios elementos, cierto, pero no están unidos en una sola clase de partícula. Cada fórmula es una sustancia aparte, y varias sustancias sueltas forman una mezcla, no un compuesto.'],
  };
  function porqueFormada(m) {
    const els = m.formulas.filter(x => Motor.especie(x).tipo === 'elemento'), cos = m.formulas.filter(x => Motor.especie(x).tipo !== 'elemento');
    const sub = x => x.replace(/\d+/g, d => [...d].map(c => '₀₁₂₃₄₅₆₇₈₉'[c]).join(''));
    const partes = [];
    if (els.length) partes.push(els.length === 1 ? `${sub(els[0])} es un elemento, porque su fórmula tiene un solo símbolo`
      : `${listaPalabras(els.map(sub))} son elementos, porque cada fórmula tiene un solo símbolo`);
    if (cos.length) partes.push(cos.length === 1 ? `${sub(cos[0])} es un compuesto, porque su fórmula tiene dos símbolos o más`
      : `${listaPalabras(cos.map(sub))} son compuestos, porque cada fórmula tiene dos símbolos o más`);
    return `${partes.join('; ')}. Como son sustancias distintas y sueltas, juntas forman una mezcla`;
  }

  // Fases y componentes dichos con su porqué (paso de «Así se resuelve» y solución de «Ahora tú», tipo 2).
  function cuentaSistema(S) {
    const fases = listaPalabras(S.c.fases.map(x => ({ líquido: 'el líquido', hielo: 'el hielo', aceite: 'el aceite', arena: 'la arena' })[x]));
    const comps = listaPalabras(S.c.componentes.map(x => ({ H2O: 'agua', NaCl: 'sal', C12H22O11: 'azúcar', aceite: 'aceite', SiO2: 'arena' })[x]));
    const dis = S.partes.some(p => p.disuelto) ? ', y lo disuelto va dentro del líquido' : '';
    const hielo = S.partes.some(p => p.nombre === 'cubitos de hielo') ? ', y el hielo cuenta como agua' : '';
    return `Cada zona con borde es una fase: ${fases}${dis}. Cada sustancia distinta es un componente: ${comps}${hielo}`;
  }
  // El único material que cumple, con lo que tienen los otros tres (tipo 3).
  const cuatroPorque = c => (c.buscaMezcla
    ? `${c.q.bueno.corto} es el único material que junta varias clases de partícula, así que es mezcla; los otros tres tienen una sola y son sustancias puras`
    : `${c.q.bueno.corto} es el único material con una sola clase de partícula, así que es sustancia pura; los otros tres juntan varias y son mezclas`);

  // Un caso de cada tipo. «Ahora tú» toma el índice de azar(s); «Así se resuelve», otro distinto con la misma semilla.
  const TIPOS1 = 5;
  const idx = (s, n, otro) => { const a = Math.floor(azar(s)() * n); return otro ? (a + 1 + Math.floor(azar(s + 900)() * (n - 1))) % n : a; };

  function caso1(s, otro) {
    const tipo = s % TIPOS1;
    if (tipo === 0) {
      const m = LUPAS[idx(s, LUPAS.length, otro)], real = claseDe(m.capas);
      return { tipo, dibujo: muestraLupa(m), real, datos: [DEF_LUPA, DEF_SM, DEF_EC, DEF_HH],
        pregunta: 'Esta es la lupa de una muestra. ¿Cómo se clasifica?', opciones: opcionesClase(real), porque: porqueClase(real, m) };
    }
    if (tipo === 1) {
      const m = MATERIALES1[idx(s, MATERIALES1.length, otro)], real = claseMaterial(m);
      return { tipo, m, real, datos: [m.dato, DEF_SM, DEF_EC, DEF_HH], pregunta: `¿Cómo se clasifica ${m.nombre}?`, opciones: opcionesClase(real), porque: PORQUE_CLASE[real] };
    }
    if (tipo === 2) {
      const S = sistema(SISTEMAS[idx(s, SISTEMAS.length, otro)]);
      return { tipo, S, dibujo: mesa1([S.vaso], { clave: false }), datos: S.datos,
        pregunta: `Un vaso tiene ${S.texto}. ¿Cuántas fases y cuántos componentes tiene el sistema?`, opciones: opcionesSistema(S) };
    }
    if (tipo === 3) {
      const r = azar(s + (otro ? 900 : 0)), buscaMezcla = r() < 0.5, q = cuatro(r, buscaMezcla);
      const opciones = q.todos.map(m => (m === q.bueno ? { id: 'c', texto: m.corto, correcta: true }
        : { id: m.motor.replace(/[^a-z0-9]+/g, '-'), texto: m.corto, error: buscaMezcla ? 'MA9' : 'MA10',
          siFuera: buscaMezcla ? `Fíjate en su dato: ${m.corto} tiene una sola clase de partícula, así que es sustancia pura. Para ser mezcla tendría que juntar sustancias distintas.`
            : `Fíjate en su dato: ${m.corto} junta varias clases de partícula, así que es mezcla. Que se vea parejo no basta: una sustancia pura tiene una sola clase.` }));
      return { tipo, q, buscaMezcla, datos: [...q.todos.map(m => m.dato), DEF_SM],
        pregunta: buscaMezcla ? '¿Cuál de estos materiales es una mezcla?' : '¿Cuál de estos materiales es una sustancia pura?', opciones };
    }
    const m = MEZCLAS1[idx(s, MEZCLAS1.length, otro)], real = formadaDe(m);
    return { tipo, m, real, datos: [m.dato, DEF_SM, DEF_EC, DEF_FORM], pregunta: `¿Qué es ${m.nombre}?`,
      opciones: Object.keys(FORMADA).map(k => (k === real ? { id: 'c', texto: FORMADA[k], correcta: true } : { id: k, texto: FORMADA[k], error: SI_FORMADA[k][0], siFuera: SI_FORMADA[k][1] })) };
  }

  // Ejemplos resueltos de la idea 1 (pestaña «Ejemplos»): 5 por nivel. N1, un paso (contar clases o fases en la lupa);
  // N2, dos pasos (sustancia o mezcla y después de qué tipo; o elegir la rama por la tarea); N3, de examen (la lista de
  // San Marcos, fases y componentes con lo disuelto y los líquidos que se mezclan, O₃ contra O₂). Ninguno usa hielo: es
  // la predicción de la idea. La figura muestra la muestra o el vaso, nunca la clase.
  // Cuentas revisadas aparte (17 nov, script fuera del repo que no usa este archivo ni el motor): ejemplo 12, mezclas
  // aire y bronce, elementos O₃ y C, compuestos H₂O y NaCl → 2, 2 y 2; ejemplo 13, fases {aceite, agua con sal, arena} = 3
  // y componentes {agua, aceite, sal, arena} = 4; ejemplo 15, fases {aceite, agua con alcohol y sal} = 2 y componentes
  // {agua, alcohol, sal, aceite} = 4; ejemplo 11, cinco clases, elementos N₂, O₂, Ar y compuestos CO₂, H₂O.
  const vasoLupa = (titulo, capas, extra = {}) => Object.assign({ tipo: 'vaso', titulo, lupa: { foco: extra.foco === undefined ? 0.4 : extra.foco, capas } }, extra);
  const frascoLupa = (titulo, capas) => ({ tipo: 'frasco', titulo, lupa: { foco: 0.4, capas } });
  // El bronce como un sólido lleno: 17 de cobre y 4 de estaño repartidos por toda la lupa (en filas, para que no queden
  // huecos). Las celdas en filas son 3, 5, 5, 5 y 3: el estaño va en la 1.ª, la 8.ª, la 11.ª y la 20.ª (arriba a la
  // izquierda, a la derecha, al centro y abajo), no en una franja (lector en frío, 17 nov: «parece otra fase»).
  const BRONCE = [{ e: 'Sn', n: 1 }, { e: 'Cu', n: 6 }, { e: 'Sn', n: 1 }, { e: 'Cu', n: 2 }, { e: 'Sn', n: 1 }, { e: 'Cu', n: 8 }, { e: 'Sn', n: 1 }, { e: 'Cu', n: 1 }];
  const EJEMPLOS_SUSTANCIA = [
    { nivel: 1, titulo: 'Agua destilada de la farmacia',
      enunciado: 'En la farmacia venden agua destilada. La figura muestra su lupa. ¿Es una sustancia pura o una mezcla?',
      datos: [DEF_LUPA, DEF_SM],
      figura: Object.assign({ pieza: 'quim-vasos' }, mesa1([vasoLupa('Agua destilada', [{ particulas: [{ e: 'H2O', n: 9 }] }])])),
      solucion: [{ texto: ['En la lupa todas las partículas son iguales, H₂O, así que hay ', dR('una sola clase de partícula'), '.'] },
        { texto: ['Con una sola clase no hay nada mezclado: el agua destilada es una sustancia pura, porque al destilarla se le quitó lo que tenía disuelto.'] }],
      respuesta: [dR('Sustancia pura')] },
    { nivel: 1, titulo: 'Agua con azúcar',
      enunciado: 'Un vaso de agua con una cucharadita de azúcar bien disuelta se ve transparente, como el agua sola. Con su lupa, ¿es una sustancia pura o una mezcla?',
      datos: [DEF_LUPA, DEF_SM],
      figura: Object.assign({ pieza: 'quim-vasos' }, mesa1([vasoLupa('Agua con azúcar', [{ particulas: [{ e: 'H2O', n: 6 }, { e: 'azucar', n: 3 }] }])])),
      solucion: [{ texto: ['La lupa muestra dos clases de partícula: las de agua y las de azúcar. Que se vea transparente no cambia eso.'] }],
      respuesta: [dR('Mezcla')] },
    { nivel: 1, titulo: 'Un frasco de oxígeno',
      enunciado: 'Un frasco cerrado tiene oxígeno, O₂. Su lupa está en la figura. ¿Es un elemento o un compuesto?',
      datos: [DEF_LUPA, DEF_EC],
      figura: Object.assign({ pieza: 'quim-vasos' }, mesa1([frascoLupa('Oxígeno', [{ particulas: [{ e: 'O2', n: 7 }] }])])),
      solucion: [{ texto: ['Cada partícula tiene dos átomos, pero los dos son de oxígeno, así que hay ', dR('una sola clase de átomo'), '.'] },
        { texto: ['Un elemento puede juntar varios átomos en una partícula, siempre que sean del mismo elemento. Por eso el O₂ es un elemento y no un compuesto.'] }],
      respuesta: [dR('Elemento')] },
    { nivel: 1, titulo: 'El gas de un extintor',
      enunciado: 'Algunos extintores tienen dióxido de carbono, CO₂. La figura muestra la lupa de ese gas en un frasco. ¿Es un elemento o un compuesto?',
      datos: [DEF_LUPA, DEF_EC],
      figura: Object.assign({ pieza: 'quim-vasos' }, mesa1([frascoLupa('Dióxido de carbono', [{ particulas: [{ e: 'CO2', n: 6 }] }])])),
      solucion: [{ texto: ['Cada partícula une un átomo de carbono con dos de oxígeno, así que tiene ', dR('dos clases de átomo unidas'), '.'] },
        { texto: ['Todas las partículas son iguales, así que es una sustancia pura; y como cada una une elementos distintos, es un compuesto.'] }],
      respuesta: [dR('Compuesto')] },
    { nivel: 1, titulo: 'Arena en un vaso',
      enunciado: 'Echas arena a un vaso de agua, revuelves y esperas un rato. ¿Cuántas fases ves en el vaso?',
      datos: [DEF_FASE],
      figura: Object.assign({ pieza: 'quim-vasos' }, mesa1([{ tipo: 'vaso', titulo: 'Agua con arena', fondo: { tipo: 'arena' } }], { clave: false })),
      solucion: [{ texto: ['La arena no se disuelve: se asienta en el fondo y deja un borde con el agua de arriba.'] },
        { texto: ['Cada zona con borde es una fase, así que hay dos: el agua y la arena. Revolver no las une, porque al rato se vuelven a separar.'] }],
      respuesta: [dR('2 fases')] },
    { nivel: 2, titulo: 'El agua de mar',
      enunciado: 'El agua de mar se ve transparente. Su lupa está en la figura. ¿Es una sustancia pura o una mezcla, y de qué tipo?',
      datos: [DEF_LUPA, DEF_SM, DEF_HH],
      figura: Object.assign({ pieza: 'quim-vasos' }, mesa1([vasoLupa('Agua de mar', [{ particulas: [{ e: 'H2O', n: 6 }, ...disuelto('NaCl', 3)] }])])),
      solucion: [
        { texto: ['Primero, las partículas: agua y los iones de la sal, Na⁺ y Cl⁻. Hay más de una clase: es una ', dR('mezcla'), '.'] },
        { texto: ['Después, las fases: todo está repartido en una sola zona, sin bordes, así que la mezcla es ', dR('homogénea'), '.'] },
      ],
      respuesta: [dR('Mezcla homogénea')] },
    { nivel: 2, titulo: 'El aire de un frasco',
      enunciado: 'Un frasco tiene aire limpio y seco; su lupa muestra moléculas N₂ y O₂. ¿Cómo se clasifica el aire, y sus partículas son de elementos o de compuestos?',
      datos: [DEF_LUPA, DEF_SM, DEF_EC, DEF_HH],
      figura: Object.assign({ pieza: 'quim-vasos' }, mesa1([frascoLupa('Aire seco', [{ particulas: [{ e: 'N2', n: 6 }, { e: 'O2', n: 2 }] }])])),
      solucion: [
        { texto: ['Hay dos clases de partícula, N₂ y O₂, repartidas por todo el frasco sin capas: mezcla de una sola fase.'] },
        { texto: ['Cada clase tiene un solo tipo de átomo: el N₂ solo nitrógeno y el O₂ solo oxígeno. Las dos son elementos.'] },
      ],
      respuesta: [dR('Mezcla homogénea'), ' de dos elementos'] },
    { nivel: 2, titulo: 'Una campana de bronce',
      enunciado: 'El bronce de una campana se ve como un solo metal, parejo. La figura muestra la lupa de un trozo. ¿Es una sustancia pura o una mezcla, y de qué tipo?',
      datos: [DEF_LUPA, DEF_SM, DEF_HH, 'Bronce: cobre (Cu) y estaño (Sn) fundidos juntos'],
      figura: Object.assign({ pieza: 'quim-vasos' }, mesa1([{ tipo: 'trozo', titulo: 'Bronce', material: 'metal', lupa: { foco: 0.5, capas: [{ particulas: BRONCE, orden: 'filas' }] } }], { separacion: 17 })),
      solucion: [
        // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q48): en el bronce hay enlace metálico; es mezcla porque no hay proporción fija ni compuesto nuevo.
        { texto: ['En la lupa hay átomos de dos clases, cobre y estaño. Los une el enlace metálico, como en todo metal, pero no forman un compuesto y su proporción puede variar: dos sustancias. Es una ', dR('mezcla'), '.'] },
        { texto: ['Los dos metales se reparten parejo en todo el trozo, en una sola fase. Una mezcla así de metales se llama aleación.'] },
      ],
      respuesta: [dR('Mezcla homogénea'), ' (una aleación)'] },
    { nivel: 2, titulo: 'Un cristal de sal',
      enunciado: 'Un cristal de sal de mesa es transparente y parejo. Su lupa está en la figura. ¿Es un elemento, un compuesto o una mezcla?',
      datos: [DEF_LUPA, DEF_SM, DEF_EC],
      figura: Object.assign({ pieza: 'quim-vasos' }, mesa1([{ tipo: 'trozo', titulo: 'Sal de mesa', material: 'cristal', lupa: { foco: 0.5, capas: [{ particulas: [{ e: 'NaCl', n: 12 }], orden: 'filas' }] } }])),
      solucion: [
        // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q48): el NaCl es una red iónica; la lupa lo dibuja en pares solo para contar.
        { texto: ['La lupa dibuja la sal en pares para contar, pero el cristal es una red de iones sodio (Na⁺) y cloruro (Cl⁻), sin parejas sueltas. Es una sola sustancia: una sustancia pura.'] },
        { texto: ['La sal une dos elementos distintos, sodio y cloro, siempre uno por uno: es un ', dR('compuesto'), '.'] },
      ],
      respuesta: [dR('Compuesto')] },
    { nivel: 2, titulo: 'La cafeína de una bebida',
      enunciado: 'Un laboratorio mide cuánta cafeína tiene una lata de bebida energética. La cafeína es un compuesto del carbono. ¿Qué rama de la química hace ese trabajo?',
      datos: ['Química orgánica: estudia los compuestos del carbono', 'Química analítica: averigua qué sustancias hay en una muestra y cuánto de cada una', 'Bioquímica: estudia las sustancias y las reacciones de los seres vivos'],
      solucion: [
        { texto: ['La rama se elige por la tarea, no por la sustancia. Aquí la tarea es medir cuánto hay de algo.'] },
        { texto: ['Que la cafeína sea un compuesto del carbono es la trampa: medir cuánto hay es trabajo de la ', dR('química analítica'), '.'] },
      ],
      respuesta: [dR('Química analítica')] },
    { nivel: 3, titulo: 'El aire que respiramos',
      enunciado: 'El aire húmedo tiene nitrógeno (N₂), oxígeno (O₂), argón (Ar), dióxido de carbono (CO₂) y vapor de agua (H₂O), repartidos parejo. ¿Cómo se clasifica y de qué sustancias está formado?',
      datos: [DEF_SM, DEF_EC, DEF_HH, DEF_FORM],
      solucion: [
        { texto: ['Hay cinco clases de partícula en una sola fase, así que es una mezcla homogénea.'] },
        { texto: ['N₂, O₂ y Ar tienen una sola clase de átomo: son elementos. CO₂ y H₂O unen átomos distintos: son compuestos.'] },
        { texto: ['Error típico: decir «solo elementos» porque el aire tiene nitrógeno y oxígeno, y olvidar el CO₂ y el agua.'] },
      ],
      respuesta: [dR('Mezcla homogénea'), ' de elementos y compuestos'] },
    { nivel: 3, titulo: 'Contar en una lista',
      enunciado: 'Clasifica el aire, el agua destilada, el ozono (O₃), el bronce, la sal de mesa (NaCl) y el diamante. ¿Cuántos son elementos, cuántos compuestos y cuántas mezclas?',
      datos: ['Aire: N₂, O₂ y otros gases', 'Agua destilada: solo H₂O', 'Bronce: cobre y estaño fundidos juntos', 'Diamante: solo átomos de carbono', DEF_SM, DEF_EC],
      solucion: [
        { texto: ['El aire y el bronce son mezclas, porque tienen varias clases de partícula.'] },
        { texto: ['El ozono y el diamante son elementos, porque tienen una sola clase de átomo: el ozono solo tiene O, aunque junte tres átomos, y el diamante solo tiene C.'] },
        { texto: ['El agua y la sal son compuestos, porque unen átomos distintos: H y O en el agua, Na y Cl en la sal.'] },
      ],
      respuesta: [dR('2 elementos'), ', ', dR('2 compuestos'), ' y ', dR('2 mezclas')] },
    { nivel: 3, titulo: 'Un vaso con cuatro cosas',
      enunciado: 'Un vaso tiene agua, una capa de aceite encima, sal disuelta y arena en el fondo. ¿Cuántas fases y cuántos componentes tiene el sistema?',
      datos: [DEF_FASE, DEF_COMP],
      figura: Object.assign({ pieza: 'quim-vasos' }, mesa1([{ tipo: 'vaso', titulo: 'El vaso', capa: { alto: 0.2 }, fondo: { tipo: 'arena' } }], { clave: false })),
      solucion: [
        { texto: ['Las fases son las zonas con borde: el aceite, el agua con la sal y la arena. Son ', dR('3'), '.'] },
        { texto: ['La sal disuelta no es otra fase: está repartida dentro del agua. Contarla aparte es el error típico.'] },
        { texto: ['Los componentes son las sustancias: agua, aceite, sal y arena. Son ', dR('4'), '.'] },
      ],
      respuesta: [dR('3 fases y 4 componentes')] },
    // Nivel 3 de verdad (lector en frío, 17 nov: «la 03 es más fácil que la 02»): dos trampas a la vez, el subíndice y
    // «solo un elemento, entonces es un elemento». La clase la comprueba el motor (prueba de la unidad).
    { nivel: 3, titulo: 'Oxígeno con ozono',
      enunciado: 'Un frasco tiene oxígeno (O₂) y ozono (O₃) mezclados; su lupa está en la figura. Un alumno dice: «Es un elemento, porque solo tiene átomos de oxígeno». ¿Tiene razón? ¿Cómo se clasifica?',
      datos: [DEF_LUPA, DEF_SM, DEF_EC, DEF_HH],
      figura: Object.assign({ pieza: 'quim-vasos' }, mesa1([frascoLupa('Oxígeno y ozono', [{ particulas: [{ e: 'O2', n: 4 }, { e: 'O3', n: 3 }] }])])),
      solucion: [
        { texto: ['Primero, las clases de partícula: O₂ y O₃ son dos sustancias distintas. Con dos clases, es una mezcla, no una sustancia pura.'] },
        { texto: ['Las dos están repartidas por todo el frasco, sin capas: una sola fase. Es una ', dR('mezcla homogénea'), '.'] },
        // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q47): O₂ y O₃ son dos sustancias simples del mismo elemento, no dos elementos.
        { texto: ['Cada una es una sustancia simple, hecha solo de oxígeno: son dos formas del mismo elemento, no dos elementos. Error típico: mirar los átomos antes de contar las clases de partícula.'] },
      ],
      respuesta: [dR('No'), ': es una ', dR('mezcla homogénea'), ' de dos formas del oxígeno'] },
    { nivel: 3, titulo: 'Dos líquidos que se mezclan',
      enunciado: 'Un vaso tiene agua, alcohol, sal disuelta y una capa de aceite encima. El alcohol se mezcla del todo con el agua. ¿Cuántas fases y cuántos componentes tiene?',
      datos: [DEF_FASE, DEF_COMP],
      figura: Object.assign({ pieza: 'quim-vasos' }, mesa1([{ tipo: 'vaso', titulo: 'El vaso', capa: { alto: 0.2 } }], { clave: false })),
      solucion: [
        { texto: ['El alcohol y la sal no forman capas: quedan dentro del agua, en una sola zona.'] },
        { texto: ['Las fases son las zonas con borde: el aceite y el agua con el alcohol y la sal. Son ', dR('2'), '.'] },
        { texto: ['Los componentes son las sustancias: agua, alcohol, sal y aceite. Son ', dR('4'), '.'] },
      ],
      respuesta: [dR('2 fases y 4 componentes')] },
  ];

  // «En el mundo» de la idea 1 (29 nov; docs/teoria.md, 4k): el oxígeno medicinal sale del aire, que es una mezcla.
  // Datos: aire seco con 78,08 % de N₂, 20,95 % de O₂ y 0,93 % de Ar en volumen (IUPAC Gold Book; Penn State, Meteo 300),
  // así que de cada 100 moléculas unas 21 son de O₂. Oxígeno medicinal de las plantas criogénicas: 99 % o más (monografía
  // USP «Oxygen»; de conocimiento general, no se reabrió la monografía). Oxígeno al 93 % de plantas PSA: lo aprobó el
  // Perú en 2020 (DU 076-2020, RM 918-2020-MINSA, que lo incluye en el petitorio; Ley 31113; DS 010-2021-SA); el resto es
  // sobre todo argón y algo de nitrógeno, porque la PSA retiene el N₂ y no separa el argón. Lo explica la regla de esta
  // idea (contar clases de partícula, no mirar el aspecto). No toca la Predice del hielo ni la misión del vaso.
  // Figura: dos lupas de quim-particulas (aire: 4 N₂ y 1 O₂, sin el argón, que es menos de 1 %; balón: solo O₂).
  const MUNDO_SUSTANCIA = {
    hecho: 'El oxígeno del hospital se separa del aire',
    parrafos: [
      'En 2020 y 2021, durante la pandemia de COVID-19, muchos pacientes del Perú necesitaron oxígeno medicinal, y sus familias hicieron colas para recargar balones. El aire también tiene oxígeno, pero no le alcanza a un paciente que necesita oxigenoterapia, porque de cada 100 moléculas del aire solo unas 21 son de O₂.',
      'El aire se ve como un solo gas, pero tiene varias clases de partícula repartidas en una sola fase: N₂, O₂ y un poco de argón, Ar. Como es una mezcla, se puede separar, y las plantas lo enfrían hasta volverlo líquido para apartar un oxígeno con 99 % o más de O₂.',
    ],
    figura: { pieza: 'quim-particulas', estado: {}, datos: { atomos: AT1, especies: ESP1, alto: 130, separacion: 30, cajas: [
      { titulo: 'Aire', particulas: [{ e: 'N2', n: 4 }, { e: 'O2', n: 1 }], rotulo: 'N₂ y O₂' },
      // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): el balón al 99 % aún tiene
      // trazas: el dibujo es un modelo que las deja fuera, y lo dice, para no contradecir «otra clase de partícula basta».
      { titulo: 'Balón de oxígeno', particulas: [{ e: 'O2', n: 5 }], rotulo: 'O₂, sin las trazas' },
    ], alt: 'Dos lupas. En la del aire hay cuatro moléculas de nitrógeno, N₂, y una de oxígeno, O₂: dos clases de partícula. En la del balón de oxígeno medicinal hay cinco moléculas de O₂; el modelo deja fuera las pocas trazas de otros gases.' } },
    pregunta: {
      texto: 'En 2020, el Perú también aprobó el oxígeno medicinal al 93 %, que sale de plantas que no enfrían el aire. El resto de ese gas es argón y algo de nitrógeno. ¿Qué es ese gas?',
      opciones: [
        { id: 'c', texto: 'Una mezcla homogénea, aunque casi todo sea oxígeno', correcta: true },
        { id: 'casi', texto: 'Una sustancia pura, porque casi todo es oxígeno', error: 'QM-CASI-PURA',
          siFuera: 'Casi todo es O₂, bien visto, y por eso le sirve al paciente. Pero basta otra clase de partícula para que sea mezcla: el argón y el nitrógeno siguen ahí, repartidos en la misma fase.' },
        { id: 'nombre', texto: 'Un elemento, porque se vende con el nombre de oxígeno', error: 'QM-NOMBRE-PURO',
          siFuera: 'Se llama oxígeno, cierto, porque eso es lo que el paciente necesita. Pero el nombre con que se vende no cuenta partículas: el gas trae O₂, Ar y N₂, tres clases, así que es una mezcla.' },
        { id: 'hetero', texto: 'Una mezcla heterogénea, porque tiene tres gases distintos', error: 'QM-COMPONENTES-FASES',
          siFuera: 'Tiene tres gases distintos, bien contados, y por eso es mezcla. Pero los gases se reparten parejo, sin bordes entre ellos, así que forman una sola fase y la mezcla es homogénea.' },
      ],
      porque: 'Una sustancia pura tiene una sola clase de partícula. Este gas trae O₂, Ar y N₂ repartidos en una sola fase, así que es una mezcla homogénea, aunque el O₂ sea casi todo.',
    },
    fuente: 'Aire seco: IUPAC Gold Book; oxígeno al 93 %: RM 918-2020-MINSA y Ley 31113; oxígeno medicinal al 99 %: USP.',
  };
  const sustancia = {
    id: 'sustancia-mezcla',
    titulo: '¿Sustancia pura o mezcla?',
    pregunta: '¿Cómo sabes si algo es puro o es una mezcla?',
    temas: ['Qué estudia la química', 'Sustancias y mezclas'],
    pieza: 'quim-vasos',
    actividad: 'Echar cosas a un vaso de agua y mirar con una lupa qué partículas hay.',
    aprendizaje: 'Para saber si algo es puro se cuentan las clases de partícula, no se mira el aspecto. Una mezcla de una sola fase es homogénea.',
    ejemplos: EJEMPLOS_SUSTANCIA,
    // Lee: qué estudia la química, sus ramas (decisiones, 17 nov), la lupa como modelo y qué es una fase. No dice qué es
    // una sustancia pura ni una mezcla (eso se descubre al jugar) ni nombra el hielo (es la predicción).
    lee: {
      tarjetas: [
        { titulo: '¿Qué estudia la química?', texto: 'La química estudia la materia: de qué está hecha, cómo cambia y cuánta energía gana o pierde al cambiar. Materia es todo lo que tiene masa y ocupa un lugar: el agua de estos vasos, el aire, tu chompa.',
          pieza: 'quim-vasos', dibujo: mesa1([destilada(false), conAzucar(false), conAceite(false)], { clave: false }) },
        { titulo: 'Las ramas de la química', texto: 'La química general estudia lo común a toda la materia. La inorgánica estudia minerales, sales y metales; la orgánica, los compuestos del carbono, y la bioquímica, los seres vivos. La analítica averigua qué hay y cuánto, y la fisicoquímica mide la energía de los cambios.' },
        { titulo: 'Una lupa imaginaria', texto: 'La materia está hecha de partículas diminutas que no se ven. La lupa las dibuja como bolitas: es un modelo, no una foto. Cada bolita es un átomo, y su color dice de qué elemento es. Los átomos pegados forman una partícula, y las que tienen los mismos átomos son de la misma clase: todas las del agua son H₂O.',
          pieza: 'quim-vasos', dibujo: mesa1([destilada()]) },
        { titulo: 'Qué mirar al jugar', texto: 'Una fase es una zona que se ve igual en todos sus puntos, con un borde que la separa de otra: el aceite forma una fase sobre el agua. Al jugar, mira el vaso por fuera y, en la lupa, cuántas clases de partícula hay.' },
      ],
    },
    juega: {
      pieza: 'quim-vasos',
      consigna: 'Endulzaste un vaso de agua destilada con una cucharadita de azúcar. Revuelve, prueba otras cosas y compara con el vaso de agua sola.',
      mision: {
        texto: 'Haz que tu vaso se vea igual que el agua destilada, pero que sea una mezcla.',
        // Lo decide el motor con las partículas de la lupa: mezcla (varias sustancias) en una sola fase.
        logrado: v => { const c = Motor.clasificarCaja(listaDe(tuVaso(v.echa, v.t).lupa.capas)); return !c.pura && c.sistema === 'homogéneo'; },
        bien: 'Listo: se ve igual que el agua destilada, pero la lupa muestra dos clases de partícula.',
      },
      voz: 'Mira el vaso por fuera y después la lupa. ¿Dicen lo mismo?',
      leyenda: [
        { s: 'O', t: 'oxígeno: bolita roja llena' },
        { s: 'H', t: 'hidrógeno: bolita turquesa hueca' },
        { s: 'C', t: 'carbono: bolita gris llena' },
        { s: 'Na⁺  Cl⁻', t: 'iones de la sal; disuelta, van sueltos' },
        { s: 'Si', t: 'silicio: con dos oxígenos forma la arena' },
        { s: '- - -', t: 'en la lupa, el borde entre dos fases' },
        { s: '▫▫▫', t: 'en el vaso, granitos todavía sin disolver' },
        { s: 'azúcar, aceite', t: 'moléculas grandes: la lupa las dibuja en corto' },
      ],
      controles: [
        { id: 'echa', etiqueta: 'Le echas al agua', opciones: Object.keys(ECHA).map(k => ({ valor: k, texto: ECHA[k].texto })) },
        { id: 't', etiqueta: 'Tiempo revolviendo', min: 0, max: 30, paso: 2, inicio: 0, unidad: 's', decimales: 0, auto: { velocidad: 3 } },
      ],
      dibujo: v => juego1(v),
      lectura: v => lectura1(v),
      minimo: 3,
    },
    predice: {
      pregunta: 'En un vaso de agua flotan unos cubitos de hielo. Por fuera se ven dos partes. Con la lupa, ¿qué hay en el vaso?',
      datos: ['El agua se congela a 0 °C', 'Agua: partículas H₂O, de 1 oxígeno y 2 hidrógenos'],
      voz: 'Antes de mirar, decide qué esperas ver en la lupa.',
      pieza: 'quim-vasos',
      opciones: [
        { id: 'c', texto: 'Una sola sustancia, el agua, en dos fases', correcta: true },
        { id: 'vista', texto: 'Una mezcla, porque se ven dos partes', error: 'MA10', siFuera: 'Se ven dos partes, bien visto, pero eso cuenta fases y no sustancias. Para que fuera mezcla haría falta otra clase de partícula, y el hielo también es H₂O: es agua en otra fase.' },
        { id: 'dos', texto: 'Dos sustancias distintas: el hielo y el agua', error: 'MA9', siFuera: 'Hielo y agua se ven distintos, es cierto, pero lo que decide si son sustancias distintas son sus partículas. Si el hielo tuviera otras partículas, serían dos sustancias; aquí los dos son H₂O.' },
        { id: 'homo', texto: 'Una mezcla de una sola fase, porque todo es agua', error: 'QM-HOMO', siFuera: 'Todo es agua, eso sí, y por eso no es mezcla: una mezcla necesita dos sustancias o más. Además, el hielo forma otra zona con borde, así que no hay una sola fase sino dos.' },
      ],
      dibujo: mesa1([{ tipo: 'vaso', titulo: 'Agua con hielo', cubitos: 2, lupa: { vacia: true, foco: 0.74 } }]),
      revelar: mesa1([{ tipo: 'vaso', titulo: 'Agua con hielo', cubitos: 2, lupa: { foco: 0.74, capas: [{ alto: 0.45, particulas: [{ e: 'H2O', n: 4 }], orden: 'filas' }, { alto: 0.55, particulas: [{ e: 'H2O', n: 4 }] }] } }]),
      coincide: 'Coincide: una sola clase de partícula, H₂O, en dos fases: hielo y agua líquida.',
      noCoincide: 'La lupa muestra una sola clase de partícula, H₂O, en dos fases: hielo arriba y agua abajo.',
    },
    mira: {
      haz: ['Mira el agua con la lupa', 'Cuenta clases de partícula', 'Mira el agua con azúcar', 'Mira el agua con aceite', 'Compara los tres vasos'],
      pieza: 'quim-vasos',
      datos: mesa1([destilada(true, 1), conAzucar(true, 3), conAceite(true, 4)]).datos,
      voz: 'Comparemos los tres vasos: primero por fuera, después con la lupa.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Por fuera, el agua destilada y el agua con azúcar se ven iguales: transparentes y sin bordes. Con solo mirarlas no se puede saber cuál es pura.' },
        { estado: { corte: 1 }, texto: 'En el agua destilada, todas las partículas son H₂O: hay una sola clase, así que es una sustancia pura.', ecuacion: ['sustancia pura: 1 clase de partícula'] },
        { estado: { corte: 2 }, texto: 'Cada partícula H₂O une átomos de dos elementos, oxígeno e hidrógeno, así que el agua es un compuesto.', ecuacion: ['compuesto: átomos distintos unidos'] },
        { estado: { corte: 3 }, texto: 'En el agua con azúcar hay dos clases de partícula, y las dos se reparten en una sola fase.', ecuacion: ['mezcla homogénea: 1 fase'] },
        { estado: { corte: 4 }, texto: 'En el agua con aceite también hay dos clases, pero cada una queda en su capa, con un borde entre ellas.', ecuacion: ['mezcla heterogénea: 2 fases o más'] },
        { estado: { corte: 4 }, texto: 'El azúcar disuelto no forma otra fase, porque sus partículas quedan repartidas entre las del agua. Por eso el agua con azúcar tiene dos componentes y una sola fase.', ecuacion: ['agua con azúcar: 2 componentes, 1 fase'] },
      ],
    },
    regla: {
      texto: 'Una clase de partícula es un tipo de molécula, de átomo o de par de iones, como el H₂O o el NaCl. Una sustancia pura tiene una sola clase: es elemento si tiene un solo elemento, y compuesto si une varios. Una mezcla tiene varias, aunque se vea pareja: el agua con azúcar parece agua sola y es mezcla.',
      ecuacion: ['fase: zona que se ve pareja, con un borde', '   ·   ', 'homogénea: 1 fase;  heterogénea: 2 o más', '   ·   ', 'componentes: cuántas sustancias distintas hay'],
      condicion: 'cuentas las partículas y no te guías por el aspecto: lo disuelto queda dentro de la fase del líquido, y el hielo es la misma agua en otra fase. Si no, el agua con hielo parece una mezcla y el agua salada, dos fases.',
      voz: 'Primero cuenta clases de partícula; después, fases.',
    },
    mundo: MUNDO_SUSTANCIA,
    // Así se resuelve: el mismo tipo que «Ahora tú» con la misma semilla, pero otro caso (caso1(s, true)).
    resuelve: {
      pieza: 'quim-vasos',
      generar(s) {
        const c = caso1(s, true);
        if (c.tipo === 0) return {
          enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo,
          pasos: [
            { tipo: 'pide', texto: 'Piden clasificar la muestra: elemento, compuesto, mezcla homogénea o mezcla heterogénea.' },
            { tipo: 'datos', texto: `En la lupa hay ${c.real === 'elemento' || c.real === 'compuesto' ? 'una sola clase de partícula' : c.porque.includes('iones de la sal') ? 'agua y los iones de la sal' : 'dos clases de partícula'}${c.real === 'heterogenea' ? ', separadas por un borde' : ''}.` },
            { tipo: 'regla', texto: 'Primero cuento las clases de partícula: si hay una, es sustancia pura, y si hay varias, es mezcla. Después miro los átomos de la sustancia pura o las fases de la mezcla.' },
            { tipo: 'aplica', texto: c.porque, ecuacion: [dR(NOMBRE_CLASE[c.real])] },
            { tipo: 'sentido', texto: 'Comprobación: la clase salió de las partículas de la lupa y no del aspecto, porque por fuera una mezcla homogénea y una sustancia pura se ven iguales.' },
          ],
          respuesta: NOMBRE_CLASE[c.real],
        };
        if (c.tipo === 1) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: `Piden clasificar ${c.m.nombre}.` },
            { tipo: 'datos', texto: `El dato dice qué tiene ${c.m.nombre}: ${c.m.dato.split(': ')[1]}.` },
            { tipo: 'regla', texto: 'Con una sola clase de partícula es sustancia pura, que puede ser elemento o compuesto. Con varias es mezcla: homogénea si forma una fase y heterogénea si forma más.' },
            { tipo: 'aplica', texto: `${c.porque} Se clasifica como ${CORTO_CLASE[c.real]}.`, ecuacion: [dR(NOMBRE_CLASE[c.real])] },
            { tipo: 'sentido', texto: c.real === 'homogenea' ? 'Comprobación: se ve parejo y aun así es mezcla. Que se vea parejo dice que es homogénea, no que sea pura.' : 'Comprobación: la clase sale de las sustancias que el dato dice que tiene, no de cómo se ve, porque a simple vista no se distinguen las partículas.' },
          ],
          respuesta: NOMBRE_CLASE[c.real],
        };
        if (c.tipo === 2) {
          const F = c.S.c.nFases, C = c.S.c.nComponentes;
          return {
            enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo,
            pasos: [
              { tipo: 'pide', texto: 'Piden dos números: cuántas fases hay, es decir, zonas con borde, y cuántos componentes, es decir, sustancias distintas.' },
              { tipo: 'datos', texto: `En el vaso hay ${c.S.texto}.` },
              { tipo: 'regla', texto: 'Una fase es una zona que se ve pareja y tiene borde, y un componente es una sustancia distinta. Lo disuelto se reparte en el líquido y no forma zona propia; el hielo es agua sólida: otra fase, el mismo componente.' },
              { tipo: 'aplica', texto: `${cuentaSistema(c.S)}.`, ecuacion: [dR(fc(F, C))] },
              { tipo: 'sentido', texto: 'Comprobación: cada fase es una zona con borde que se ve en la figura, y lo disuelto no forma ninguna zona aparte. Puede haber más componentes que fases, porque una fase puede llevar varias sustancias.' },
            ],
            respuesta: fc(F, C),
          };
        }
        if (c.tipo === 3) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: `Piden el único material que es ${c.buscaMezcla ? 'mezcla' : 'sustancia pura'}.` },
            { tipo: 'datos', texto: 'Los datos dicen qué partículas tiene cada uno de los cuatro materiales.' },
            { tipo: 'regla', texto: 'Si hay una sola clase de partícula, es sustancia pura; si hay varias, es mezcla. Que se vea parejo no decide nada, porque una mezcla homogénea, como el aire, también se ve pareja.' },
            { tipo: 'aplica', texto: `${cuatroPorque(c)}.`, ecuacion: [dR(c.q.bueno.corto)] },
            { tipo: 'sentido', texto: 'Comprobación: solo un material cumple, como pide la pregunta. Si dos cumplieran, alguno estaría mal leído, y habría que volver a contar las sustancias de su dato.' },
          ],
          respuesta: c.q.bueno.corto,
        };
        return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: 'Piden si las sustancias de la mezcla son elementos, compuestos o de las dos clases.' },
            { tipo: 'datos', texto: `La mezcla tiene ${c.m.formulas.length} sustancias, y el dato da la fórmula de cada una.` },
            { tipo: 'regla', texto: 'Cada símbolo de una fórmula es un elemento. Si la fórmula tiene un solo símbolo, como O₂, todos sus átomos son iguales y es un elemento; si tiene dos o más, como CO₂, une átomos distintos y es un compuesto.' },
            { tipo: 'aplica', texto: `${porqueFormada(c.m)}.`, ecuacion: [dR(FORMADA[c.real])] },
            { tipo: 'sentido', texto: 'Comprobación: el subíndice no cambia la clase. O₂ tiene dos átomos y sigue siendo un elemento, porque los dos son de oxígeno.' },
          ],
          respuesta: FORMADA[c.real],
        };
      },
    },
    ahoraTu: {
      pieza: 'quim-vasos',
      voz: 'Primero cuenta clases de partícula; después, fases.',
      generar(s) {
        const c = caso1(s, false);
        let solucion;
        if (c.tipo === 0 || c.tipo === 1) solucion = { texto: c.porque, ecuacion: [dR(NOMBRE_CLASE[c.real])] };
        else if (c.tipo === 2) solucion = { texto: `${cuentaSistema(c.S)}.`, ecuacion: [dR(fc(c.S.c.nFases, c.S.c.nComponentes))] };
        else if (c.tipo === 3) solucion = { texto: `${cuatroPorque(c)}.`, ecuacion: [dR(c.q.bueno.corto)] };
        else solucion = { texto: `${porqueFormada(c.m)}.`, ecuacion: [dR(FORMADA[c.real])] };
        return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujo, opciones: c.opciones, solucion };
      },
    },
  };


  // ---------- Idea 2: lo que no cambia al partir (propiedades, densidad y separación de mezclas) ----------
  // Escrita el 17 nov contra el contrato (docs/etapa2/propuesta-quimica.md, idea 2, con docs/etapa2/decisiones.md: la
  // separación de mezclas va aquí). Primera pantalla: tres objetos dorados, una balanza de cocina y una probeta (pieza
  // quim-cocina, objetos de prueba). Un dibujo de variables, nunca de partículas: m naranja (c-o, primer dato), V turquesa
  // (c-i, segundo dato), ρ violeta (c-f, lo que más se pide). Cada magnitud conserva su color en toda la idea, también
  // cuando es la que se pide (corrección del 17 nov: «la misma magnitud con el mismo color de un ejemplo a otro»; el
  // resultado lleva el color de su magnitud, molde §3). La temperatura va en verde (c-d) en toda la unidad.
  // Cambia: el objeto y si se parte · Permanece: la balanza y la probeta, con el agua en 50 mL · Progresa: del objeto
  // grande que engaña al chico que es de oro, y de entero a la mitad · Se reserva: la temperatura de ebullición, que no
  // depende de cuánta agua hay (es la predicción) · Debe verse: masa y volumen se parten; los gramos de cada cm³, no.
  // Los objetos dorados: el de oro es el más chico (unos 19,3 g/cm³; un lingote de 100 g mide unos 5,2 cm³). El grande es
  // de latón (8,5 g/cm³) y la medalla, de bronce (8,9): valores de un modelo para jugar, sin dato del mundo que citar.
  // Códigos: Q4 (la temperatura de ebullición depende de la cantidad; Rodríguez y Díaz-Higson 2012, en
  // docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md), AT1/MA11 (lo que se mide depende de cuánto hay) y
  // las hipótesis nuevas QM-RHO-INVIERTE (V/m), QM-RHO-PRODUCTO (m·V), QM-PROBETA (dividir entre la lectura y no entre lo
  // que subió), QM-L-ML (no pasar los litros a mL), QM-TIEMPO-HIERVE, QM-FILTRA-DISUELTO, QM-DECANTA-MISCIBLE y
  // QM-METODO (un método que no separa esa mezcla).
  const vO = t => ({ v: 'c-o', t }), vI = t => ({ v: 'c-i', t }), vD = t => ({ v: 'c-d', t }), vH = t => ({ v: 'c-h', t });
  const mR = vO('m'), Vr = vI('V'), rho = dR('ρ');
  const coc = (objetos, extra = {}) => ({ datos: Object.assign({ objetos }, extra), estado: {} });
  const OBJ2 = {
    grande: { texto: 'Lingote grande', carga: 'lingote-grande', m: 170, V: 20 },
    medalla: { texto: 'Medalla', carga: 'medalla', m: 71.2, V: 8 },
    chico: { texto: 'Lingote chico', carga: 'lingote', m: 96.5, V: 5 },
  };
  const AGUA0 = 50;   // mL de agua en la probeta antes de meter el objeto
  const mideObj = (o, trozo) => { const k = trozo / 100; return { m: o.m * k, V: o.V * k }; };
  // Balanza y probeta con el mismo objeto: la masa en la pantalla y lo que sube el agua.
  const pesaYMide = (titulo, carga, m, V, o = {}) => [
    { tipo: 'balanza', titulo, carga, pantalla: `${f(m)} g`, color: 'o', rotulos: [{ texto: `m = ${f(m)} g`, color: 'o' }] },
    { tipo: 'probeta', titulo: o.tituloP || 'En la probeta', antes: o.antes || AGUA0, despues: (o.antes || AGUA0) + V, max: o.max || 100, carga, marcas: true,
      rotulos: o.sinV ? [] : [{ texto: o.vPide ? 'V = ?' : `V = ${f(V)} cm³`, color: o.vPide ? undefined : 'i' }] },
  ];
  const juego2 = v => { const o = OBJ2[v.cual], x = mideObj(o, v.trozo); return coc(pesaYMide(v.trozo < 100 ? `${o.texto}, el ${f(v.trozo, 0)} %` : o.texto, o.carga, x.m, x.V)); };
  const lectura2 = v => { const x = mideObj(OBJ2[v.cual], v.trozo); return [vO(`${f(x.m)} g`), ' en ', vI(`${f(x.V)} cm³`), ': ', dR(`${f(x.m / x.V)} g en cada cm³`), '.']; };

  // Definiciones y fórmulas que van en `datos` (contrato, punto 13).
  const DEF_RHO = ['Densidad: ', rho, ' = ', mR, ' / ', Vr];
  const DEF_ML = '1 mL = 1 cm³';
  const DEF_SUBE = 'El volumen de un objeto es lo que sube el agua al meterlo';
  const DEF_INT = 'Propiedad intensiva: no depende de cuánta muestra hay';
  const DEF_EXT = 'Propiedad extensiva: depende de cuánta muestra hay';
  const METODOS2 = {
    filtracion: { nombre: 'Filtración', dato: 'Filtración: un papel retiene el sólido sin disolver y deja pasar el líquido' },
    decantacion: { nombre: 'Decantación', dato: 'Decantación: se deja asentar y se vierte la capa de arriba, la menos densa' },
    destilacion: { nombre: 'Destilación', dato: 'Destilación: se hierve; el vapor del que hierve antes se enfría y se recoge aparte' },
    evaporacion: { nombre: 'Evaporación', dato: 'Evaporación: el líquido se va al aire y queda lo que estaba disuelto' },
    imantacion: { nombre: 'Imantación', dato: 'Imantación: un imán atrae al hierro y deja lo demás' },
  };
  // Tipo 0: densidad de un objeto (balanza y probeta).
  const OBJETOS2 = [
    { nombre: 'una piedra de río', titulo: 'Piedra', carga: 'piedra', m: 81, V: 30 },
    { nombre: 'un trozo de hierro', titulo: 'Hierro', carga: 'cubo', m: 158, V: 20 },
    { nombre: 'una moneda de plata', titulo: 'Moneda', carga: 'moneda', m: 31.5, V: 3 },
    { nombre: 'una pepita de oro', titulo: 'Pepita', carga: 'piedra', m: 38.6, V: 2 },
    { nombre: 'un trozo de aluminio', titulo: 'Aluminio', carga: 'cubo', m: 54, V: 20 },
    { nombre: 'una tuerca de cobre', titulo: 'Tuerca', carga: 'anillo', m: 44.5, V: 5 },
    { nombre: 'un trozo de vidrio', titulo: 'Vidrio', carga: 'piedra', m: 50, V: 20 },
  ];
  // Tipo 1: masa o volumen de un líquido, con su densidad de libro («unos»).
  const LIQUIDOS2 = [
    { nombre: 'aceite', rho: 0.92 }, { nombre: 'alcohol', rho: 0.79 }, { nombre: 'leche', rho: 1.03 }, { nombre: 'miel', rho: 1.4 },
  ];
  // Tipo 2: qué cambia al partir. Tipo 3: cuántas intensivas hay en una lista (como San Marcos). Las decide el motor.
  const MATERIAL2 = ['un trozo de cobre', 'un queso', 'una barra de chocolate', 'un trozo de hielo', 'una vela'];
  const EXT2 = ['masa', 'volumen', 'peso'], INT2 = ['densidad', 'temperatura de fusión', 'color', 'dureza', 'olor', 'brillo'];
  const LISTAS2 = [
    ['masa', 'densidad', 'color', 'volumen', 'temperatura de ebullición'],
    ['temperatura', 'peso', 'olor', 'calor absorbido', 'dureza'],
    ['volumen', 'temperatura de fusión', 'masa', 'viscosidad', 'brillo'],
    ['longitud', 'densidad', 'temperatura', 'sabor', 'masa'],
    ['peso', 'volumen', 'temperatura de ebullición', 'conductividad eléctrica', 'longitud'],
  ];
  // Tipo 4: el método para separar una mezcla (MotorMateria.metodoPara). En agua con arena sirven filtrar y decantar:
  // la pregunta pide uno y el otro no está entre las opciones; lo mismo con la sal (evaporar o destilar).
  const SEPARAR2 = [
    { mezcla: 'agua-arena', texto: 'separar la arena del agua de un balde', pide: 'filtracion', fuera: 'decantacion',
      vaso: { tipo: 'vaso', titulo: 'Agua con arena', fondo: { tipo: 'arena' } }, dato: 'La arena no se disuelve en el agua',
      si: { destilacion: 'Destilar también dejaría la arena, pero hace hervir toda el agua y gasta mucho calor en algo que resuelve un papel: la arena no se disuelve y el filtro la retiene.', evaporacion: 'Evaporar te deja la arena, cierto, pero el agua se va al aire y la pierdes. El filtro retiene la arena y deja pasar el agua, así que conservas las dos.', imantacion: 'Buscas una diferencia entre los componentes, bien, pero la arena no es magnética y un imán no la atrae. La diferencia útil aquí es que la arena no se disuelve.' } },
    { mezcla: 'agua-aceite', texto: 'separar el aceite del agua de una olla', pide: 'decantacion',
      vaso: { tipo: 'vaso', titulo: 'Agua con aceite', capa: { alto: 0.22 } }, dato: 'El aceite no se mezcla con el agua y flota sobre ella',
      si: { filtracion: 'Filtrar retiene granos sólidos, pero el agua y el aceite son líquidos y pasan juntos por el papel. Lo que los distingue es la densidad: el aceite flota en su propia capa.', evaporacion: 'Evaporar se lleva el agua al aire, así que no la recuperas. Como el agua y el aceite forman dos capas, basta con dejar reposar y verter la de arriba.', imantacion: 'Buscas una diferencia entre los componentes, bien, pero ni el agua ni el aceite son magnéticos. La diferencia útil es la densidad: el aceite flota en su propia capa.' } },
    { mezcla: 'agua-alcohol', texto: 'separar el alcohol del agua', pide: 'destilacion',
      vaso: { tipo: 'vaso', titulo: 'Agua con alcohol' }, dato: 'El alcohol se mezcla del todo con el agua; hierve a unos 78 °C y el agua a 100 °C',
      si: { decantacion: 'Decantar sirve cuando hay dos capas, pero el agua y el alcohol se mezclan del todo y forman una sola fase. Lo que los distingue es que hierven a temperaturas distintas.', filtracion: 'Filtrar retiene granos sólidos, pero el agua y el alcohol son líquidos mezclados y pasan juntos por el papel. Lo que los distingue es su temperatura de ebullición.', evaporacion: 'Evaporar se lleva los dos líquidos al aire, y no queda nada que recoger. Para separarlos hay que recoger aparte el vapor del que hierve antes.' } },
    { mezcla: 'hierro-azufre', texto: 'separar limaduras de hierro de azufre en polvo', pide: 'imantacion',
      vaso: { tipo: 'vaso', titulo: 'Hierro y azufre', nivel: 0, polvo: true }, dato: 'Hierro y azufre: dos polvos sólidos mezclados',
      si: { filtracion: 'Filtrar necesita un líquido que pase por el papel y deje el sólido, y aquí los dos son polvos sólidos. La diferencia útil es que el hierro es magnético y el azufre no.', decantacion: 'Decantar necesita un líquido donde algo se asiente o flote, y aquí los dos son polvos sólidos. La diferencia útil es que el hierro es magnético y el azufre no.', destilacion: 'Destilar necesita un líquido que hierva, y aquí no hay ninguno: son dos polvos sólidos. La diferencia útil es que el hierro es magnético y el azufre no.' } },
    { mezcla: 'agua-sal', texto: 'sacar la sal del agua de mar; el agua no importa', pide: 'evaporacion', fuera: 'destilacion',
      vaso: { tipo: 'vaso', titulo: 'Agua de mar' }, dato: 'La sal está disuelta en el agua: no se ve',
      si: { filtracion: 'Filtrar retiene un sólido sin disolver, pero la sal disuelta está repartida entre el agua y pasa con ella por el papel.', decantacion: 'Decantar necesita dos capas, pero la sal disuelta no forma ninguna capa: el agua salada es una sola fase.', imantacion: 'Buscas una diferencia entre los componentes, bien, pero la sal no es magnética. La diferencia útil es que el agua se evapora y la sal no.' } },
    { mezcla: 'agua-sal', texto: 'recuperar el agua y también la sal de un agua salada', pide: 'destilacion', fuera: 'evaporacion',
      vaso: { tipo: 'vaso', titulo: 'Agua salada' }, dato: 'La sal está disuelta en el agua: no se ve',
      si: { filtracion: 'Filtrar retiene un sólido sin disolver, pero la sal disuelta está repartida entre el agua y pasa con ella por el papel.', decantacion: 'Decantar necesita dos capas, pero la sal disuelta no forma ninguna capa: el agua salada es una sola fase.', imantacion: 'Buscas una diferencia entre los componentes, bien, pero la sal no es magnética. La diferencia útil es que el agua se evapora y la sal no.' } },
  ];
  const ART2 = x => `${['masa', 'densidad', 'dureza', 'longitud', 'temperatura de fusión'].includes(x) ? 'la' : 'el'} ${x}`;
  const ERR_MET = { filtracion: 'QM-FILTRA-DISUELTO', decantacion: 'QM-DECANTA-MISCIBLE', destilacion: 'QM-METODO', evaporacion: 'QM-METODO', imantacion: 'QM-METODO' };
  const vaso2 = v => fig2([Object.assign({}, v)]);
  const fig2 = (objetos, extra) => Object.assign({ pieza: 'quim-cocina' }, coc(objetos, extra));
  const unos = x => `unos ${f(x)}`;
  const opcionesNum = (correcta, ds, fmt) => opciones(correcta, ds, fmt);

  function caso2(s, otro) {
    const tipo = s % 5, r = azar(s + (otro ? 900 : 0));
    if (tipo === 0) {
      const o = OBJETOS2[idx(s, OBJETOS2.length, otro)], rh = o.m / o.V, despues = AGUA0 + o.V;
      return { tipo, o, rh, despues, dibujo: coc(pesaYMide(o.titulo, o.carga, o.m, o.V, { sinV: true })),
        datos: [DEF_RHO, DEF_ML, DEF_SUBE],
        pregunta: ['La balanza marca ', vO(`${f(o.m)} g`), ` para ${o.nombre}. En la probeta, el agua sube de ${AGUA0} mL a ${f(despues)} mL. ¿Cuál es su densidad?`],
        opciones: opcionesNum(rh, [
          { id: 'inv', valor: o.V / o.m, error: 'QM-RHO-INVIERTE', siFuera: 'Usaste masa y volumen, bien, pero al revés. Volumen entre masa da cuántos cm³ hay en cada gramo; la densidad pide cuántos gramos hay en cada cm³, así que la masa va arriba.' },
          { id: 'lect', valor: o.m / despues, error: 'QM-PROBETA', siFuera: `Dividiste la masa, bien, pero entre la lectura final de la probeta. Esa lectura incluye los ${AGUA0} mL de agua que ya había, y el volumen del objeto es solo lo que subió.` },
          { id: 'prod', valor: o.m * o.V, error: 'QM-RHO-PRODUCTO', siFuera: 'Usaste masa y volumen, bien, pero los multiplicaste. La densidad dice cuántos gramos hay en cada cm³, y eso sale de repartir la masa entre el volumen: se divide.' },
        ], x => `${f(x)} g/cm³`) };
    }
    if (tipo === 1) {
      const l = LIQUIDOS2[idx(s, LIQUIDOS2.length, otro)], litros = r.de([0.5, 1.5, 2, 2.5, 3]), mL = litros * 1000, masa = l.rho * mL;
      const pideM = (Math.floor(s / 5) + (otro ? 1 : 0)) % 2 === 0;
      const datos = [DEF_RHO, `${l.nombre[0].toUpperCase()}${l.nombre.slice(1)}: ${unos(l.rho)} g/mL`, '1 L = 1000 mL'];
      if (pideM) return { tipo, l, litros, mL, masa, pideM, datos,
        pregunta: ['¿Cuál es la masa de ', vI(`${f(litros)} L`), ` de ${l.nombre}?`],
        opciones: opcionesNum(masa, [
          { id: 'sinml', valor: l.rho * litros, error: 'QM-L-ML', siFuera: 'Multiplicaste densidad por volumen, bien, pero con el volumen en litros. La densidad está en gramos por mL, así que antes hay que pasar los litros a mL: 1 L son 1000 mL.' },
          { id: 'div', valor: mL / l.rho, error: 'QM-RHO-INVIERTE', siFuera: 'Pasaste a mL, bien, pero dividiste. Si cada mL tiene cierta masa, más mL juntan más masa: la masa es la densidad por el volumen.' },
          { id: 'agua', valor: mL, error: 'QM-COMO-AGUA', siFuera: 'Así sería con agua, que tiene 1 g en cada mL y por eso sus gramos y sus mL coinciden. Este líquido tiene otra densidad, y hay que usarla en la cuenta.' },
        ], x => `${f(x)} g`) };
      return { tipo, l, litros, mL, masa, pideM, datos,
        pregunta: ['¿Qué volumen ocupan ', vO(`${f(masa)} g`), ` de ${l.nombre}? Responde en mL.`],
        opciones: opcionesNum(mL, [
          { id: 'mult', valor: masa * l.rho, error: 'QM-RHO-PRODUCTO', siFuera: 'Usaste la masa y la densidad, bien, pero las multiplicaste. Para saber cuántos mL juntan esos gramos, se divide la masa entre los gramos que hay en cada mL.' },
          { id: 'agua', valor: masa, error: 'QM-COMO-AGUA', siFuera: 'Así sería con agua, que tiene 1 g en cada mL y por eso sus gramos y sus mL coinciden. Este líquido tiene otra densidad, y hay que usarla en la cuenta.' },
          { id: 'litros', valor: masa / l.rho / 1000, error: 'QM-L-ML', siFuera: 'La división está bien, pero la densidad estaba en g/mL, así que el resultado ya salía en mL. Al dividirlo entre 1000 lo pasaste a litros, y piden mililitros.' },
        ], x => `${f(x)} mL`) };
    }
    if (tipo === 2) {
      const mat = MATERIAL2[idx(s, MATERIAL2.length, otro)], pideExt = r() < 0.5;
      const buenas = pideExt ? EXT2 : INT2, malas = pideExt ? INT2 : EXT2.concat(['longitud']);
      const buena = r.de(buenas), otras = [];
      while (otras.length < 3) { const x = r.de(malas); if (!otras.includes(x)) otras.push(x); }
      const lista = [buena, ...otras].sort();
      const may = x => x[0].toUpperCase() + x.slice(1);
      return { tipo, mat, pideExt, buena, datos: [DEF_INT, DEF_EXT],
        pregunta: pideExt ? `Partes ${mat} en dos pedazos iguales. ¿Qué propiedad de cada pedazo es la mitad de la del entero?`
          : `Partes ${mat} en dos pedazos iguales. ¿Qué propiedad de cada pedazo es igual a la del entero?`,
        opciones: lista.map(x => (x === buena ? { id: 'c', texto: may(x), correcta: true }
          : { id: x.replace(/\s+/g, '-'), texto: may(x), error: 'AT1',
            siFuera: Motor.propiedad(x).tipo === 'intensiva' ? `Buscaste algo que se mide, bien, pero ${ART2(x)} depende del material y no de cuánto hay: cada pedazo lo conserva entero. Lo que se parte por la mitad depende de la cantidad.`
              : `Se mide, bien, pero ${ART2(x)} depende de cuánto hay: cada pedazo tiene la mitad. Lo que queda igual en cada pedazo depende solo del material.` })) };
    }
    if (tipo === 3) {
      const lista = LISTAS2[idx(s, LISTAS2.length, otro)], c = Motor.clasificarPropiedades(lista);
      return { tipo, lista, c, datos: [DEF_INT, DEF_EXT],
        pregunta: `De esta lista, ¿cuántas son propiedades intensivas? ${listaPalabras(lista)}.`,
        opciones: opcionesNum(c.nIntensivas, [
          { id: 'medible', valor: lista.length - c.errores.medibleEsExtensiva, error: 'AT1', siFuera: 'Viste las que dependen de la cantidad, bien. Pero que una propiedad se mida con un número no la vuelve extensiva: la temperatura o la densidad se miden y no crecen al juntar más muestra.' },
          { id: 'temp', valor: lista.length - c.errores.temperaturaExtensiva, error: 'Q4', siFuera: 'Casi todas están bien. Pero las temperaturas no se suman al juntar dos muestras: dos vasos de agua a 20 °C, juntos, siguen a 20 °C y no a 40 °C. Por eso son intensivas.' },
          { id: 'mas', valor: c.nIntensivas + 1, error: 'AT1', siFuera: 'Contaste las intensivas, bien, pero una de las que contaste crece si hay más muestra. Prueba con cada una: si al tener el doble de muestra también se duplica, es extensiva.' },
          { id: 'menos', valor: c.nIntensivas - 1, error: 'AT1', siFuera: 'Contaste las intensivas, bien, pero falta una. Prueba con cada una: si al tener el doble de muestra queda igual, es intensiva, aunque no sea una densidad ni una temperatura.' },
        ], x => String(x)) };
    }
    const q = SEPARAR2[idx(s, SEPARAR2.length, otro)], ad = Motor.metodoPara(q.mezcla).adecuados;
    const metodos = Object.keys(METODOS2).filter(k => k !== q.fuera), malos = metodos.filter(k => k !== q.pide && q.si[k]).slice(0, 3);
    return { tipo, q, ad, dibujo: coc([q.vaso]), datos: [q.dato, ...metodos.map(k => METODOS2[k].dato)].slice(0, 6),
      pregunta: `Quieres ${q.texto}. ¿Qué método usas?`,
      opciones: [{ id: 'c', texto: METODOS2[q.pide].nombre, correcta: true }, ...malos.map(k => ({ id: k, texto: METODOS2[k].nombre, error: ERR_MET[k], siFuera: q.si[k] }))] };
  }
  const ARGUMENTO_SEP = {
    filtracion: 'La arena es un sólido sin disolver, con granos más grandes que los huecos del papel, así que el papel la retiene y deja pasar el agua.',
    decantacion: 'El aceite no se mezcla con el agua y es menos denso, así que forma una capa arriba; se deja reposar y se vierte esa capa aparte.',
    destilacion: 'Los componentes hierven a temperaturas distintas: el que hierve antes se va como vapor, y ese vapor se enfría y se recoge aparte, mientras el otro queda en el recipiente.',
    evaporacion: 'Basta con que el agua se vaya al aire, porque la sal disuelta no se evapora y queda en el fondo. El agua se pierde, pero aquí no importa.',
    imantacion: 'Un imán atrae solo al hierro, porque el hierro es magnético y el azufre no; el azufre se queda donde estaba.',
  };

  // Ejemplos resueltos de la idea 2 (pestaña «Ejemplos»): 5 por nivel. N1, un paso (ρ = m/V, leer la probeta, intensiva o
  // extensiva, un método); N2, dos pasos (litros a mL, despejar, identificar el metal, contar intensivas); N3, de examen
  // (la corona, dos métodos en orden, kg y cm³ mezclados, las tres partes del hierro, método y propiedad a la vez).
  // La figura muestra el planteamiento: lo pedido va con «?» y en tinta.
  // Cuentas revisadas aparte (17 nov, script fuera del repo, cuentas-materia.py, que no usa este
  // archivo): 96,5/5 = 19,3; 62 − 50 = 12; 2·1000·0,92 = 1840; 55 − 50 = 5 y 44,5/5 = 8,9; 395/0,79 = 500; 3 de 5
  // intensivas; 90 − 50 = 40 y 579/40 = 14,475 ≈ 14,5 < 19,3; 10³ = 1000 y 2700/1000 = 2,7; 237/3 = 79, 237/30 = 7,9
  // y 79/10 = 7,9.
  // Correcciones del 17 nov (lector en frío), rehechas con otro script fuera del repo (cuentas-corr.py, sin este archivo):
  // todas las respuestas que cambiaron de forma o de color dan lo mismo; ver rutinas/frio/quimica.materia-y-energia.md.
  const EJEMPLOS_PROPIEDADES = [
    { nivel: 1, titulo: 'Un lingote chico',
      enunciado: ['Un lingote dorado tiene una masa de ', vO('96,5 g'), ' y un volumen de ', vI('5 cm³'), '. ¿Cuál es su densidad?'],
      datos: [DEF_RHO],
      figura: fig2([{ tipo: 'balanza', titulo: 'Lingote', carga: 'lingote', pantalla: '96,5 g', color: 'o', rotulos: [{ texto: 'ρ = ?' }] }]),
      solucion: [{ texto: ['Se divide la masa entre el volumen: cuántos gramos hay en cada cm³.'], ecuacion: [rho, ' = ', { frac: [vO('96,5 g'), vI('5 cm³')] }, ' = ', dR('19,3 g/cm³')] }],
      respuesta: [dR('19,3 g/cm³')] },
    { nivel: 1, titulo: 'Una piedra en la probeta',
      enunciado: ['El agua de una probeta marca ', vI('50 mL'), '. Al meter una piedra, sube a ', vI('62 mL'), '. ¿Cuál es el volumen de la piedra?'],
      datos: [DEF_SUBE, DEF_ML],
      figura: fig2([{ tipo: 'probeta', titulo: 'Con la piedra', antes: 50, despues: 62, carga: 'piedra', marcas: true, rotulos: [{ texto: 'V = ?' }] }]),
      solucion: [{ texto: ['Al entrar, la piedra empuja el agua hacia arriba justo lo que ocupa, así que su volumen es lo que subió el agua, no la lectura final.'], ecuacion: [vI('62 mL'), ' − ', vI('50 mL'), ' = ', vI('12 mL'), ' = ', vI('12 cm³')] }],
      respuesta: [vI('12 cm³')] },
    { nivel: 1, titulo: 'Un saco de papa',
      enunciado: 'En el mercado pesan un saco de papa. ¿Su masa es una propiedad intensiva o extensiva?',
      datos: [DEF_INT, DEF_EXT],
      solucion: [{ texto: ['Medio saco pesa la mitad, y dos sacos, el doble: la masa depende de cuánta papa hay. Es ', dR('extensiva'), '.'] }],
      respuesta: [dR('Extensiva')] },
    { nivel: 1, titulo: 'Arena en el agua',
      enunciado: 'Un balde tiene agua con arena que no se disuelve. ¿Con qué método separas la arena, sin perder el agua?',
      datos: [METODOS2.filtracion.dato, METODOS2.evaporacion.dato, METODOS2.destilacion.dato],
      figura: vaso2({ tipo: 'vaso', titulo: 'Agua con arena', fondo: { tipo: 'arena' } }),
      solucion: [{ texto: ['La arena es un sólido sin disolver: el papel la retiene y el agua pasa. Evaporar perdería el agua.'] }],
      respuesta: [dR('Filtración')] },
    { nivel: 1, titulo: 'Medio queso',
      enunciado: 'Partes un queso por la mitad. ¿Cambia la densidad de cada mitad?',
      datos: [DEF_RHO, DEF_INT],
      solucion: [{ texto: ['Cada mitad tiene la mitad de la masa y la mitad del volumen; la división da lo mismo. La densidad ', dR('no cambia'), '.'] }],
      respuesta: [dR('No'), ': es la misma'] },
    { nivel: 2, titulo: 'Una botella de aceite',
      enunciado: ['¿Cuál es la masa de una botella con ', vI('2 L'), ' de aceite?'],
      datos: [DEF_RHO, 'Aceite: unos 0,92 g/mL', '1 L = 1000 mL'],
      solucion: [
        { texto: ['Primero, el volumen en mL, porque la densidad está en g/mL.'], ecuacion: [vI('2 L'), ' = ', vI('2000 mL')] },
        { texto: ['Después, de ρ = m/V se despeja la masa: densidad por volumen.'], ecuacion: [mR, ' = ', dR('0,92 g/mL'), ' · ', vI('2000 mL'), ' = ', vO('1840 g')] },
      ],
      respuesta: [vO('1840 g'), ', unos 1,84 kg'] },
    { nivel: 2, titulo: '¿De qué metal es?',
      enunciado: ['Una tuerca tiene ', vO('44,5 g'), ' y en la probeta el agua sube de 50 mL a 55 mL. ¿De qué metal puede ser?'],
      datos: [DEF_RHO, DEF_SUBE, 'Unos: oro 19,3; plata 10,5; cobre 8,9; aluminio 2,7 (g/cm³)'],
      figura: fig2(pesaYMide('Tuerca', 'anillo', 44.5, 5, { vPide: true })),
      solucion: [
        { texto: ['El volumen de la tuerca es lo que subió el agua, porque los 50 mL ya estaban antes.'], ecuacion: [Vr, ' = 55 − 50 = ', vI('5 cm³')] },
        { texto: ['La densidad no depende del tamaño de la tuerca, así que sirve para reconocer el metal: se calcula y se busca en la tabla.'], ecuacion: [rho, ' = ', { frac: [vO('44,5 g'), vI('5 cm³')] }, ' = ', dR('8,9 g/cm³'), ': cobre'] },
      ],
      respuesta: [dR('Cobre')] },
    { nivel: 2, titulo: 'Alcohol para el botiquín',
      enunciado: ['¿Qué volumen ocupan ', vO('395 g'), ' de alcohol?'],
      datos: [DEF_RHO, 'Alcohol: unos 0,79 g/mL'],
      solucion: [
        { texto: ['De ρ = m/V se despeja el volumen: la masa entre la densidad.'], ecuacion: [Vr, ' = ', { frac: [mR, rho] }] },
        { texto: ['Reemplazo la masa y la densidad. Al dividir gramos entre gramos por mL, los gramos se cancelan y el resultado queda en mL.'], ecuacion: [Vr, ' = ', { frac: [vO('395 g'), dR('0,79 g/mL')] }, ' = ', vI('500 mL')] },
      ],
      respuesta: [vI('500 mL')] },
    { nivel: 2, titulo: 'Cinco propiedades',
      enunciado: 'De esta lista, ¿cuántas son propiedades intensivas? Masa, densidad, color, volumen y temperatura de ebullición.',
      datos: [DEF_INT, DEF_EXT],
      solucion: [
        { texto: ['Dependen de cuánto hay: la masa y el volumen. Son extensivas.'] },
        { texto: ['No dependen: densidad, color y temperatura de ebullición. Medirse con un número no las vuelve extensivas.'] },
      ],
      respuesta: [dR('3'), ' intensivas'] },
    { nivel: 2, titulo: 'Sal y agua a la vez',
      enunciado: 'En un laboratorio quieren recuperar el agua y también la sal de un agua salada. ¿Qué método usan?',
      datos: [METODOS2.filtracion.dato, METODOS2.evaporacion.dato, METODOS2.destilacion.dato, 'La sal está disuelta en el agua: no se ve'],
      figura: vaso2({ tipo: 'vaso', titulo: 'Agua salada' }),
      solucion: [
        { texto: ['La sal disuelta pasa por un filtro, así que filtrar no sirve. Evaporar deja la sal, pero el agua se pierde en el aire.'] },
        { texto: ['Al destilar, el agua hierve, su vapor se enfría y se recoge aparte; la sal queda en el fondo.'] },
      ],
      respuesta: [dR('Destilación')] },
    { nivel: 3, titulo: 'La corona del rey',
      enunciado: ['Una corona dorada tiene ', vO('579 g'), '. En una probeta, el agua sube de 50 mL a 90 mL. ¿Es de oro puro?'],
      datos: [DEF_RHO, DEF_SUBE, DEF_ML, 'Oro: unos 19,3 g/cm³'],
      figura: fig2(pesaYMide('Corona', 'corona', 579, 40, { vPide: true })),
      solucion: [
        { texto: ['El volumen es lo que subió el agua, no la lectura final de 90 mL (error típico).'], ecuacion: [Vr, ' = 90 − 50 = ', vI('40 cm³')] },
        { texto: ['Con ese volumen, la densidad de la corona es la masa entre el volumen:'], ecuacion: [rho, ' = ', { frac: [vO('579 g'), vI('40 cm³')] }, ' ≈ ', dR('14,5 g/cm³')] },
        { texto: ['Es menos que los 19,3 g/cm³ del oro: tiene otro metal, más liviano por cm³.'] },
      ],
      respuesta: [dR('No'), ': su densidad es unos 14,5 g/cm³'] },
    { nivel: 3, titulo: 'Agua, aceite y arena',
      enunciado: 'Un balde tiene agua, una capa de aceite encima y arena en el fondo. ¿Qué dos métodos usas, y en qué orden, para separar las tres cosas?',
      datos: [METODOS2.filtracion.dato, METODOS2.decantacion.dato, METODOS2.destilacion.dato],
      figura: vaso2({ tipo: 'vaso', titulo: 'El balde', capa: { alto: 0.2 }, fondo: { tipo: 'arena' } }),
      solucion: [
        { texto: ['Primero se filtra: el papel retiene la arena, y el agua con el aceite pasan juntos.'] },
        { texto: ['Después se decanta: el aceite, menos denso, queda arriba y se vierte aparte.'] },
        { texto: ['Cada método separa por una propiedad distinta: el tamaño del sólido y la densidad.'] },
      ],
      respuesta: [dR('Filtración'), ' y después ', dR('decantación')] },
    { nivel: 3, titulo: 'Un cubo de 10 cm',
      enunciado: ['Un cubo de metal de ', vI('10 cm'), ' de lado tiene una masa de ', vO('2,7 kg'), '. ¿Cuál es su densidad en g/cm³?'],
      datos: [DEF_RHO, 'Volumen de un cubo: lado × lado × lado', '1 kg = 1000 g'],
      figura: fig2([{ tipo: 'balanza', titulo: 'El cubo', carga: 'cubo', pantalla: '2,7 kg', color: 'o', rotulos: [{ texto: 'ρ = ?' }] }]),
      solucion: [
        { texto: ['El volumen del cubo y la masa en gramos, para que salga en g/cm³.'], ecuacion: [Vr, ' = 10 · 10 · 10 = ', vI('1000 cm³'), ';  ', mR, ' = ', vO('2700 g')] },
        { texto: ['Divido la masa entre el volumen, ya los dos en gramos y en cm³:'], ecuacion: [rho, ' = ', { frac: [vO('2700 g'), vI('1000 cm³')] }, ' = ', dR('2,7 g/cm³')] },
        { texto: ['Error típico: dividir 2,7 entre 1000 sin pasar los kg a g, y obtener 0,0027.'] },
      ],
      respuesta: [dR('2,7 g/cm³')] },
    { nivel: 3, titulo: 'Una barra en tres',
      enunciado: ['Una barra de hierro de ', vO('237 g'), ' ocupa ', vI('30 cm³'), '. Se corta en tres partes iguales. ¿Qué masa y qué densidad tiene cada parte?'],
      datos: [DEF_RHO, DEF_INT, DEF_EXT],
      figura: fig2([{ tipo: 'balanza', titulo: 'La barra entera', carga: 'lingote-grande', pantalla: '237 g', color: 'o', rotulos: [{ texto: 'V = 30 cm³', color: 'i' }] }]),
      solucion: [
        { texto: ['La masa y el volumen son extensivos: cada parte tiene un tercio.'], ecuacion: [mR, ' = 237 ÷ 3 = ', vO('79 g'), ';  ', Vr, ' = 30 ÷ 3 = ', vI('10 cm³')] },
        { texto: ['La densidad de cada parte es su masa entre su volumen:'], ecuacion: [rho, ' = ', { frac: [vO('79 g'), vI('10 cm³')] }, ' = ', dR('7,9 g/cm³')] },
        { texto: ['La de la barra entera da lo mismo, porque la densidad es intensiva.'], ecuacion: [rho, ' = ', { frac: [vO('237 g'), vI('30 cm³')] }, ' = ', dR('7,9 g/cm³')] },
      ],
      respuesta: [vO('79 g'), ' y ', dR('7,9 g/cm³')] },
    // (17 nov, auditoría B11) Antes, «Alcohol y agua»: casi el mismo paso que «Sal y agua a la vez» (nivel 2). Ahora, tres
    // cosas y dos métodos en orden, con la trampa de que la sal disuelta pasa por el filtro.
    { nivel: 3, titulo: 'Agua salada con arena',
      enunciado: 'Un vaso tiene agua salada y arena en el fondo. Quieres recuperar la arena y también la sal. ¿Qué dos métodos usas, y en qué orden?',
      datos: [METODOS2.filtracion.dato, METODOS2.decantacion.dato, METODOS2.evaporacion.dato, METODOS2.imantacion.dato],
      figura: vaso2({ tipo: 'vaso', titulo: 'Agua salada con arena', fondo: { tipo: 'arena' } }),
      solucion: [
        { texto: ['Primero se filtra: el papel retiene la arena. La sal está disuelta, así que pasa con el agua.'] },
        { texto: ['Después se evapora el agua que pasó: la sal queda en el fondo del recipiente.'] },
        { texto: ['Error típico: evaporar primero. Así la sal y la arena quedan juntas, otra vez mezcladas.'] },
      ],
      respuesta: [dR('Filtración'), ' y después ', dR('evaporación')] },
  ];

  // «En el mundo» de la idea 2 (29 nov; docs/teoria.md, 4k): el lactodensímetro del centro de acopio. Reglamento de
  // la Leche y Productos Lácteos (DS 007-2017-MINAGRI, art. 8): la leche cruda tiene a 15 °C una densidad de 1,0296 a
  // 1,0340 g/mL; el método usual es la NTP 202.008. El agua, unos 1,00 g/mL: la leche aguada baja la lectura. (La grasa
  // también la mueve un poco: quitar crema la sube; por eso el acopio mide además la grasa. El texto no lo dice para no
  // cargarlo; no lo contradice.) Lo explica la regla: la densidad es intensiva, así que un vaso bien revuelto dice lo
  // mismo que el porongo entero. No toca la Predice de las dos ollas ni la misión del oro (19,3 g/cm³).
  // Figura: dos probetas con su lactodensímetro (SVG); en la leche con agua, el flotador se hunde más.
  const lacto2 = (cx, baja, titulo, rot, pie) => {
    const sup = 120, y0 = 70 + baja, bulbo = 205 + baja;
    let marcas = '';
    for (let y = y0 + 8; y < bulbo - 26; y += 10) marcas += `<line x1="${cx - 5}" y1="${y}" x2="${cx + 1}" y2="${y}" stroke="currentColor" stroke-width="1.5"/>`;
    return `<text x="${cx}" y="32" text-anchor="middle" font-size="22" font-weight="800" fill="currentColor">${titulo}</text>
      <path d="M${cx - 52} 52L${cx - 52} 262Q${cx - 52} 272 ${cx - 42} 272L${cx + 42} 272Q${cx + 52} 272 ${cx + 52} 262L${cx + 52} 52" style="fill:var(--card)" stroke="currentColor" stroke-width="3"/>
      <rect x="${cx - 50}" y="${sup}" width="100" height="150" rx="8" fill="currentColor" fill-opacity=".1"/>
      <line x1="${cx - 50}" y1="${sup}" x2="${cx + 50}" y2="${sup}" stroke="currentColor" stroke-width="2"/>
      <rect x="${cx - 6}" y="${y0}" width="12" height="${bulbo - y0 - 20}" rx="5" style="fill:var(--bg)" stroke="currentColor" stroke-width="2.5"/>
      <ellipse cx="${cx}" cy="${bulbo}" rx="17" ry="30" style="fill:var(--bg)" stroke="currentColor" stroke-width="2.5"/>
      ${marcas}
      <line x1="${cx - 18}" y1="${sup}" x2="${cx + 18}" y2="${sup}" style="stroke:var(--c-f)" stroke-width="4" stroke-linecap="round"/>
      <line x1="${cx + 18}" y1="${sup}" x2="${cx + 56}" y2="${sup}" style="stroke:var(--c-f)" stroke-width="2" stroke-dasharray="3 3"/>
      <text x="${cx + 60}" y="${sup + 6}" font-size="18" font-weight="800" style="fill:var(--c-f)">${rot}</text>
      <text x="${cx}" y="300" text-anchor="middle" font-size="19" style="fill:var(--muted)">${pie}</text>`;
  };
  const MUNDO_PROPIEDADES = {
    // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): agregar agua baja la densidad, pero
    // no siempre la saca del intervalo ni prueba sola la adulteración: una lectura baja es una alerta que se confirma con
    // otras pruebas (FAO). El DS 007-2017-MINAGRI se leyó en su copia de El Poronguito (Gloria, 2021).
    hecho: 'Un vaso de leche puede delatar el agua del porongo',
    parrafos: [
      'En un centro de acopio, donde los ganaderos entregan su leche cada mañana, se mete un lactodensímetro en una muestra. Es un flotador de vidrio con una escala, que se hunde más cuanto menos densa es la leche, y su lectura se toma justo en la superficie.',
      ['Según el reglamento peruano, la leche cruda a 15 °C tiene entre 1,0296 g y 1,0340 g en cada mL. El agua tiene menos gramos en cada mL, así que al echarle agua la densidad baja:',
        { linea: [rho, ' (leche cruda) ≥ 1,0296 g/mL'] },
        { linea: [rho, ' (agua) ≈ 1,00 g/mL'] },
        'Por eso una lectura baja da la alerta de que pudieron echarle agua, y se confirma con otras pruebas.'],
    ],
    figura: {
      svg: `<svg viewBox="0 0 520 312" width="520" height="312" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <line x1="260" y1="12" x2="260" y2="300" style="stroke:var(--line)" stroke-width="2"/>
        ${lacto2(100, 0, 'Leche cruda', 'ρ mayor', 'se hunde menos')}
        ${lacto2(352, 34, 'Leche con agua', 'ρ menor', 'se hunde más')}
      </svg>`,
      alt: 'Dos probetas con leche y un lactodensímetro flotando en cada una. En la leche cruda, el flotador sobresale más; en la leche con agua, que es menos densa, se hunde más y la superficie marca una lectura menor.',
    },
    pregunta: {
      texto: 'El acopiador mide con el lactodensímetro solo un vaso de leche, sacado de un porongo de 30 L bien revuelto. ¿Qué dice esa medida sobre todo el porongo?',
      opciones: [
        { id: 'c', texto: 'Su misma densidad, porque no depende de la cantidad', correcta: true },
        { id: 'todo', texto: 'Nada: hay que medir los 30 L, porque hay más leche', error: 'QM-INTENSIVA-EXT',
          siFuera: 'Con 30 L hay más masa y más volumen, es cierto. Pero la densidad divide la masa entre el volumen, y los dos crecen a la par: si la leche está bien revuelta, cada vaso tiene la misma densidad.' },
        { id: 'pesa', texto: 'Que el porongo es mucho más denso, porque pesa más', error: 'QM-DENSIDAD-MASA',
          siFuera: 'El porongo pesa mucho más que el vaso, bien. Pero también ocupa mucho más: la densidad compara la masa con el volumen, y esa proporción es la misma en el vaso y en el porongo.' },
      ],
      porque: 'La densidad es una propiedad intensiva: no cambia con la cantidad de muestra. Si la leche está bien revuelta, un vaso tiene la misma densidad que todo el porongo y basta para dar la alerta.',
    },
    fuente: 'Densidad de la leche cruda: DS 007-2017-MINAGRI, art. 8 (copia en El Poronguito, 2021); lectura anormal: FAO.',
  };
  const propiedades = {
    id: 'propiedades',
    titulo: 'Lo que no cambia al partir',
    pregunta: '¿Qué propiedades de una muestra no cambian al partirla?',
    temas: ['Propiedades físicas y químicas'],
    pieza: 'quim-cocina',
    actividad: 'Pesar tres objetos dorados, medirlos en una probeta y partir el de oro.',
    aprendizaje: 'Al partir una muestra, masa y volumen se parten; densidad y temperatura de ebullición no. Esas reconocen la sustancia y separan mezclas.',
    ejemplos: EJEMPLOS_PROPIEDADES,
    // Lee: cómo se mide masa y volumen, qué es una propiedad y la densidad como gramos en cada cm³. No dice qué pasa al
    // partir ni nombra la temperatura de ebullición (es la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Pesar y medir', texto: 'La balanza mide la masa, m, en gramos. La probeta con agua mide el volumen, V: al meter un objeto, el agua sube justo lo que el objeto ocupa. Un mililitro (mL) es lo mismo que un centímetro cúbico (cm³).',
          pieza: 'quim-cocina', dibujo: coc(pesaYMide('Una piedra', 'piedra', 81, 30)) },
        { titulo: 'Propiedades', texto: 'Una propiedad es algo que se observa o se mide en una muestra, como su masa, su color o su dureza. Una propiedad física se mide sin convertir la sustancia en otra. Algunas cambian si tienes más muestra, y otras no.' },
        { titulo: 'Gramos en cada cm³', texto: 'Para comparar objetos de distinto tamaño no basta la masa, porque uno grande puede pesar más aunque su material sea liviano. Por eso se divide la masa entre el volumen y se obtiene cuántos gramos hay en cada cm³: esa cuenta es la densidad. El oro tiene unos 19,3 g en cada cm³.' },
        { titulo: 'Qué mirar', texto: 'En el juego hay tres objetos dorados, y solo uno es de oro. Pésalos, mídelos en la probeta y fíjate en qué cambia y qué no cuando pesas solo un trozo.' },
      ],
    },
    juega: {
      pieza: 'quim-cocina',
      consigna: 'Los tres objetos se ven dorados, pero solo uno es de oro, que tiene unos 19,3 g en cada cm³.',
      mision: {
        texto: 'Encuentra el objeto de oro y pártelo por la mitad. ¿Cambian sus gramos por cm³?',
        logrado: v => v.cual === 'chico' && v.trozo === 50,
        bien: 'Listo: la mitad pesa la mitad, pero sigue con 19,3 g en cada cm³.',
      },
      voz: 'El más grande no es el más pesado por cada cm³.',
      leyenda: [
        { s: mR, t: 'masa: lo que marca la balanza' },
        { s: Vr, t: 'volumen: lo que sube el agua' },
        { s: 'g', t: 'gramo, unidad de masa' },
        { s: 'mL', t: 'mililitro: 1 mL = 1 cm³' },
        { s: 'cm³', t: 'centímetro cúbico, unidad de volumen' },
        { s: '%', t: 'qué parte del objeto entero es el pedazo' },
      ],
      controles: [
        { id: 'cual', etiqueta: 'Objeto', opciones: Object.keys(OBJ2).map(k => ({ valor: k, texto: OBJ2[k].texto })) },
        { id: 'trozo', etiqueta: 'Pedazo que cortas y pesas', min: 25, max: 100, paso: 25, inicio: 100, unidad: '%', decimales: 0, auto: { velocidad: 15, modo: 'rebota' } },
      ],
      dibujo: v => juego2(v),
      lectura: v => lectura2(v),
      minimo: 3,
    },
    predice: {
      pregunta: 'En una misma cocina de Juliaca hierven dos ollas destapadas: una con 1 L de agua y otra con 3 L. Las dos hierven hace rato. ¿Qué marcan sus termómetros?',
      voz: 'Antes de mirar, decide con lo que ya sabes del agua que hierve.',
      pieza: 'quim-cocina',
      opciones: [
        { id: 'c', texto: 'Lo mismo en las dos', correcta: true },
        { id: 'mas3', texto: 'Más la de 3 L, porque tiene más agua', error: 'Q4', siFuera: 'La de 3 L pidió más calor para llegar a hervir, cierto. Pero, una vez que hierve, el calor extra solo vuelve vapor más agua y no la calienta más: cuánta agua hay no cambia a qué temperatura hierve.' },
        { id: 'mas1', texto: 'Más la de 1 L, porque se calienta más rápido', error: 'Q4', siFuera: 'La de 1 L llegó antes a hervir, cierto, porque tenía menos agua que calentar. Pero llegar antes no la deja más caliente: cuando las dos hierven, están a la temperatura a la que hierve el agua en Juliaca.' },
        { id: 'tiempo', texto: 'Depende de cuánto tiempo lleva hirviendo', error: 'QM-TIEMPO-HIERVE', siFuera: 'El tiempo importa antes de hervir, cierto, porque el agua se va calentando. Pero, mientras hierve, el calor del fuego se gasta en volver vapor el agua, y su temperatura ya no sube por más que pase el tiempo.' },
      ],
      dibujo: coc([
        { tipo: 'olla', titulo: '1 L de agua', tam: 0.75, nivel: 0.55, fuego: true, hierve: true, vapor: 1, termometro: '?' },
        { tipo: 'olla', titulo: '3 L de agua', tam: 1.1, nivel: 0.75, fuego: true, hierve: true, vapor: 1, termometro: '?' },
      ]),
      revelar: coc([
        { tipo: 'olla', titulo: '1 L de agua', tam: 0.75, nivel: 0.55, fuego: true, hierve: true, vapor: 1, termometro: '87 °C', colorT: 'd' },
        { tipo: 'olla', titulo: '3 L de agua', tam: 1.1, nivel: 0.75, fuego: true, hierve: true, vapor: 1, termometro: '87 °C', colorT: 'd' },
      ]),
      coincide: 'Coincide: las dos marcan unos 87 °C, porque la temperatura de ebullición no depende de cuánta agua hay.',
      noCoincide: 'Las dos marcan unos 87 °C: la temperatura de ebullición no depende de cuánta agua hay.',
    },
    mira: {
      haz: ['Compara Juliaca con la costa', 'Pesa el agua de cada olla', 'Divide masa entre volumen', 'Reconoce el oro', 'Separa alcohol y agua', 'Separa arena, aceite y sal'],
      pieza: 'quim-cocina',
      datos: coc([
        { tipo: 'olla', titulo: '1 L de agua', tam: 0.75, nivel: 0.55, fuego: true, hierve: true, vapor: 1, termometro: '87 °C', colorT: 'd',
          rotulos: [{ texto: 'm = 1000 g', color: 'o', desde: 2 }, { texto: 'ρ = 1 g/cm³', color: 'f', desde: 3 }] },
        { tipo: 'olla', titulo: '3 L de agua', tam: 1.1, nivel: 0.75, fuego: true, hierve: true, vapor: 1, termometro: '87 °C', colorT: 'd',
          rotulos: [{ texto: 'm = 3000 g', color: 'o', desde: 2 }, { texto: 'ρ = 1 g/cm³', color: 'f', desde: 3 }] },
      ]).datos,
      voz: 'Comparemos qué cambia entre las dos ollas y qué no.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Las dos ollas marcan unos 87 °C: la temperatura a la que el agua hierve no depende de cuánta agua hay.', ecuacion: ['temperatura de ebullición: ', { llave: ['intensiva'], nota: 'no depende de cuánto hay' }] },
        // Por qué 87 °C y no 100 °C (lector en frío, 17 nov). Juliaca, a unos 3800 m de altura.
        { estado: { corte: 1 }, texto: 'Juliaca está a unos 3800 m de altura. Con menos aire encima, el agua hierve antes de llegar a 100 °C.', ecuacion: ['en Juliaca: unos ', vD('87 °C'), ';  al nivel del mar: ', vD('100 °C')] },
        { estado: { corte: 2 }, texto: 'La masa sí cambia, porque la olla grande tiene el triple de agua. Una propiedad que depende de cuánto hay se llama extensiva.', ecuacion: [mR, ': 1000 g y 3000 g → extensiva'] },
        { estado: { corte: 3 }, texto: 'En cambio, los gramos que hay en cada cm³ son los mismos en las dos ollas, porque el triple de masa ocupa también el triple de volumen.', ecuacion: [rho, ' = ', { frac: [mR, Vr] }, ' = ', { frac: ['3000 g', '3000 cm³'] }, ' = 1 g/cm³'] },
        // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q38): una densidad no identifica sola el material (el tungsteno
        // ronda 19,3 g/cm³), y el vapor de una destilación se enriquece en el más volátil, sin salir puro.
        { estado: { corte: 3 }, texto: 'Las propiedades intensivas ayudan a reconocer una sustancia: un objeto con 19,3 g en cada cm³ puede ser de oro, aunque el tungsteno tiene casi la misma densidad, así que se miden varias.', ecuacion: ['oro: unos 19,3 g/cm³;  agua: 1 g/cm³'] },
        { estado: { corte: 3 }, texto: 'En una mezcla, cada componente conserva sus propiedades intensivas, y por ellas se separa: el alcohol hierve a menor temperatura que el agua, así que el vapor sale más rico en alcohol y se recoge.', ecuacion: ['agua con alcohol: el vapor lleva más alcohol → destilación'] },
        { estado: { corte: 3 }, texto: 'La arena sin disolver queda en el papel del filtro, y el aceite, menos denso, flota y se vierte aparte. La sal disuelta pasa el filtro, así que para sacarla se evapora el agua.' },
      ],
    },
    regla: {
      texto: 'Una propiedad intensiva no cambia con la cantidad de muestra, y una extensiva sí. Si partes una barra de oro, cada mitad tiene la mitad de masa y de volumen, pero sigue con 19,3 g en cada cm³. Por eso las intensivas ayudan a reconocer una sustancia y a separar una mezcla.',
      ecuacion: [{ llave: [rho], nota: 'densidad', color: 'c-f' }, ' = ', { frac: [{ llave: [mR], nota: 'masa', color: 'c-o' }, { llave: [Vr], nota: 'volumen', color: 'c-i' }] }],
      condicion: 'separas con una propiedad en que los componentes difieren: el filtro retiene el sólido sin disolver, la decantación usa la densidad, la destilación usa la ebullición y el imán atrae al hierro. Si los dos la comparten, el método los deja juntos.',
      voz: 'Antes de calcular, pregunta si la propiedad depende de cuánto hay.',
    },
    mundo: MUNDO_PROPIEDADES,
    // Así se resuelve: el mismo tipo que «Ahora tú» con la misma semilla, pero otro caso (caso2(s, true)).
    resuelve: {
      pieza: 'quim-cocina',
      generar(s) {
        const c = caso2(s, true);
        if (c.tipo === 0) return {
          enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo,
          pasos: [
            { tipo: 'pide', texto: ['Piden la densidad ', rho, ': cuántos gramos hay en cada cm³ del objeto.'] },
            { tipo: 'datos', texto: ['La masa es ', vO(`${f(c.o.m)} g`), '. El volumen no es la lectura final de la probeta, sino lo que subió el agua: ', `${f(c.despues)} − ${AGUA0} = `, vI(`${f(c.o.V)} cm³`), '.'] },
            { tipo: 'regla', texto: 'La densidad dice cuántos gramos hay en cada cm³, así que se divide la masa entre el volumen.', ecuacion: [rho, ' = ', { frac: [mR, Vr] }] },
            { tipo: 'cuentas', texto: 'Divido la masa que marcó la balanza entre el volumen que subió el agua.', ecuacion: [rho, ' = ', { frac: [vO(`${f(c.o.m)} g`), vI(`${f(c.o.V)} cm³`)] }, ' = ', dR(`${f(c.rh)} g/cm³`)] },
            { tipo: 'sentido', texto: `Unidades: g entre cm³ da g/cm³. Y de vuelta, ${f(c.rh)} · ${f(c.o.V)} = ${f(c.o.m)} g, que es la masa que marcó la balanza.` },
          ],
          respuesta: [dR(`${f(c.rh)} g/cm³`)],
        };
        if (c.tipo === 1) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: c.pideM ? ['Piden la masa ', mR, ` de ${f(c.litros)} L de ${c.l.nombre}.`] : ['Piden el volumen ', Vr, `, en mL, de ${f(c.masa)} g de ${c.l.nombre}.`] },
            { tipo: 'datos', texto: c.pideM ? [`La densidad, ${f(c.l.rho)} g/mL, va por mililitro, así que paso los litros a mL.`] : [`Tengo la densidad, ${f(c.l.rho)} g/mL, y la masa, ${f(c.masa)} g.`],
              ecuacion: c.pideM ? [vI(`${f(c.litros)} L`), ' = ', vI(`${f(c.mL)} mL`)] : undefined },
            { tipo: 'regla', texto: c.pideM ? 'De ρ = m/V despejo la masa, que es la densidad por el volumen.' : 'De ρ = m/V despejo el volumen, que es la masa entre la densidad.',
              ecuacion: c.pideM ? [mR, ' = ', rho, ' · ', Vr] : [Vr, ' = ', { frac: [mR, rho] }] },
            { tipo: 'cuentas', texto: c.pideM ? `Multiplico la densidad por los mililitros, porque cada mL de ${c.l.nombre} tiene ${f(c.l.rho)} g.` : `Divido la masa entre la densidad: así sé cuántos mL hacen falta para juntar esos gramos, si cada mL tiene ${f(c.l.rho)} g.`, ecuacion: c.pideM ? [mR, ' = ', dR(`${f(c.l.rho)} g/mL`), ' · ', vI(`${f(c.mL)} mL`), ' = ', vO(`${f(c.masa)} g`)]
              : [Vr, ' = ', { frac: [vO(`${f(c.masa)} g`), dR(`${f(c.l.rho)} g/mL`)] }, ' = ', vI(`${f(c.mL)} mL`)] },
            { tipo: 'sentido', texto: c.l.rho < 1 ? 'Comprobación: es menos denso que el agua, y por eso su masa en g es menor que su volumen en mL.' : 'Comprobación: es más denso que el agua, y por eso su masa en g es mayor que su volumen en mL.' },
          ],
          respuesta: c.pideM ? [vO(`${f(c.masa)} g`)] : [vI(`${f(c.mL)} mL`)],
        };
        if (c.tipo === 2) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: c.pideExt ? 'Piden la propiedad que se parte junto con el trozo.' : 'Piden la propiedad que no cambia al partir la muestra.' },
            { tipo: 'regla', texto: 'Las extensivas, como la masa, dependen de cuánta muestra hay, así que se parten junto con ella. Las intensivas, como la densidad o el color, dependen solo del material, y cada pedazo las conserva.' },
            { tipo: 'aplica', texto: c.pideExt ? `${c.buena[0].toUpperCase() + c.buena.slice(1)} depende de cuánto hay, así que cada pedazo tiene la mitad. Las otras opciones dependen solo del material y quedan iguales en cada pedazo.` : `${c.buena[0].toUpperCase() + c.buena.slice(1)} no depende de cuánto hay, así que es igual en cada pedazo. Las otras opciones, en cambio, se parten con el trozo.`,
              ecuacion: [dR(c.buena[0].toUpperCase() + c.buena.slice(1))] },
            { tipo: 'sentido', texto: 'Comprobación: piensa en juntar dos pedazos. Lo extensivo se suma, y lo intensivo queda igual.' },
          ],
          respuesta: [dR(c.buena[0].toUpperCase() + c.buena.slice(1))],
        };
        if (c.tipo === 3) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: 'Piden cuántas propiedades de la lista no dependen de cuánta muestra hay.' },
            { tipo: 'regla', texto: 'Pregunto por cada una: si tengo el doble de muestra, ¿también se duplica? Si se duplica, es extensiva; si queda igual, es intensiva.' },
            { tipo: 'aplica', texto: `Se duplican ${listaPalabras(c.c.extensivas)}, que son extensivas. Quedan igual ${listaPalabras(c.c.intensivas)}, que son intensivas.`, ecuacion: [dR(`${c.c.nIntensivas} intensivas`)] },
            { tipo: 'sentido', texto: 'Comprobación: que una propiedad se mida con un número no la vuelve extensiva. La temperatura se mide y es intensiva.' },
          ],
          respuesta: [dR(`${c.c.nIntensivas}`), ' intensivas'],
        };
        return {
          enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo,
          pasos: [
            { tipo: 'pide', texto: 'Piden el método que separa los componentes de esta mezcla.' },
            { tipo: 'datos', texto: c.q.dato + '.' },
            { tipo: 'regla', texto: 'Una mezcla se separa por una propiedad en que sus componentes difieren: el tamaño del sólido, la densidad, la temperatura de ebullición o el magnetismo.' },
            { tipo: 'aplica', texto: ARGUMENTO_SEP[c.q.pide], ecuacion: [dR(METODOS2[c.q.pide].nombre)] },
            { tipo: 'sentido', texto: 'Comprobación: los otros métodos dejan juntos los componentes o hacen perder uno de ellos.' },
          ],
          respuesta: [dR(METODOS2[c.q.pide].nombre)],
        };
      },
    },
    ahoraTu: {
      pieza: 'quim-cocina',
      voz: 'Pregunta primero si depende de cuánto hay.',
      generar(s) {
        const c = caso2(s, false);
        let solucion;
        if (c.tipo === 0) solucion = { texto: 'El volumen es lo que subió el agua, no la lectura final. Al dividir la masa entre ese volumen sale cuántos gramos hay en cada cm³ del objeto.', ecuacion: [rho, ' = ', { frac: [vO(`${f(c.o.m)} g`), vI(`${f(c.o.V)} cm³`)] }, ' = ', dR(`${f(c.rh)} g/cm³`)] };
        else if (c.tipo === 1) solucion = c.pideM ? { texto: 'Primero se pasan los litros a mL, porque la densidad está en gramos por mL; después se multiplica la densidad por el volumen.', ecuacion: [mR, ` = ${f(c.l.rho)} · ${f(c.mL)} = `, vO(`${f(c.masa)} g`)] }
          : { texto: `El volumen es la masa dividida entre la densidad: si cada mL tiene ${f(c.l.rho)} g, se cuenta cuántos mL juntan los gramos que hay.`, ecuacion: [Vr, ` = ${f(c.masa)} ÷ ${f(c.l.rho)} = `, vI(`${f(c.mL)} mL`)] };
        else if (c.tipo === 2) solucion = { texto: c.pideExt ? 'Lo extensivo depende de cuánto hay, así que se parte junto con el trozo; lo intensivo, como la densidad o el color, queda igual en cada pedazo.' : 'Lo intensivo depende solo del material y no de cuánto hay, así que queda igual en cada pedazo; la masa o el volumen, en cambio, se parten.', ecuacion: [dR(c.buena[0].toUpperCase() + c.buena.slice(1))] };
        else if (c.tipo === 3) solucion = { texto: `Son intensivas ${listaPalabras(c.c.intensivas)}, porque no cambian si hay más muestra. Las demás se duplican al duplicar la muestra, así que son extensivas.`, ecuacion: [dR(`${c.c.nIntensivas}`)] };
        else solucion = { texto: ARGUMENTO_SEP[c.q.pide], ecuacion: [dR(METODOS2[c.q.pide].nombre)] };
        // El vaso del tipo 4 es de quim-vasos: la pieza va en el dibujo.
        return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujo, opciones: c.opciones, solucion };
      },
    },
  };

  // ---------- Idea 3: ¿siguen siendo las mismas partículas? (cambio físico, químico o nuclear) ----------
  // Rehecha el 17 nov contra el contrato (docs/etapa2/propuesta-quimica.md, idea 3, con docs/etapa2/decisiones.md).
  // Primera pantalla: una cocina de Juliaca con seis cosas que cambian (quim-vasos: olla, porongo de chicha, ropa en el
  // cordel, clavo, hornilla y un hueso antiguo; objetos de prueba), cada una antes y después con su lupa.
  // Un dibujo de partículas, nunca de variables: átomos con la paleta de elementos (AT1). El clavo va sin el N₂ del aire
  // (N–Fe no se distinguen; Elementos.CERCANOS). Sin ecuaciones balanceadas: en «Mira» se cuentan los átomos en la lupa
  // (el balance es de quimica.reacciones-y-balance). Lo nuclear, un solo ejemplo: el carbono-14 de un hueso que pasa a
  // nitrógeno-14, sin partículas subatómicas (decisiones, 17 nov); la lupa del hueso muestra solo sus átomos de C-14 y no
  // dice cuánto tarda (eso es la idea 6, vida-media).
  // Cambia: el proceso · Permanece: antes a la izquierda, después a la derecha, con la misma lupa · Progresa: de cambiar
  // de estado a formar sustancias nuevas y, al final, a cambiar de elemento · Se reserva: las gotitas de la botella fría
  // (la predicción) y que los átomos de cada elemento se conservan (Mira) · Debe verse: si después hay las mismas
  // partículas.
  // El tipo de cambio lo decide el motor de la escena materia-energia (MotorMateria.cambio) con las mismas partículas que
  // dibuja la lupa (regla 1). En el gas de la cocina se dibuja el propano (C₃H₈) del balón; en la chicha, la glucosa
  // que fermenta (C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂).
  // Códigos: MA1 (un cambio de estado es químico; las gotitas salen del O₂ y el H₂ del aire: Salame y Casino 2021, ítem 3,
  // 32,8 % y 34,9 %), MA2 (el hierro sigue siendo hierro: el óxido sería físico), MA4/MA5 (la balanza en frasco abierto o
  // cerrado), y las hipótesis QM-ATRAVIESA, QM-FRIO-AGUA, QM-NUCLEAR, QM-CUENTA-O y QM-MASA-SE-VA.
  Object.assign(AT1, { Fe: { el: 'Fe', estilo: 'punto', r: 5 } });
  Object.assign(ESP1, {
    Fe: [['Fe', 0, 0]], Fe2O3: [['Fe', -5.4, -3.4], ['Fe', 5.4, -3.4], ['O', -7.6, 4.8], ['O', 0, 4.2], ['O', 7.6, 4.8]],
    // Toda molécula con fórmula a la vista lleva todos sus átomos (lector en frío, 17 nov: el propano salía con 2 H y
    // no con 8). El propano y el alcohol usan el hidrógeno chico (h) para caber en su celda: la prueba de la unidad
    // cuenta los átomos de cada especie contra su fórmula y mide que ninguna pise a sus vecinas.
    C3H8: [['C', -8, 1], ['C', 0, -3], ['C', 8, 1], ['h', -14, -3], ['h', -13, 6.5], ['h', -6, 7.5], ['h', -4, -8.5], ['h', 4, -8.5], ['h', 14, -3], ['h', 13, 6.5], ['h', 6, 7.5]],
    // La glucosa entera, con sus 24 átomos (auditoría, 17 nov: en la idea que cuenta átomos no va nada en corto): la
    // cadena de 6 C, cada uno con su H y su OH, uno arriba y otro abajo, el CHO a la izquierda y el CH₂OH a la derecha.
    // Va sola en el centro de la lupa (capa `centro` de quim-vasos): no cabe en una celda.
    glucosa: [['C', -24.5, 0], ['C', -15.5, 0], ['C', -6.5, 0], ['C', 2.5, 0], ['C', 11.5, 0], ['C', 20.5, 0],
      ['O', -33, -6], ['h', -29, 8],
      ['O', -15.5, -9.5], ['h', -15.5, -17], ['h', -15.5, 7.5],
      ['O', -6.5, 9.5], ['h', -6.5, 17], ['h', -6.5, -7.5],
      ['O', 2.5, -9.5], ['h', 2.5, -17], ['h', 2.5, 7.5],
      ['O', 11.5, 9.5], ['h', 11.5, 17], ['h', 11.5, -7.5],
      ['h', 20.5, -7.5], ['h', 20.5, 7.5], ['O', 29.5, -3], ['h', 35.5, 3]],
    alcohol: [['C', -8, 1], ['C', 0, -2], ['O', 8, 1], ['h', -14, -2.5], ['h', -12, 7], ['h', -5, 7.5], ['h', -3.5, -8.5], ['h', 3.5, -8.5], ['h', 13.5, 5]], H2: [['H', -3.8, 0], ['H', 3.8, 0]],
    NH3: [['N', 0, 0], ['H', -6, 4], ['H', 6, 4], ['H', 0, -6.5]], C: [['C', 0, 0]], N: [['N', 0, 0]],
  });
  Object.assign(NOM1, { Fe: 'hierro (Fe)', Fe2O3: 'óxido de hierro (Fe₂O₃)', C3H8: 'propano (C₃H₈)', glucosa: 'glucosa', alcohol: 'alcohol (C₂H₅OH)',
    H2: 'hidrógeno (H₂)', NH3: 'amoniaco (NH₃)', C: 'carbono-14', N: 'nitrógeno-14' });
  const FORM3 = { H2O: 'H2O', O2: 'O2', N2: 'N2', CO2: 'CO2', Fe: 'Fe', Fe2O3: 'Fe2O3', C3H8: 'C3H8', glucosa: 'C6H12O6', alcohol: 'C2H5OH', H2: 'H2',
    NH3: 'NH3', C: 'C', N: 'N', azucar: 'C12H22O11', NaCl: 'NaCl' };
  const SUBI = '₀₁₂₃₄₅₆₇₈₉';
  const fm = x => String(x).replace(/\d/g, c => SUBI[c]);
  const mesa3 = (recipientes, extra = {}) => ({ datos: Object.assign({ atomos: AT1, especies: ESP1, nombres: NOM1, clave: true, flechas: true, separacion: 26, recipientes }, extra), estado: {} });
  const L3 = (foco, capas) => ({ foco, capas });
  // Cada proceso: el objeto antes y después, con su lupa; `est` da el estado de cada capa para el motor.
  const PROC3 = {
    olla: { texto: 'La olla que hierve', tipoObj: 'olla',
      antes: { titulo: 'Antes: agua en la olla', fuego: true, lupa: L3(0.3, [{ particulas: [{ e: 'H2O', n: 6 }], est: 'l' }]) },
      despues: { titulo: 'Después: el vapor', fuego: true, hierve: true, vapor: 3, nivel: 0.45, lupa: L3(0.95, [{ particulas: [{ e: 'H2O', n: 3 }], est: 'g' }]) } },
    // Celdas de 28 en la chicha: el alcohol lleva sus 9 átomos y con 26 rozaba a sus vecinas (prueba de la unidad).
    // La lupa mira el azúcar de la chicha y lo que sale de él: una glucosa entera da 2 alcoholes y 2 CO₂ (6 C, 12 H y 6 O
    // a los dos lados). El agua de la chicha no se dibuja: con la glucosa entera no cabe, y no cambia.
    chicha: { texto: 'La chicha que fermenta', tipoObj: 'jarra', sep: 28,
      antes: { titulo: 'Antes: el azúcar de la chicha', lupa: L3(0.4, [{ particulas: [{ e: 'glucosa', n: 1 }], centro: true, est: 'l' }]) },
      despues: { titulo: 'Después: fermentó', espuma: true, lupa: L3(0.4, [{ particulas: [{ e: 'alcohol', n: 2 }, { e: 'CO2', n: 2 }], est: 'l' }]) } },
    ropa: { texto: 'La ropa que se seca', tipoObj: 'ropa',
      antes: { titulo: 'Antes: polo mojado', mojada: true, lupa: L3(0.55, [{ particulas: [{ e: 'H2O', n: 6 }], est: 'l' }]) },
      despues: { titulo: 'Después: seco', lupa: L3(0.95, [{ particulas: [{ e: 'H2O', n: 3 }], est: 'g' }]) } },
    clavo: { texto: 'El clavo que se oxida', tipoObj: 'clavo', sep: 24,
      antes: { titulo: 'Antes: clavo nuevo', lupa: L3(0.1, [{ alto: 0.5, particulas: [{ e: 'O2', n: 3 }], est: 'g' }, { alto: 0.5, particulas: [{ e: 'Fe', n: 4 }], orden: 'filas', est: 's' }]) },
      despues: { titulo: 'Después: oxidado', oxido: true, lupa: L3(0.1, [{ particulas: [{ e: 'Fe2O3', n: 2 }], est: 's' }]) } },
    gas: { texto: 'El gas de la hornilla', tipoObj: 'hornilla',
      antes: { titulo: 'Antes: sale el gas', lupa: L3(0.62, [{ particulas: [{ e: 'C3H8', n: 1 }, { e: 'O2', n: 5 }], est: 'g' }]) },
      despues: { titulo: 'Después: arde', llama: true, lupa: L3(0.62, [{ particulas: [{ e: 'CO2', n: 3 }, { e: 'H2O', n: 4 }], est: 'g' }]) } },
    hueso: { texto: 'Un hueso muy antiguo', tipoObj: 'hueso',
      antes: { titulo: 'Antes: carbono-14', lupa: L3(0.1, [{ particulas: [{ e: 'C', n: 7 }], orden: 'filas', est: 's' }]) },
      despues: { titulo: 'Miles de años después', lupa: L3(0.1, [{ particulas: [{ e: 'C', n: 4 }, { e: 'N', n: 3 }], orden: 'filas', est: 's' }]) } },
  };
  const motor3 = lupa => lupa.capas.flatMap(c => (c.particulas || []).filter(p => p.n > 0).map(p => ({ formula: FORM3[p.e], n: p.n, estado: c.est })));
  const cambio3 = k => Motor.cambio(motor3(PROC3[k].antes.lupa), motor3(PROC3[k].despues.lupa));
  // El tiempo que pasa: con menos de la mitad, el objeto de la derecha todavía está como antes (las mismas partículas).
  const YA = 50;
  const dib3 = (k, t = 100) => mesa3([Object.assign({ tipo: PROC3[k].tipoObj }, PROC3[k].antes),
    t >= YA ? Object.assign({ tipo: PROC3[k].tipoObj }, PROC3[k].despues) : Object.assign({ tipo: PROC3[k].tipoObj }, PROC3[k].antes, { titulo: 'Todavía no cambia' })],
  PROC3[k].sep ? { separacion: PROC3[k].sep } : {});
  const ESTADO = { s: 'sólido', l: 'líquido', g: 'gas' };
  const lectura3 = (k, t = 100) => {
    if (t < YA) return ['Todavía no pasa nada: a los dos lados hay las mismas partículas.'];
    const c = cambio3(k);
    if (c.tipo === 'nuclear') return ['Después hay átomos de nitrógeno, que es otro elemento.'];
    if (c.tipo === 'químico') return [c.nuevas.length > 1 ? `Después aparecen ${listaPalabras(c.nuevas.map(fm))}, que antes no estaban.` : `Después aparece ${fm(c.nuevas[0])}, que antes no estaba.`];
    const e0 = PROC3[k].antes.lupa.capas[0].est, e1 = PROC3[k].despues.lupa.capas[0].est;
    // En el gas, las mismas moléculas quedan más separadas: en la lupa caben menos (lector en frío: «¿se perdieron?»).
    return [e1 === 'g' ? `El ${fm(c.sustanciasAntes[0])} sigue igual: pasa a gas y sus moléculas se separan.` : `El ${fm(c.sustanciasAntes[0])} sigue igual: pasa de ${ESTADO[e0]} a ${ESTADO[e1]}.`];
  };

  // Datos (contrato, punto 13): las definiciones entre las que se elige.
  const DEF_FIS = 'Cambio físico: las mismas partículas cambian de estado, de forma o de lugar';
  const DEF_QUI = 'Cambio químico: aparecen sustancias nuevas, hechas con los mismos átomos';
  // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q39): cambia el núcleo; casi siempre, también el elemento.
  const DEF_NUC = 'Cambio nuclear: cambia el núcleo; por lo general, el átomo pasa a ser de otro elemento';
  const DEF_PF = 'Propiedad física: se mide sin transformar la sustancia en otra';
  const DEF_PQ = 'Propiedad química: solo se ve cuando la sustancia se transforma en otra';
  const NOM_T = { 'físico': 'Físico', 'químico': 'Químico', nuclear: 'Nuclear' };
  // Por qué no es el tipo elegido, según el tipo que de verdad es (clave: elegido > real).
  const ERR_T = { 'físico': 'MA2', 'químico': 'MA1', nuclear: 'QM-NUCLEAR' };
  const SI_T = {
    'físico>químico': 'Viste que algo cambió, bien. Sería físico si después siguieran las mismas partículas, en otro estado o forma; aquí aparecen sustancias que antes no estaban, armadas con los mismos átomos.',
    'físico>nuclear': 'Viste que algo cambió, bien. Sería físico si después siguieran los mismos átomos; aquí aparecen átomos de un elemento que antes no estaba.',
    'químico>físico': 'Algo cambió a la vista, cierto. Sería químico si aparecieran sustancias nuevas; aquí las partículas de después son las mismas de antes, solo en otro estado, forma o lugar.',
    'químico>nuclear': 'Algo cambió, bien visto. Sería químico si los mismos átomos formaran sustancias nuevas; aquí cambió el átomo mismo, que pasó a ser de otro elemento, y una reacción química no hace eso.',
    'nuclear>físico': 'Algo cambió, bien visto. Sería nuclear si cambiara el núcleo de un átomo, por ejemplo, si pasara a ser de otro elemento; aquí los átomos, y hasta las partículas, son los mismos de antes.',
    'nuclear>químico': 'Algo cambió, bien visto. Sería nuclear si cambiara el núcleo de un átomo, por ejemplo, si pasara a ser de otro elemento; aquí los elementos son los mismos antes y después, solo que unidos de otra forma.',
  };
  const opcionesTipo = real => Object.keys(NOM_T).map(k => (k === real ? { id: 'c', texto: NOM_T[k], correcta: true }
    : { id: k === 'físico' ? 'fisico' : k === 'químico' ? 'quimico' : k, texto: NOM_T[k], error: ERR_T[k], siFuera: SI_T[`${k}>${real}`] }));
  // Tipo 0: un fenómeno contado con palabras, con sus partículas para el motor.
  const FEN3 = [
    { texto: 'En una helada de Puno, se forma escarcha sobre el pasto', corto: 'Se forma escarcha en el pasto', a: [['H2O', 2, 'g']], d: [['H2O', 2, 's']], porque: 'El vapor de agua del aire pasa directo a sólido sobre el pasto frío, pero sus moléculas siguen siendo H₂O. Cambió el estado, no la sustancia.' },
    { texto: 'Un clavo de hierro se oxida en el patio', corto: 'Un clavo se oxida', fen: 'oxidar-hierro', porque: 'El hierro y el oxígeno del aire se unen y forman óxido de hierro, una sustancia que antes no estaba: la parte rojiza ya no se comporta como hierro.' },
    { texto: 'La leña arde en el fogón', corto: 'La leña arde', a: [['C6H10O5', 1, 's'], ['O2', 6, 'g']], d: [['CO2', 6, 'g'], ['H2O', 5, 'g']], porque: 'La madera y el oxígeno forman dióxido de carbono y agua, que son sustancias nuevas. Los átomos son los mismos, pero unidos de otra forma.' },
    { texto: 'El azúcar se disuelve en el té', corto: 'El azúcar se disuelve en el té', fen: 'disolver-azucar', porque: 'Las moléculas de azúcar siguen enteras: solo se reparten entre las del agua, y por eso el té queda dulce. Si se evapora el agua, el azúcar vuelve a aparecer.' },
    { texto: 'El alcohol de un algodón se evapora', corto: 'El alcohol se evapora', a: [['C2H5OH', 2, 'l']], d: [['C2H5OH', 2, 'g']], porque: 'Las moléculas de alcohol pasan de líquido a gas sin romperse y se van al aire. Cambió el estado, no la sustancia.' },
    // (17 nov, auditoría B10) Sin «pasa a»: el enunciado no repite el dato del cambio nuclear.
    { texto: 'Un hueso antiguo pierde carbono-14 y gana nitrógeno-14', corto: 'El hueso pierde carbono-14 y gana nitrógeno-14', a: [['C', 3]], d: [['C', 2], ['N', 1]], porque: 'Un átomo de carbono pasa a ser de nitrógeno, así que cambia el elemento mismo. Ninguna reacción química convierte un elemento en otro: eso pasa en el núcleo del átomo.' },
    { texto: 'El vinagre con bicarbonato hace burbujas', corto: 'El vinagre con bicarbonato burbujea', a: [['CH3COOH', 1, 'l'], ['NaHCO3', 1, 's']], d: [['CH3COONa', 1, 'disuelto'], ['H2O', 1, 'l'], ['CO2', 1, 'g']], porque: 'Se forma CO₂, un gas que antes no estaba, junto con otras sustancias nuevas. Las burbujas son ese gas nuevo que se escapa del líquido.' },
    { texto: 'Un vidrio se rompe en pedazos', corto: 'Un vidrio se rompe', a: [['SiO2', 4, 's']], d: [['SiO2', 4, 's']], porque: 'Los pedazos son del mismo vidrio: cambia la forma, no las partículas. Cada pedazo tiene las mismas propiedades que el vidrio entero.' },
    { texto: 'El espejo del baño se empaña con la ducha', corto: 'El espejo se empaña', fen: 'condensar-vapor', porque: 'El vapor de la ducha se enfría al tocar el espejo y pasa a líquido, pero sigue siendo H₂O. Cambió el estado, no la sustancia.' },
    // (17 nov) Antes iba «el gas natural arde», que repetía el caso de Mira con otro nombre (lector en frío).
    { texto: 'La leche se agria en la mesa', corto: 'La leche se agria', a: [['C12H22O11', 1, 'disuelto'], ['H2O', 1, 'l']], d: [['C3H6O3', 4, 'disuelto']], porque: 'El azúcar de la leche pasa a ácido láctico, una sustancia que antes no estaba. Por eso la leche cambia de sabor y se vuelve ácida.' },
  ];
  const lista3 = xs => xs.map(([formula, n, estado]) => ({ formula, n, estado }));
  const tipoFen = x => (x.fen ? Motor.fenomeno(x.fen) : Motor.cambio(lista3(x.a), lista3(x.d))).tipo;
  // Tipo 1: dos lupas dibujadas, antes y después, en un frasco cerrado.
  const LUPAS3 = [
    { antes: [{ particulas: [{ e: 'H2', n: 4 }, { e: 'O2', n: 2 }] }], despues: [{ particulas: [{ e: 'H2O', n: 4 }] }], est: ['g', 'g'] },
    { antes: [{ particulas: [{ e: 'H2O', n: 6 }], orden: 'filas' }], despues: [{ particulas: [{ e: 'H2O', n: 6 }] }], est: ['s', 'l'] },
    { antes: [{ particulas: [{ e: 'N2', n: 1 }, { e: 'H2', n: 3 }] }], despues: [{ particulas: [{ e: 'NH3', n: 2 }] }], est: ['g', 'g'] },
    { antes: [{ particulas: [{ e: 'C', n: 6 }], orden: 'filas' }], despues: [{ particulas: [{ e: 'C', n: 4 }, { e: 'N', n: 2 }], orden: 'filas' }], est: ['s', 's'] },
    { antes: [{ particulas: [{ e: 'H2O', n: 5 }] }], despues: [{ particulas: [{ e: 'H2O', n: 3 }] }], est: ['l', 'g'] },
    { antes: [{ particulas: [{ e: 'C3H8', n: 1 }, { e: 'O2', n: 5 }] }], despues: [{ particulas: [{ e: 'CO2', n: 3 }, { e: 'H2O', n: 4 }] }], est: ['g', 'g'] },
  ];
  const lupaMotor = (capas, est) => capas.flatMap(c => c.particulas.map(p => ({ formula: FORM3[p.e], n: p.n, estado: est })));
  const tipoLupa = x => Motor.cambio(lupaMotor(x.antes, x.est[0]), lupaMotor(x.despues, x.est[1])).tipo;
  const dibLupas = (x, despuesVacia) => mesa3([{ tipo: 'frasco', titulo: 'Antes', lupa: L3(0.45, x.antes) },
    { tipo: 'frasco', titulo: 'Después', lupa: despuesVacia ? { vacia: true, foco: 0.45 } : L3(0.45, x.despues) }]);
  // Tipo 2: ¿propiedad física o química? La clase la da MotorMateria.propiedad.
  const PROP3 = [
    { texto: 'El cobre conduce la electricidad', p: 'conductividad eléctrica' }, { texto: 'El gas de la cocina arde', p: 'combustibilidad' },
    { texto: 'El hierro se oxida con el aire húmedo', p: 'oxidabilidad' }, { texto: 'El alcohol hierve a unos 78 °C', p: 'temperatura de ebullición' },
    { texto: 'El zinc reacciona con los ácidos', p: 'reactividad con ácidos' }, { texto: 'El oro brilla', p: 'brillo' },
    { texto: 'El papel se enciende con facilidad', p: 'inflamabilidad' }, { texto: 'El aceite tiene unos 0,92 g/mL', p: 'densidad' },
  ];
  // Tipo 3: contar moléculas después contando átomos (sin balancear: la lupa de antes y la cuenta de un elemento).
  const CONTAR3 = [
    { antes: [['C3H8', 1], ['O2', 5]], fijo: ['CO2', 3], pide: 'H2O', el: 'H' },
    { antes: [['H2', 4], ['O2', 2]], fijo: null, pide: 'H2O', el: 'H' },
    { antes: [['Fe', 4], ['O2', 3]], fijo: null, pide: 'Fe2O3', el: 'Fe' },
    { antes: [['N2', 1], ['H2', 3]], fijo: null, pide: 'NH3', el: 'N' },
    { antes: [['C3H8', 1], ['O2', 5]], fijo: ['H2O', 4], pide: 'CO2', el: 'C' },
  ];
  const ATOMOS_EN = { H2O: { H: 2, O: 1 }, CO2: { C: 1, O: 2 }, Fe2O3: { Fe: 2, O: 3 }, NH3: { N: 1, H: 3 }, C3H8: { C: 3, H: 8 }, O2: { O: 2 }, H2: { H: 2 }, N2: { N: 2 }, Fe: { Fe: 1 } };
  function cuenta3(x) {
    const at = Motor.cuentaAtomos(x.antes.map(([e, n]) => ({ formula: FORM3[e], n })));
    const k = ATOMOS_EN[x.pide][x.el], fijos = x.fijo ? (ATOMOS_EN[x.fijo[0]][x.el] || 0) * x.fijo[1] : 0;
    return { at, n: (at[x.el] - fijos) / k };
  }
  // Tipo 4: cuántos de una lista son químicos (como San Marcos), o la balanza con un frasco abierto o cerrado.
  const NUM = ['I', 'II', 'III', 'IV'];

  function caso3(s, otro) {
    const tipo = s % 5, r = azar(s + (otro ? 900 : 0));
    if (tipo === 0) {
      const x = FEN3[idx(s, FEN3.length, otro)], real = tipoFen(x);
      return { tipo, x, real, datos: [DEF_FIS, DEF_QUI, DEF_NUC], pregunta: `${x.texto}. ¿Qué tipo de cambio es?`, opciones: opcionesTipo(real), porque: x.porque };
    }
    if (tipo === 1) {
      const x = LUPAS3[idx(s, LUPAS3.length, otro)], real = tipoLupa(x);
      return { tipo, x, real, dibujo: dibLupas(x), datos: [DEF_LUPA, DEF_FIS, DEF_QUI, DEF_NUC],
        pregunta: 'La figura muestra la lupa de una muestra, antes y después de un cambio. ¿Qué tipo de cambio es?', opciones: opcionesTipo(real) };
    }
    if (tipo === 2) {
      const x = PROP3[idx(s, PROP3.length, otro)], clase = Motor.propiedad(x.p).clase;
      return { tipo, x, clase, datos: [DEF_PF, DEF_PQ], pregunta: `«${x.texto}». ¿Es una propiedad física o química?`,
        opciones: [
          clase === 'física' ? { id: 'c', texto: 'Propiedad física', correcta: true } : { id: 'fis', texto: 'Propiedad física', error: 'MA2', siFuera: 'Se observa, bien. Sería física si al observarla la sustancia siguiera siendo la misma; aquí, para ver ese rasgo, la sustancia tiene que transformarse en otra.' },
          clase === 'química' ? { id: 'c', texto: 'Propiedad química', correcta: true } : { id: 'qui', texto: 'Propiedad química', error: 'MA1', siFuera: 'Es un rasgo de la sustancia, bien. Sería química si solo se viera al transformarla; aquí se mide u observa y la sustancia sigue siendo la misma.' },
        ] };
    }
    if (tipo === 3) {
      const x = CONTAR3[idx(s, CONTAR3.length, otro)], c = cuenta3(x);
      const antes = listaPalabras(x.antes.map(([e, n]) => `${n} ${fm(FORM3[e])}`));
      const otroEl = Object.keys(ATOMOS_EN[x.pide]).find(e => e !== x.el), malo = c.at[otroEl] / ATOMOS_EN[x.pide][otroEl];
      const ds = [
        { id: 'otro', valor: Number.isInteger(malo) ? malo : c.n * 2, error: 'QM-CUENTA-O', siFuera: `Contaste átomos, bien. Pero ${fm(otroEl)} también está en otras moléculas, así que no todo termina en ${fm(FORM3[x.pide])}. Cuenta un elemento que, después, solo esté en ${fm(FORM3[x.pide])}.` },
        { id: 'igual', valor: x.antes.reduce((a, [, n]) => a + n, 0), error: 'QM-MOLECULAS-IGUALES', siFuera: 'Lo que se conserva son los átomos de cada elemento, no el número de moléculas: al unirse de otra forma, los átomos pueden armar más moléculas o menos que antes.' },
        { id: 'mas', valor: c.n + 1, error: 'QM-CUENTA-O', siFuera: 'Contaste los átomos, bien. Pero te pasaste por una molécula: revisa cuántos átomos lleva cada molécula que se forma.' },
      ];
      return { tipo, x, c, dibujo: dibLupas({ antes: [{ particulas: x.antes.map(([e, n]) => ({ e, n })) }] }, true),
        datos: ['En un cambio químico, los átomos de cada elemento son los mismos antes y después', `${fm(FORM3[x.pide])}: ${listaPalabras(Object.entries(ATOMOS_EN[x.pide]).map(([e, k]) => `${k} de ${e}`))}`],
        pregunta: `En un frasco cerrado, antes hay ${antes}. Después de reaccionar hay ${x.fijo ? `${x.fijo[1]} ${fm(FORM3[x.fijo[0]])} y ` : 'solo '}moléculas de ${fm(FORM3[x.pide])}. ¿Cuántas de ${fm(FORM3[x.pide])}?`,
        opciones: opciones(c.n, ds, v => String(v)) };
    }
    if ((Math.floor(s / 5) + (otro ? 1 : 0)) % 2 === 0) {
      const xs = [];
      while (xs.length < 4) { const x = r.de(FEN3); if (!xs.includes(x)) xs.push(x); }
      const n = xs.filter(x => tipoFen(x) === 'químico').length, estado = xs.filter(x => tipoFen(x) === 'físico' && /escarcha|empaña|evapora/.test(x.texto)).length;
      return { tipo, xs, n, datos: [DEF_FIS, DEF_QUI, DEF_NUC],
        pregunta: `¿Cuántos de estos son cambios químicos? ${xs.map((x, i) => `${NUM[i]}. ${x.corto}.`).join(' ')}`,
        opciones: opciones(n, [
          { id: 'estado', valor: n + estado, error: 'MA1', siFuera: 'Contaste los químicos, bien, pero también un cambio de estado. Cuando algo se evapora, se congela o se condensa, sus moléculas siguen siendo las mismas: es un cambio físico.' },
          { id: 'menos', valor: n - 1, error: 'MA2', siFuera: 'Casi, pero te faltó uno. Revisa cada cambio y pregúntate si después hay una sustancia que antes no estaba, como un gas nuevo o un óxido.' },
          { id: 'mas', valor: n + 1, error: 'MA1', siFuera: 'Casi, pero contaste uno de más: un cambio que deja las mismas partículas, aunque cambie de aspecto, como romperse, disolverse o cambiar de estado.' },
          { id: 'todos', valor: 4, error: 'MA1', siFuera: 'En todos cambia algo, cierto, pero solo en algunos aparecen sustancias nuevas. Romperse, disolverse o cambiar de estado cambia el aspecto y deja las mismas partículas.' },
        ].filter(d => d.valor >= 0 && d.valor <= 4), v => String(v)) };
    }
    const cerrado = r() < 0.5, lana = r.de([2.8, 5.6, 11.2]), frasco = r.de([150, 200, 250]), q = Motor.quemarMetal({ metal: 'Fe', oxido: 'Fe2O3', masa: lana, recipiente: frasco - lana, cerrado });
    // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q49): oxidación completa a Fe₂O₃, con oxígeno de sobra.
    return { tipo, cerrado, lana, frasco, q, datos: ['Toda la lana arde, con oxígeno de sobra, y queda como Fe₂O₃ dentro del frasco', 'Cada 56 g de hierro toman 24 g de oxígeno'],
      pregunta: `Sobre una balanza, un frasco ${cerrado ? 'cerrado' : 'abierto'} con ${f(lana)} g de lana de acero (hierro) marca ${f(frasco)} g. La lana arde${cerrado ? ' con el oxígeno de adentro' : ' con el oxígeno del aire'}. ¿Qué marca al final?`,
      opciones: opciones(q.despues, [
        { id: 'baja', valor: frasco - lana / 2, error: 'QM-MASA-SE-VA', siFuera: 'Cambió la sustancia, bien, pero arder no destruye átomos. El hierro no desaparece: se une al oxígeno, y la masa de los dos sigue sobre la balanza.' },
        cerrado ? { id: 'sube', valor: frasco + q.oxigeno, error: 'MA5', siFuera: 'El hierro sí toma oxígeno, pero ese oxígeno ya estaba dentro del frasco cerrado y la balanza ya lo pesaba. Solo pasó del aire de adentro al óxido.' }
          : { id: 'igual', valor: frasco, error: 'MA4', siFuera: 'Los átomos se conservan, bien, pero el frasco está abierto. Entra oxígeno del aire, se une al hierro y se queda en el frasco, así que la balanza marca más.' },
        { id: 'oxido', valor: q.masaOxido, error: 'QM-SOLO-SOLIDO', siFuera: 'Esa es la masa del óxido, bien calculada, pero la balanza pesa todo lo que tiene encima: también el frasco y lo demás que hay en él.' },
      ], v => `${f(v)} g`) };
  }

  // Ejemplos resueltos de la idea 3 (pestaña «Ejemplos»): 5 por nivel. N1, un paso (un fenómeno, una propiedad, una
  // lupa); N2, dos pasos (sustancia nueva y por qué; contar átomos; estado de partida y de llegada); N3, de examen (la
  // lista de San Marcos, la balanza abierta y cerrada, contar moléculas sin balancear, el error de las burbujas). Las
  // figuras muestran el antes y el después, nunca el tipo de cambio.
  // Cuentas revisadas aparte (17 nov, script fuera del repo, cuentas-materia.py, que no usa este archivo ni el motor): H₂ + O₂: H
  // 8 = 4·2, O 4 = 4·1; clavo 4 Fe + 3 O₂ → 2 Fe₂O₃: Fe 4 = 4, O 6 = 6; propano: H 8 → 8/2 = 4 H₂O; C 3 → 3 CO₂; lista
  // de San Marcos: 2 químicos; lana de 5,6 g: 5,6·24/56 = 2,4 g, 200 + 2,4 = 202,4 g; cerrado: 200 g.
  const fig3 = (recipientes, extra) => Object.assign({ pieza: 'quim-vasos' }, mesa3(recipientes, extra));
  const EJEMPLOS_CAMBIOS = [
    { nivel: 1, titulo: 'Un cubo de hielo',
      enunciado: 'Un cubo de hielo se derrite sobre la mesa. ¿Qué tipo de cambio es?',
      datos: [DEF_FIS, DEF_QUI],
      solucion: [{ texto: ['Antes y después hay moléculas de H₂O: solo pasan de sólido a líquido. Es un ', dR('cambio físico'), '.'] }],
      respuesta: [dR('Físico')] },
    { nivel: 1, titulo: 'Una hoja que arde',
      enunciado: 'Una hoja de papel arde y quedan cenizas y humo. ¿Qué tipo de cambio es?',
      datos: [DEF_FIS, DEF_QUI],
      solucion: [{ texto: ['El papel y el oxígeno forman dióxido de carbono, agua y cenizas: sustancias que antes no estaban. Es un ', dR('cambio químico'), '.'] }],
      respuesta: [dR('Químico')] },
    // El enunciado no dice qué pasó con los átomos (lector en frío, 17 nov: con «pasaron a nitrógeno» los datos
    // regalaban la respuesta): eso se lee en la lupa, y los datos traen las tres definiciones entre las que se elige.
    { nivel: 1, titulo: 'El hueso del museo',
      enunciado: 'Un museo guarda un hueso muy antiguo. La figura muestra la lupa de sus átomos de carbono-14 al principio y miles de años después. ¿Qué tipo de cambio es?',
      datos: [DEF_FIS, DEF_QUI, DEF_NUC],
      figura: fig3([Object.assign({ tipo: 'hueso' }, PROC3.hueso.antes), Object.assign({ tipo: 'hueso' }, PROC3.hueso.despues)]),
      solucion: [{ texto: ['En la lupa de después hay átomos de N que antes no estaban: un átomo de carbono pasó a ser de nitrógeno. Como cambió el elemento, es un ', dR('cambio nuclear'), '.'] }],
      respuesta: [dR('Nuclear')] },
    { nivel: 1, titulo: 'El gas que arde',
      enunciado: '«El gas del balón arde con facilidad». ¿Es una propiedad física o química del gas?',
      datos: [DEF_PF, DEF_PQ],
      solucion: [{ texto: ['Para ver que arde hay que quemarlo, y al quemarse se vuelve otras sustancias. Es una ', dR('propiedad química'), '.'] }],
      respuesta: [dR('Química')] },
    { nivel: 1, titulo: 'Sal en el agua',
      enunciado: 'Se echa sal a un vaso de agua y se disuelve. La figura muestra la lupa antes y después. ¿Qué tipo de cambio es?',
      datos: [DEF_LUPA, DEF_FIS, DEF_QUI],
      figura: fig3([{ tipo: 'vaso', titulo: 'Antes', fondo: { tipo: 'sal' }, lupa: L3(0.1, [{ alto: 0.55, particulas: [{ e: 'H2O', n: 4 }] }, { alto: 0.45, particulas: [{ e: 'NaCl', n: 2 }], orden: 'filas' }]) },
        { tipo: 'vaso', titulo: 'Después', lupa: L3(0.4, [{ particulas: [{ e: 'H2O', n: 3 }, ...disuelto('NaCl', 2)] }]) }]),
      solucion: [{ texto: ['Los iones Na⁺ y Cl⁻ de la sal solo se separaron y se repartieron entre el agua: ninguna sustancia nueva. Es un ', dR('cambio físico'), '.'] }],
      respuesta: [dR('Físico')] },
    { nivel: 2, titulo: 'Hidrógeno y oxígeno',
      enunciado: 'En un frasco cerrado, el hidrógeno reacciona con el oxígeno. Con la lupa de la figura, ¿qué tipo de cambio es y se conservan los átomos de H?',
      datos: [DEF_LUPA, DEF_QUI],
      figura: fig3([{ tipo: 'frasco', titulo: 'Antes', lupa: L3(0.45, LUPAS3[0].antes) }, { tipo: 'frasco', titulo: 'Después', lupa: L3(0.45, LUPAS3[0].despues) }]),
      solucion: [
        { texto: ['Antes hay H₂ y O₂, y después, H₂O, una sustancia nueva: es un ', dR('cambio químico'), '.'] },
        { texto: ['Átomos de H: antes, 4 moléculas de H₂ con 2 cada una; después, 4 de H₂O con 2 cada una.'], ecuacion: ['H: 4 · 2 = 8;  después: 4 · 2 = ', dR('8')] },
      ],
      respuesta: [dR('Químico'), '; los 8 átomos de H se conservan'] },
    { nivel: 2, titulo: 'Escarcha en la helada',
      enunciado: 'En una helada de Puno se forma escarcha sobre el pasto: el vapor de agua del aire pasa a sólido. ¿Qué tipo de cambio es y de qué estado a qué estado?',
      datos: [DEF_FIS, DEF_QUI],
      solucion: [
        { texto: ['El vapor es H₂O y la escarcha también: no aparece ninguna sustancia nueva. Es un cambio físico.'] },
        { texto: ['Pasa de gas a sólido sin pasar antes por líquido.'] },
      ],
      respuesta: [dR('Físico'), ', de gas a sólido'] },
    { nivel: 2, titulo: 'El óxido del clavo',
      enunciado: 'Un clavo se oxida: antes, 4 átomos de Fe y 3 moléculas de O₂; después, 2 de Fe₂O₃. ¿Se conservan los átomos de oxígeno?',
      datos: ['En una fórmula, el subíndice dice cuántos átomos de ese elemento hay', DEF_QUI, 'En la lupa, la línea punteada separa dos fases: el aire y el hierro'],
      figura: fig3([Object.assign({ tipo: 'clavo' }, PROC3.clavo.antes), Object.assign({ tipo: 'clavo' }, PROC3.clavo.despues)], { separacion: 24 }),
      solucion: [
        { texto: ['Antes hay 3 moléculas de O₂, con 2 átomos de oxígeno cada una.'], ecuacion: ['O: 3 · 2 = 6'] },
        { texto: ['Después hay 2 de Fe₂O₃, con 3 átomos de O cada una: el oxígeno se conserva.'], ecuacion: ['O: 2 · 3 = ', dR('6')] },
      ],
      respuesta: [dR('Sí'), ': 6 antes y 6 después'] },
    { nivel: 2, titulo: 'Un huevo frito',
      enunciado: 'Al freír un huevo, la clara pasa de transparente a blanca, y al enfriarse no vuelve a ser transparente. ¿Qué tipo de cambio es?',
      datos: [DEF_FIS, DEF_QUI],
      solucion: [
        { texto: ['Cambió el color, pero el color solo no decide. Hay que ver si aparece una sustancia nueva.'] },
        { texto: ['Con el calor, las proteínas de la clara se deshacen y se unen entre ellas de otra forma, y forman algo distinto: por eso no vuelve a ser como antes. Es un ', dR('cambio químico'), '.'] },
      ],
      respuesta: [dR('Químico')] },
    { nivel: 2, titulo: 'Dos rasgos del cobre',
      enunciado: 'El cobre es rojizo y, con los años, al aire húmedo se cubre de una capa verde. ¿Cuál de esos rasgos es una propiedad física y cuál química?',
      datos: [DEF_PF, DEF_PQ],
      solucion: [
        { texto: ['El color rojizo se ve sin transformar el cobre, así que es una propiedad física.'] },
        { texto: ['La capa verde es una sustancia nueva que forma el cobre con el aire: poder hacerla es una propiedad química.'] },
      ],
      respuesta: [dR('Color: física'), '; ', dR('capa verde: química')] },
    { nivel: 3, titulo: 'Cuatro fenómenos',
      enunciado: '¿Cuántos son cambios químicos? I. El espejo se empaña. II. La leña arde. III. El azúcar se disuelve en el té. IV. El vinagre con bicarbonato hace burbujas.',
      datos: [DEF_FIS, DEF_QUI],
      solucion: [
        { texto: ['I y III son físicos, porque quedan las mismas partículas: el vapor de agua pasa a líquido y el azúcar se reparte en el té.'] },
        { texto: ['II y IV son químicos, porque aparecen sustancias nuevas: CO₂ y agua cuando arde la leña, y CO₂ en las burbujas.'] },
        { texto: ['Error típico: contar el espejo como químico porque «aparece agua». Esa agua ya estaba en el aire, como vapor.'] },
      ],
      respuesta: [dR('2'), ': II y IV'] },
    // (17 nov, auditoría M7) Abierta y cerrada van juntas: así el ejemplo pide comparar, que es lo de examen. Cuentas:
    // 5,6 · 24 / 56 = 2,4 g de O; abierto 200 + 2,4 = 202,4 g; cerrado 200 g; diferencia 2,4 g.
    { nivel: 3, titulo: 'Dos frascos con lana',
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q49): oxidación completa a Fe₂O₃, oxígeno de sobra y el óxido queda en el frasco.
      enunciado: 'Dos frascos iguales con 5,6 g de lana de acero marcan 200 g; uno está abierto y el otro, cerrado con oxígeno de sobra. Toda la lana arde y queda como Fe₂O₃. ¿Cuál marca más al final, y por cuánto?',
      datos: ['Toda la lana arde, con oxígeno de sobra, y queda como Fe₂O₃ dentro del frasco', 'Cada 56 g de hierro toman 24 g de oxígeno'],
      solucion: [
        { texto: ['En los dos arde la misma lana, así que toma la misma masa de oxígeno: 24 g por cada 56 g de hierro.'], ecuacion: [{ frac: ['5,6 · 24', '56'] }, ' = ', vO('2,4 g'), ' de oxígeno'] },
        { texto: ['En el abierto, ese oxígeno entra del aire y se suma; en el cerrado, ya estaba adentro y ya se pesaba.'], ecuacion: ['abierto: 200 + 2,4 = 202,4 g;  cerrado: 200 g'] },
        { texto: ['Error típico: decir que baja porque «se quema». Arder no destruye átomos.'] },
      ],
      respuesta: ['El abierto, por ', vO('2,4 g')] },
    { nivel: 3, titulo: 'Contar sin balancear',
      enunciado: 'En la lupa, antes hay 1 C₃H₈ y 5 O₂. Después hay moléculas de CO₂ y de H₂O, y nada más. ¿Cuántas de cada una?',
      datos: ['En un cambio químico, los átomos de cada elemento son los mismos antes y después', 'En una fórmula, el subíndice dice cuántos átomos hay; sin subíndice, hay 1: CO₂ tiene 1 C y 2 O', DEF_LUPA],
      figura: fig3([{ tipo: 'frasco', titulo: 'Antes', lupa: L3(0.45, [{ particulas: [{ e: 'C3H8', n: 1 }, { e: 'O2', n: 5 }] }]) }, { tipo: 'frasco', titulo: 'Después', lupa: { vacia: true, foco: 0.45 } }]),
      solucion: [
        { texto: ['El carbono solo va en el CO₂: 3 átomos de C dan 3 CO₂.'], ecuacion: ['C: 3 → ', dR('3 CO₂')] },
        { texto: ['El hidrógeno solo va en el H₂O, y cada molécula se lleva 2 de los 8 átomos de H.'], ecuacion: ['H: 8 ÷ 2 → ', dR('4 H₂O')] },
        { texto: ['Comprobación con el oxígeno: antes 5 · 2 = 10; después 3 · 2 + 4 · 1 = 10.'] },
      ],
      respuesta: [dR('3 CO₂'), ' y ', dR('4 H₂O')] },
    // (17 nov, auditoría M6 y M7) Antes, «Las burbujas del hervor»: un paso, y la lupa de después ya mostraba el H₂O. Ahora
    // se elige entre dos lupas de después cuál es el hervor y cuál la electrólisis, sin la respuesta en la figura. Átomos:
    // 4 H₂O → 4 H₂ + 2 O₂ (8 H y 4 O a los dos lados).
    { nivel: 3, titulo: 'Hervir o pasar corriente',
      enunciado: 'En un frasco cerrado, el agua hierve; a otro se le pasa corriente eléctrica: es la electrólisis. En los dos se junta un gas arriba, que muestran las lupas. ¿Cuál es el del hervor y qué cambio es cada uno?',
      datos: [DEF_LUPA, DEF_FIS, DEF_QUI, 'Agua: moléculas H₂O, de 1 oxígeno y 2 hidrógenos'],
      figura: fig3([{ tipo: 'frasco', titulo: 'Gas 1', lupa: L3(0.45, [{ particulas: [{ e: 'H2', n: 4 }, { e: 'O2', n: 2 }] }]) },
        { tipo: 'frasco', titulo: 'Gas 2', lupa: L3(0.45, [{ particulas: [{ e: 'H2O', n: 4 }] }]) }], { flechas: false }),
      solucion: [
        { texto: ['En el gas 1 hay H₂ y O₂, sustancias nuevas: es un cambio químico. Hervir no forma sustancias nuevas, así que ese gas es de la electrólisis.'] },
        { texto: ['En el gas 2 hay H₂O entera: es el vapor del hervor, un ', dR('cambio físico'), '.'] },
        { texto: ['Error típico: creer que al hervir el agua se separa en hidrógeno y oxígeno.'] },
      ],
      respuesta: [dR('El hervor es el 2'), ' (físico); la electrólisis, química'] },
    // La glucosa entera (24 átomos) de la chicha. Cuentas: C 6 − 2 · 2 = 2 CO₂; O 6 = 2 · 1 + 2 · 2; H 12 = 2 · 6.
    { nivel: 3, titulo: 'La chicha que fermenta',
      enunciado: 'En la chicha, una molécula de glucosa, C₆H₁₂O₆, fermenta y da 2 moléculas de alcohol y moléculas de CO₂, y nada más. ¿Cuántas de CO₂?',
      datos: ['En un cambio químico, los átomos de cada elemento son los mismos antes y después', 'Alcohol: C₂H₅OH, con 2 C, 6 H y 1 O', 'En una fórmula, el subíndice dice cuántos átomos hay; sin subíndice, hay 1'],
      figura: fig3([Object.assign({ tipo: 'jarra' }, PROC3.chicha.antes, { titulo: 'Antes' }), { tipo: 'jarra', titulo: 'Después', espuma: true, lupa: { vacia: true, foco: 0.4 } }], { separacion: 28 }),
      solucion: [
        { texto: ['El carbono va en el alcohol y en el CO₂. Antes hay 6 C, y los 2 alcoholes se llevan 2 · 2 = 4.'], ecuacion: ['C para el CO₂: 6 − 4 = 2 → ', dR('2 CO₂')] },
        { texto: ['Comprobación con el oxígeno: antes 6; después 2 · 1 + 2 · 2 = 6. Y el hidrógeno: 12 = 2 · 6.'] },
        { texto: ['Error típico: contar los 6 C como si todos fueran al CO₂ y decir 6.'] },
      ],
      respuesta: [dR('2 CO₂')] },
  ];

  // «En el mundo» de la idea 3 (29 nov; docs/teoria.md, 4k): el curado del concreto. ACI, citado en Dialnet y en la
  // guía de curado de Sika: curar es mantener húmedo el concreto varios días para que el cemento reaccione con el agua
  // (hidratación); si se seca muy rápido se raja y no alcanza su resistencia; al menos 7 días. Lo explica la regla: el
  // cemento no se «seca», forma sustancias nuevas con el agua (cambio químico); el adobe de la pregunta sí se seca: su
  // agua sale como H₂O (cambio físico). Sin otro cambio nuclear que el carbono-14 (prueba de la unidad: la idea 3 no
  // nombra uranio ni partículas subatómicas). No toca la Predice de la botella que suda ni la misión.
  const MUNDO_CAMBIOS = {
    hecho: 'El concreto fresco se riega para que endurezca',
    parrafos: [
      'Después de vaciar el techo de una casa, los albañiles lo mojan con agua o lo cubren con plástico durante varios días, según el cemento, el clima y lo que pida la obra. Si el sol y el viento lo secan antes, el concreto se raja y queda más débil de lo que debía.',
      'El cemento no endurece porque se seque, sino porque reacciona con el agua: sus partículas y las del agua forman sustancias nuevas que pegan la arena y las piedras. Es un cambio químico, y el agua que se evapora antes de tiempo ya no puede tomar parte en él.',
    ],
    pregunta: {
      texto: 'Un adobe de barro también se endurece al sol mientras pierde su agua. ¿Es el mismo tipo de cambio que el del cemento?',
      opciones: [
        { id: 'c', texto: 'No: el adobe se seca y su agua sale como H₂O', correcta: true },
        { id: 'igual', texto: 'Sí: los dos se endurecen, así que es el mismo cambio', error: 'QM-ASPECTO-CAMBIO',
          siFuera: 'Los dos se endurecen, bien visto. Pero el tipo de cambio lo deciden las partículas y no el aspecto: el cemento forma sustancias nuevas con el agua, y el barro solo pierde agua que sigue siendo H₂O.' },
        { id: 'quimico', texto: 'Sí, los dos son químicos, porque el agua desaparece', error: 'QM-DESAPARECE-QUIMICO',
          siFuera: 'El agua deja de verse en el adobe, cierto. Pero no desaparece: se va al aire como vapor, con las mismas moléculas H₂O. Que algo se vaya de la vista no lo vuelve un cambio químico.' },
      ],
      porque: 'Al secarse el adobe, sus moléculas de agua siguen siendo H₂O, solo que en el aire: es un cambio físico. En el cemento, el agua se une a otras partículas y forma sustancias nuevas: es químico.',
    },
    // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): siete días no es un plazo universal.
    fuente: 'Curado del concreto: Heidelberg Materials, «Curing concrete»; guía técnica «Curado del concreto» de Sika.',
  };
  const cambios = {
    id: 'fisico-quimico-nuclear',
    titulo: '¿Siguen siendo las mismas partículas?',
    pregunta: '¿Cómo sabes si un cambio es físico, químico o nuclear?',
    temas: ['Estados de agregación', 'Propiedades físicas y químicas', 'Fenómenos físicos, químicos y nucleares'],
    pieza: 'quim-vasos',
    actividad: 'Mirar con la lupa seis cosas de la cocina, antes y después de cambiar.',
    aprendizaje: 'El tipo de cambio lo deciden las partículas de después: las mismas, físico; sustancias nuevas con los mismos átomos, químico; otro elemento, nuclear.',
    ejemplos: EJEMPLOS_CAMBIOS,
    // Lee: por fuera no basta, los estados de agregación, la propiedad química y qué mirar. No dice qué tipo es cada
    // cambio ni que los átomos se conservan (eso se ve en Mira), ni nombra la botella fría (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Por fuera no basta', texto: 'En una cocina todo cambia: el agua hierve, la ropa se seca, el clavo se oxida. Unas cosas solo cambian de forma o de estado, y en otras aparece algo nuevo. Para saber cuál de los dos pasó, hay que mirar las partículas.',
          pieza: 'quim-vasos', dibujo: mesa3([{ tipo: 'olla', titulo: 'La olla', fuego: true }, { tipo: 'jarra', titulo: 'La chicha' }, { tipo: 'clavo', titulo: 'El clavo' }], { clave: false, flechas: false }) },
        { titulo: 'Estados de agregación', texto: 'Sólido, líquido y gas son los estados de agregación. En un sólido, las partículas quedan en su sitio, ordenadas; en un líquido, se deslizan unas junto a otras; en un gas, vuelan separadas.' },
        { titulo: 'Propiedades químicas', texto: 'Una propiedad química solo se ve cuando la sustancia se transforma en otra: que el gas del balón arda, que el hierro se oxide. La densidad, en cambio, se mide sin transformarla.' },
        { titulo: 'Qué mirar', texto: 'En el juego, a la izquierda está el antes y a la derecha, el después, cada uno con su lupa. La lupa del hueso muestra solo sus átomos de carbono-14. Compara las partículas de los dos lados.' },
      ],
    },
    juega: {
      pieza: 'quim-vasos',
      consigna: 'En una cocina de Juliaca pasan seis cosas. Elige una y deja pasar el tiempo: a la izquierda, antes; a la derecha, después.',
      mision: {
        texto: 'Encuentra un cambio con partículas nuevas, armadas con los mismos átomos de antes.',
        // Lo decide el motor con las partículas de las dos lupas.
        logrado: v => v.tiempo >= YA && cambio3(v.k).tipo === 'químico',
        bien: 'Listo: después hay sustancias que antes no estaban, hechas con los mismos átomos.',
      },
      voz: 'Compara las lupas, no el aspecto de las cosas.',
      leyenda: [
        { s: 'O', t: 'oxígeno: bolita roja llena' },
        { s: 'H', t: 'hidrógeno: bolita turquesa hueca' },
        { s: 'C', t: 'carbono: bolita gris llena' },
        { s: 'Fe', t: 'hierro: bolita azul con punto' },
        { s: 'N', t: 'nitrógeno: bolita azul llena' },
        { s: 'C₆H₁₂O₆', t: 'glucosa, el azúcar de la chicha, entera' },
        { s: '→', t: 'de antes a después' },
        { s: '- - -', t: 'en la lupa, el borde entre dos fases' },
      ],
      controles: [{ id: 'k', etiqueta: 'En la cocina', opciones: Object.keys(PROC3).map(k => ({ valor: k, texto: PROC3[k].texto })) },
        { id: 'tiempo', etiqueta: 'Tiempo que pasa', min: 0, max: 100, paso: 10, inicio: 100, unidad: '%', decimales: 0, auto: { velocidad: 25, modo: 'rebota' } }],
      dibujo: v => dib3(v.k, v.tiempo),
      lectura: v => lectura3(v.k, v.tiempo),
      minimo: 3,
    },
    predice: {
      pregunta: 'Sacas del refrigerador una botella de agua cerrada y seca. En unos minutos se llena de gotitas por fuera. ¿De dónde salen?',
      datos: ['El aire tiene nitrógeno (N₂), oxígeno (O₂) y algo de vapor de agua (H₂O)'],
      voz: 'Piensa en qué partículas hay alrededor de la botella.',
      pieza: 'quim-vasos',
      opciones: [
        { id: 'c', texto: 'Del vapor de agua del aire, que se enfría y se vuelve líquido', correcta: true },
        { id: 'hyo', texto: 'Del oxígeno y el hidrógeno del aire, que se juntaron', error: 'MA1', siFuera: 'Pensaste en partículas, bien. Pero el aire casi no tiene hidrógeno, y no hace falta formar agua nueva: el aire ya trae moléculas de H₂O como vapor.' },
        { id: 'atraviesa', texto: 'Del agua de adentro, que atraviesa el vidrio', error: 'QM-ATRAVIESA', siFuera: 'El agua de adentro está fría, cierto. Pero el vidrio no deja pasar el agua, y la botella está cerrada; además, una botella vacía y fría también se moja por fuera.' },
        { id: 'frio', texto: 'El frío del vidrio se convierte en agua', error: 'QM-FRIO-AGUA', siFuera: 'El frío importa, bien. Pero el frío no es una sustancia y no puede volverse agua: solo enfría algo que ya estaba en el aire alrededor del vidrio, hasta que se junta en gotas.' },
      ],
      dibujo: mesa3([{ tipo: 'botella', titulo: 'Recién sacada' }, { tipo: 'botella', titulo: 'Unos minutos después', gotas: true, lupa: { vacia: true, foco: 0.5 } }], { separacion: 24 }),
      revelar: mesa3([{ tipo: 'botella', titulo: 'Recién sacada' }, { tipo: 'botella', titulo: 'Unos minutos después', gotas: true,
        lupa: L3(0.5, [{ alto: 0.5, particulas: [{ e: 'N2', n: 1 }, { e: 'O2', n: 1 }, { e: 'H2O', n: 1 }] }, { alto: 0.5, particulas: [{ e: 'H2O', n: 4 }] }]) }], { separacion: 24 }),
      coincide: 'Coincide: son moléculas de H₂O del aire, que pasaron de gas a líquido.',
      noCoincide: 'Las gotitas son moléculas de H₂O del aire: pasaron de gas a líquido sobre el vidrio frío.',
    },
    mira: {
      haz: ['Prende la hornilla', 'Cuenta los átomos otra vez', 'Pésalo en un frasco cerrado', 'Compara con la olla que hierve', 'Compara con el hueso'],
      pieza: 'quim-particulas',
      datos: { atomos: AT1, especies: ESP1, flechas: true, alto: 140, separacion: 30, cajas: [
        { titulo: 'Antes', particulas: [{ e: 'O2', n: 1, desde: 1 }, { e: 'C3H8', n: 1, desde: 1 }, { e: 'O2', n: 4, desde: 1 }], rotulo: 'C 3 · O 10 · H 8' },
        { titulo: 'Después', particulas: [{ e: 'CO2', n: 3, desde: 2 }, { e: 'H2O', n: 4, desde: 2 }] },
      ], alt: 'Lupa del gas de la hornilla antes y después de arder: antes, 1 molécula de propano y 5 de oxígeno; después, 3 de dióxido de carbono y 4 de agua. Debajo, la cuenta de átomos: 3 de carbono, 8 de hidrógeno y 10 de oxígeno en los dos lados.' },
      // La cuenta de átomos va como un rótulo bajo la caja de antes (lector en frío, 17 nov: la fila de átomos con «O: 10» tocaba
      // el borde y, en el celular, el número pisaba al átomo siguiente); la de después la dice el paso 3, para no mostrarla con la caja vacía. El propano va segundo en la lista para caer en
      // una celda de adentro: con sus 11 átomos, en una celda del borde tocaba la caja.
      voz: 'Contemos los átomos del gas que arde, antes y después.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Antes hay gas de la hornilla, C₃H₈, y oxígeno. Cuenta los átomos de cada elemento, para compararlos con los de después.', ecuacion: ['C: 3;  O: 10;  H: 8'] },
        { estado: { corte: 2 }, texto: 'Después hay dióxido de carbono y agua, dos sustancias que antes no estaban. Por eso el cambio es químico, aunque por fuera solo se vea una llama.', ecuacion: ['sustancias nuevas → cambio químico'] },
        { estado: { corte: 3 }, texto: 'Los átomos de cada elemento son los mismos que antes: no se crearon ni se perdieron, solo se separaron y se unieron de otra forma.', ecuacion: ['C: 3 = 3;  O: 10 = 10;  H: 8 = 8'] },
        { estado: { corte: 3 }, texto: 'Por eso, en un frasco cerrado, la balanza marca lo mismo antes y después: la masa es la de los átomos, y los átomos son los mismos.', ecuacion: ['masa antes = masa después'] },
        { estado: { corte: 3 }, texto: 'En la olla que hierve, en cambio, las moléculas siguen siendo H₂O, solo más separadas en el vapor: es un cambio físico.' },
        { estado: { corte: 3 }, texto: 'En el hueso, un átomo de carbono-14 pasa a ser nitrógeno-14. Cambió el elemento mismo, y eso no lo hace ninguna reacción química: es un cambio nuclear.', ecuacion: ['otro elemento → cambio nuclear'] },
      ],
    },
    regla: {
      texto: 'El tipo de cambio se decide comparando las partículas de antes y de después. En un cambio físico siguen las mismas, en otro estado, forma o lugar: el agua que hierve sigue siendo H₂O. En uno químico aparecen sustancias nuevas, hechas con los mismos átomos. En uno nuclear cambia el núcleo, y casi siempre también el elemento.',
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q39): un cambio nuclear cambia el núcleo; no siempre cambia el elemento (rayos gamma).
      ecuacion: ['en un cambio químico: átomos de cada elemento antes = después'],
      condicion: 'comparas las partículas de antes y de después, porque el aspecto engaña. Del mismo modo, una propiedad es física si se mide sin transformar la sustancia, como la densidad, y química si solo se ve al transformarla, como arder.',
      voz: 'Primero el inventario de partículas; el aspecto puede engañar.',
    },
    mundo: MUNDO_CAMBIOS,
    // Así se resuelve: el mismo tipo que «Ahora tú» con la misma semilla, pero otro caso (caso3(s, true)).
    resuelve: {
      pieza: 'quim-vasos',
      generar(s) {
        const c = caso3(s, true);
        const pasosTipo = (datos, aplica, real) => [
          { tipo: 'pide', texto: 'Piden decidir si el cambio es físico, químico o nuclear.' },
          { tipo: 'datos', texto: datos },
          { tipo: 'regla', texto: 'Miro las partículas de después. Si son las mismas, es físico; si hay sustancias nuevas con los mismos átomos, es químico, y si hay otro elemento, es nuclear.' },
          { tipo: 'aplica', texto: aplica, ecuacion: [dR(`Cambio ${real}`)] },
          { tipo: 'sentido', texto: { 'físico': 'Comprobación: no apareció ninguna sustancia nueva, aunque cambiara el aspecto. Si se revirtiera el cambio, volvería lo mismo que había antes.', 'químico': 'Comprobación: los elementos son los mismos antes y después, y por eso no es nuclear.', nuclear: 'Comprobación: después hay un elemento que antes no estaba, y en un cambio químico eso nunca pasa.' }[real] },
        ];
        if (c.tipo === 0) return { enunciado: c.pregunta, datos: c.datos, pasos: pasosTipo(`${c.x.texto}.`, c.porque, c.real), respuesta: [dR(NOM_T[c.real])] };
        if (c.tipo === 1) {
          const t = tipoLupa(c.x), ma = Motor.cambio(lupaMotor(c.x.antes, c.x.est[0]), lupaMotor(c.x.despues, c.x.est[1]));
          const aplica = t === 'nuclear' ? 'Antes solo hay átomos de carbono; después aparecen átomos de nitrógeno, un elemento que antes no estaba.'
            : t === 'químico' ? `Antes hay ${listaPalabras(ma.sustanciasAntes.map(fm))}, y después, ${listaPalabras(ma.sustanciasDespues.map(fm))}, ${ma.sustanciasDespues.length > 1 ? 'que antes no estaban' : 'que antes no estaba'}.`
            : `Antes y después hay ${fm(ma.sustanciasAntes[0])}, que solo pasa de ${ESTADO[c.x.est[0]]} a ${ESTADO[c.x.est[1]]}.`;
          return { enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo, pasos: pasosTipo('La figura da la lupa de antes y la de después, en un frasco cerrado.', aplica, t), respuesta: [dR(NOM_T[t])] };
        }
        if (c.tipo === 2) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: 'Piden si ese rasgo se ve sin transformar la sustancia o solo al transformarla.' },
            { tipo: 'regla', texto: 'Una propiedad física se mide sin que la sustancia se vuelva otra; una química solo se ve cuando la sustancia se vuelve otra.' },
            { tipo: 'aplica', texto: c.clase === 'química' ? 'Para ver ese rasgo, la sustancia tiene que transformarse en otra: después de verlo, ya no queda la misma sustancia.' : 'Ese rasgo se mide o se observa, y después la sustancia sigue siendo la misma: se podría volver a medir.', ecuacion: [dR(`Propiedad ${c.clase}`)] },
            { tipo: 'sentido', texto: 'Comprobación: después de observar el rasgo, ¿queda la misma sustancia? Si queda, la propiedad es física.' },
          ],
          respuesta: [dR(`Propiedad ${c.clase}`)],
        };
        if (c.tipo === 3) {
          const p = fm(FORM3[c.x.pide]), k = ATOMOS_EN[c.x.pide][c.x.el];
          return {
            enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo,
            pasos: [
              { tipo: 'pide', texto: `Piden cuántas moléculas de ${p} hay después.` },
              { tipo: 'regla', texto: 'En un cambio químico, los átomos de cada elemento se conservan. Por eso cuento un elemento que, después, solo esté en la molécula que piden.' },
              { tipo: 'cuentas', texto: `Antes hay ${c.c.at[c.x.el]} átomos de ${c.x.el}.${c.x.fijo && (ATOMOS_EN[c.x.fijo[0]][c.x.el] || 0) ? ` De ellos, ${(ATOMOS_EN[c.x.fijo[0]][c.x.el] || 0) * c.x.fijo[1]} quedan en ${fm(FORM3[c.x.fijo[0]])}.` : ''} Cada ${p} lleva ${k}, así que divido para saber cuántas moléculas se arman.`, ecuacion: [`${c.x.el}: ${c.c.at[c.x.el] - (c.x.fijo ? (ATOMOS_EN[c.x.fijo[0]][c.x.el] || 0) * c.x.fijo[1] : 0)} ÷ ${k} = `, dR(`${c.c.n}`)] },
              { tipo: 'sentido', texto: 'Comprobación: con ese número, los átomos de los otros elementos también dan lo mismo antes y después.' },
            ],
            respuesta: [dR(`${c.c.n} ${p}`)],
          };
        }
        if (c.xs) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: 'Piden contar los cambios en que aparecen sustancias nuevas.' },
            { tipo: 'regla', texto: 'Un cambio es químico solo si después hay sustancias que antes no estaban. Un cambio de estado o una mezcla son físicos.' },
            { tipo: 'aplica', texto: 'Clasifico cada uno: ' + c.xs.map((x, i) => `${NUM[i]}, ${tipoFen(x)}`).join('; ') + '.', ecuacion: [dR(`${c.n} ${c.n === 1 ? 'químico' : 'químicos'}`)] },
            { tipo: 'sentido', texto: 'Comprobación: en cada cambio químico se puede nombrar la sustancia nueva, y en los físicos no hay ninguna.' },
          ],
          respuesta: [dR(String(c.n))],
        };
        return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: 'Piden lo que marca la balanza después de que la lana arde.' },
            { tipo: 'regla', texto: 'Al arder, los átomos se conservan, así que la balanza solo cambia si algo entra al frasco o sale de él.' },
            { tipo: 'cuentas', texto: c.cerrado ? 'El frasco está cerrado, así que el oxígeno que se une al hierro ya estaba adentro y ya se pesaba.' : `El frasco está abierto y entra oxígeno del aire: 24 g por cada 56 g de hierro, o sea ${f(c.lana)} · 24 ÷ 56 = ${f(c.q.oxigeno)} g.`,
              ecuacion: c.cerrado ? ['masa antes = masa después = ', vO(`${f(c.q.despues)} g`)] : [`${f(c.frasco)} + ${f(c.q.oxigeno)} = `, vO(`${f(c.q.despues)} g`)] },
            { tipo: 'sentido', texto: 'Comprobación: arder no destruye átomos. Si la masa cambia, es porque algo entró al frasco o salió de él.' },
          ],
          respuesta: [vO(`${f(c.q.despues)} g`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'quim-vasos',
      voz: 'Decide por las partículas, no por lo que se ve.',
      generar(s) {
        const c = caso3(s, false);
        let solucion;
        if (c.tipo === 0) solucion = { texto: c.porque, ecuacion: [dR(`Cambio ${c.real}`)] };
        else if (c.tipo === 1) solucion = { texto: { 'físico': 'Después están las mismas partículas, solo que en otro estado: no apareció ninguna sustancia nueva.', 'químico': 'Después hay una sustancia nueva, hecha con los mismos átomos de antes unidos de otra forma.', nuclear: 'Después hay átomos de un elemento que antes no estaba, y ninguna reacción química convierte un elemento en otro.' }[c.real], ecuacion: [dR(`Cambio ${c.real}`)] };
        else if (c.tipo === 2) solucion = { texto: c.clase === 'química' ? 'Ese rasgo solo se ve al transformar la sustancia en otra: después de verlo, ya no queda la sustancia de antes.' : 'Ese rasgo se observa sin transformar la sustancia, así que después de medirlo sigue siendo la misma.', ecuacion: [dR(`Propiedad ${c.clase}`)] };
        else if (c.tipo === 3) solucion = { texto: `Los átomos se conservan: se cuentan los de un elemento que, después, solo esté en ${fm(FORM3[c.x.pide])}, y se dividen entre los que lleva cada molécula.`, ecuacion: [dR(`${c.c.n} ${fm(FORM3[c.x.pide])}`)] };
        else if (c.xs) solucion = { texto: 'Solo es químico el que forma una sustancia nueva. Cada cambio es: ' + c.xs.map((x, i) => `${NUM[i]}, ${tipoFen(x)}`).join('; ') + '.', ecuacion: [dR(String(c.n))] };
        else solucion = { texto: c.cerrado ? 'En el frasco cerrado no entra ni sale nada: el oxígeno que se unió al hierro ya estaba adentro, así que la masa no cambia.' : 'En el frasco abierto entra oxígeno del aire, que se une al hierro y se queda en el frasco, así que su masa se suma a la de antes.', ecuacion: [vO(`${f(c.q.despues)} g`)] };
        return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujo, opciones: c.opciones, solucion };
      },
    },
  };

  // ---------- Idea 4: calor que no sube la temperatura (calor sensible y latente) ----------
  // Rehecha el 17 nov contra el contrato (docs/etapa2/propuesta-quimica.md, idea 4, con docs/etapa2/decisiones.md): el
  // calor se queda en química, en calorías, con «1 cal ≈ 4,18 J» en los datos; el calor específico se escribe cₑ (la c
  // es la de la luz, idea 5); las escalas, solo como variaciones (ΔK = Δ°C, Δ°F = 1,8 · Δ°C). Primera pantalla: una olla
  // con 1 L de agua en la hornilla, con su termómetro, y la curva temperatura–calor debajo (quim-cocina, objetos de
  // prueba). Un dibujo de variables, con un color por magnitud en toda la idea (corrección del 17 nov, lector en frío:
  // «Q naranja en el juego y violeta en la fórmula»): Q violeta (c-f) en el juego, el eje, Mira, la regla y las cuentas;
  // m naranja (c-o); cₑ y L turquesa (c-i: lo que pide cada gramo de la sustancia; nunca van en la misma fórmula); la
  // temperatura y ΔT verde (c-d, como en toda la unidad), así ΔT y L no comparten color. El resultado lleva el color de
  // su magnitud. Verde y naranja se acercan en protanopía: por eso cada uno va siempre con su letra (m, ΔT).
  // Agua que hierve en Juliaca: «unos 87 °C» (decisiones, 17 nov; sale de un modelo de presión y de la curva de presión
  // de vapor, sin medición citada). Valores de libro, con «unos»: cₑ del agua 1 cal/(g·°C), del hielo 0,5; fusión
  // 80 cal/g; vaporización 540 cal/g (a 100 °C; a 87 °C es algo más, y aquí se usa el valor de academia).
  // Cambia: el calor entregado · Permanece: 1 L de agua desde 10 °C y los ejes · Progresa: sube hasta
  // 87 °C y después hierve sin subir · Se reserva: la meseta del hielo que se funde (la predicción) · Debe verse: el
  // tramo largo y plano.
  // Códigos: MA6/Q7 (la temperatura sube mientras se funde; Georgiou y Sharma 2010, 30 % a 48 %), Q8, y las hipótesis
  // QM-BAJO-CERO, QM-T-COCINA, QM-SIN-CE, QM-SIN-M, QM-T-FINAL, QM-CERO, QM-SIN-LATENTE, QM-SOLO-LATENTE, QM-LECTURA-PUNTO
  // (sumar 32 o 273 a una variación) y QM-ESCALA-SIN-FACTOR.
  const CE_AGUA = 1, CE_HIELO = 0.5, LF4 = 80, LV4 = 540, TEB_JUL = 87, T0_OLLA = 10, M_OLLA = 1000;   // cal/(g·°C), cal/g, °C, g
  const QS_OLLA = M_OLLA * CE_AGUA * (TEB_JUL - T0_OLLA) / 1000, QV_OLLA = M_OLLA * LV4 / 1000;            // kcal
  const QMAX4 = 640;
  function olla4(q) {
    if (q <= QS_OLLA) return { T: T0_OLLA + q * 1000 / (M_OLLA * CE_AGUA), frac: 0 };
    return { T: TEB_JUL, frac: Math.min(1, (q - QS_OLLA) / QV_OLLA) };
  }
  const CURVA4 = [[0, T0_OLLA], [QS_OLLA, TEB_JUL], [QS_OLLA + QV_OLLA, TEB_JUL]];
  const Td = vD('T'), Qf = dR('Q'), ceD = vI('cₑ'), dTi = vD('ΔT'), Li = vI('L');
  // Sin la curva entera punteada ni la marca de 87 °C en el eje (lector en frío, 17 nov: la punteada mostraba la meseta
  // antes de jugar y daba la respuesta de la misión y del Predice). El tramo aparece solo cuando el calor llega.
  const curvaOlla = (q, extra = {}) => Object.assign({ tipo: 'curva', fila: 1, puntos: CURVA4, hasta: q, xmax: QMAX4, ymin: 0, ymax: 100,
    xMarcas: [0, 200, 400], yMarcas: [0, 50, 100], x: 'Q (kcal)', y: 'T (°C)', colorX: 'f', colorY: 'd', completa: false }, extra);
  const ollaJuego = q => { const e = olla4(q); return { tipo: 'olla', titulo: '1 L de agua en Juliaca', fuego: true, nivel: 0.7 * (1 - e.frac) + 0.02,
    hierve: e.T >= TEB_JUL && e.frac < 1, vapor: e.frac > 0 ? 1 : 0, termometro: `${f(e.T, 0)} °C`, colorT: 'd', rotulos: [{ texto: `Q = ${f(q, 0)} kcal`, color: 'f' }] }; };
  const juego4 = v => coc([ollaJuego(v.q), curvaOlla(v.q)]);
  const lectura4 = v => {
    const e = olla4(v.q);
    if (e.frac >= 1) return [dR(`${f(v.q, 0)} kcal`), ': ya hirvió toda el agua de la olla.'];
    if (e.frac > 0) return ['Hierve a ', vD(`${TEB_JUL} °C`), ` y ya se fue el ${f(100 * e.frac, 0)} % del agua.`];
    return [dR(`${f(v.q, 0)} kcal`), ': el agua subió de 10 °C a ', vD(`${f(e.T, 0)} °C`), '.'];
  };
  const DEF_SENS = ['Calor sensible: ', Qf, ' = ', mR, ' · ', ceD, ' · ', dTi];
  const DEF_LAT = ['Calor latente: ', Qf, ' = ', mR, ' · ', Li];
  const DEF_LAT_T = ['Calor latente: ', Qf, ' = ', mR, ' · ', Li];
  const DEF_DT = 'ΔT: temperatura final menos temperatura inicial';
  const DEF_CAL = '1 kcal = 1000 cal;  1 cal ≈ 4,18 J';
  // Escalas (punto 13): para leer un punto y para una variación, juntas, porque el ejercicio practica elegir.
  const DEF_ESCALAS = ['Para leer un punto: K = °C + 273 y °F = 1,8 · °C + 32', 'En una variación: ΔK = Δ°C y Δ°F = 1,8 · Δ°C'];
  const D_AGUA = 'Agua líquida: cₑ = 1 cal/(g·°C)', D_FUS = 'Hielo: se funde a 0 °C con L = 80 cal/g', D_VAP = 'Agua: al hervir, L = 540 cal/g';
  // Tipo 0: calor sensible de una sustancia (valores de libro, con «unos»).
  const SUST4 = [
    { nombre: 'agua', dato: D_AGUA, ce: 1 }, { nombre: 'aceite', dato: 'Aceite: cₑ = unos 0,5 cal/(g·°C)', ce: 0.5 },
    { nombre: 'aluminio', dato: 'Aluminio: cₑ = unos 0,22 cal/(g·°C)', ce: 0.22 }, { nombre: 'hierro', dato: 'Hierro: cₑ = unos 0,11 cal/(g·°C)', ce: 0.11 },
  ];
  function caso4(s, otro) {
    const tipo = s % 5, r = azar(s + (otro ? 900 : 0));
    if (tipo === 0) {
      const x = SUST4[idx(s, SUST4.length, otro)], m = r.de([50, 100, 200, 250, 500]), t0 = r.de([10, 15, 20]), t1 = t0 + r.de([20, 30, 40, 50]), q = m * x.ce * (t1 - t0);
      return { tipo, x, m, t0, t1, q, datos: [DEF_SENS, x.dato, DEF_DT],
        pregunta: ['¿Cuánto calor necesitan ', vO(`${m} g`), ` de ${x.nombre} para pasar de ${t0} °C a ${t1} °C?`],
        opciones: opciones(q, [
          { id: 'tfin', valor: m * x.ce * t1, error: 'QM-T-FINAL', siFuera: 'Usaste masa y cₑ, bien, pero con la temperatura final. El calor depende de cuánto sube la temperatura, ΔT, que es la final menos la inicial.' },
          { id: 'sinm', valor: x.ce * (t1 - t0), error: 'QM-SIN-M', siFuera: 'Eso alcanza para 1 g, bien calculado. Pero hay más gramos, y cada uno pide lo mismo: hay que multiplicar por la masa.' },
          x.ce === 1 ? { id: 'lat', valor: m * LV4, error: 'MA6', siFuera: 'Eso sería hervir esa masa, a 540 cal por gramo. Pero aquí el agua solo se calienta, sin cambio de estado, así que va calor sensible.' }
            : { id: 'since', valor: m * (t1 - t0), error: 'QM-SIN-CE', siFuera: `Usaste masa y ΔT, bien. Pero cada sustancia pide distinto para subir 1 °C: falta multiplicar por el calor específico del ${x.nombre}.` },
        ], v => `${f(v)} cal`) };
    }
    if (tipo === 1) {
      const funde = r() < 0.5, m = r.de([20, 50, 100, 150, 200, 250]), L = funde ? LF4 : LV4, q = m * L;
      return { tipo, funde, m, L, q, datos: [DEF_LAT, D_FUS, D_VAP],
        pregunta: funde ? ['¿Cuánto calor necesitan ', vO(`${m} g`), ' de hielo a 0 °C para fundirse por completo?']
          : ['¿Cuánto calor necesitan ', vO(`${m} g`), ' de agua que ya hierve para volverse vapor por completo?'],
        opciones: opciones(q, [
          { id: 'cero', valor: 0, error: 'QM-CERO', siFuera: 'La temperatura no cambia, cierto. Pero el calor sí entra: se usa en el cambio de estado, y por eso no se nota en el termómetro.' },
          { id: 'otroL', valor: m * (funde ? LV4 : LF4), error: 'QM-OTRO-L', siFuera: `Usaste Q = m · L, bien. Pero ese L es el de ${funde ? 'hervir: fundir pide 80 cal/g, y los 540 cal/g son para volver vapor el agua' : 'fundir: hervir pide 540 cal/g, y los 80 cal/g son para fundir el hielo'}.` },
          { id: 'sinm', valor: L, error: 'QM-SIN-M', siFuera: 'Eso alcanza para 1 g, bien calculado. Pero hay más gramos, y cada uno pide lo mismo: hay que multiplicar por la masa.' },
        ], v => `${f(v)} cal`) };
    }
    if (tipo === 2) {
      const m = r.de([50, 100, 200]), t = r.de([10, 20, 25, 30, 40]), q1 = m * LF4, q2 = m * CE_AGUA * t, q = q1 + q2;
      return { tipo, m, t, q1, q2, q, datos: [DEF_LAT_T, DEF_SENS, D_FUS, D_AGUA],
        pregunta: ['¿Cuánto calor hace falta para llevar ', vO(`${m} g`), ` de hielo a 0 °C hasta agua líquida a ${t} °C?`],
        opciones: opciones(q, [
          { id: 'solofus', valor: q1, error: 'QM-SOLO-LATENTE', siFuera: 'Fundir está bien calculado. Pero al fundirse, el agua queda a 0 °C y todavía hay que calentarla hasta la temperatura final: falta ese tramo.' },
          { id: 'solosens', valor: q2, error: 'MA6', siFuera: 'Calentar está bien. Pero el hielo no se calienta como agua: antes hay que fundirlo, y eso pide 80 cal por gramo sin que suba la temperatura.' },
          { id: 'hervir', valor: m * LV4 + q2, error: 'QM-OTRO-L', siFuera: 'Sumaste dos tramos, bien. Pero el hielo se funde, no hierve: fundir pide 80 cal/g, y los 540 cal/g son para volver vapor el agua.' },
        ], v => `${f(v)} cal`) };
    }
    if (tipo === 3) {
      const t0 = r.de([-10, 5, 12, 15, 20]), t1 = r.de([60, 70, 80, 87, 90]), d = t1 - t0, aF = r() < 0.6;
      return { tipo, t0, t1, d, aF, datos: DEF_ESCALAS,
        pregunta: [`Un líquido pasa de ${t0} °C a ${t1} °C. ¿Cuánto varió su temperatura en `, aF ? '°F?' : 'kelvin?'],
        opciones: aF ? opciones(1.8 * d, [
          { id: 'mas32', valor: 1.8 * d + 32, error: 'QM-LECTURA-PUNTO', siFuera: 'Multiplicaste por 1,8, bien. Pero el + 32 solo sirve para leer un punto: corre el cero de la escala, y en una variación ese corrimiento se cancela.' },
          { id: 'sin', valor: d, error: 'QM-ESCALA-SIN-FACTOR', siFuera: 'Esa es la variación en °C, bien calculada. Pero un grado Fahrenheit es más chico: una variación de 1 °C equivale a 1,8 °F, así que falta multiplicar.' },
          { id: 'div', valor: d / 1.8, error: 'QM-ESCALA-SIN-FACTOR', siFuera: 'El factor es 1,8, bien. Pero va multiplicando: el °F es más chico que el °C, así que la misma variación da un número mayor en °F.' },
        ], v => `${f(v)} °F`) : opciones(d, [
          { id: 'mas273', valor: d + 273, error: 'QM-LECTURA-PUNTO', siFuera: 'Sumar 273 sirve para leer un punto, porque corre el cero de la escala. En una variación ese corrimiento se cancela, y el número en kelvin es el mismo que en °C.' },
          { id: 'por18', valor: 1.8 * d, error: 'QM-ESCALA-SIN-FACTOR', siFuera: 'El 1,8 es para pasar a °F. Un kelvin mide lo mismo que un grado Celsius, así que una variación tiene el mismo número en las dos escalas.' },
          { id: 'final', valor: t1 + 273, error: 'QM-LECTURA-PUNTO', siFuera: 'Esa es la temperatura final en kelvin, bien leída, pero no dice cuánto varió: para eso se resta la temperatura inicial de la final.' },
        ], v => `${f(v)} K`) };
    }
    const m = r.de([50, 100, 200]), t = r.de([10, 20, 30, 40, 50]), q = m * LF4 + m * CE_AGUA * t;
    return { tipo, m, t, q, datos: [DEF_LAT_T, DEF_SENS, D_FUS, D_AGUA],
      pregunta: [vO(`${m} g`), ' de hielo a 0 °C reciben ', dR(`${f(q)} cal`), '. ¿A qué temperatura queda el agua?'],
      opciones: opciones(t, [
        { id: 'todo', valor: q / m, error: 'QM-SIN-LATENTE', siFuera: 'Usaste Q = m · cₑ · ΔT, bien, pero con todo el calor. Primero el hielo se funde y gasta 80 cal por gramo; solo lo que sobra sube la temperatura.' },
        { id: 'cero', valor: 0, error: 'MA6', siFuera: 'Mientras se funde, sí está a 0 °C. Pero aquí el calor alcanza para fundir todo el hielo, y lo que sobra calienta el agua por encima de 0 °C.' },
        // (17 nov, auditoría B1) Antes, «t + 80»: valía lo mismo que «todo» (q/m = 80 + t) y nunca salía.
        { id: 'l80', valor: 80, error: 'QM-SUMA-L', siFuera: 'Leíste bien el 80 de los datos. Pero son calorías por gramo para fundir, no una temperatura: con ellas se calcula cuánto calor gasta el hielo al fundirse.' },
      ], v => `${f(v)} °C`) };
  }

  // Ejemplos resueltos de la idea 4: 5 por nivel. N1, un paso (Q = m·cₑ·ΔT, Q = m·L, una variación en K, cal a J); N2,
  // dos pasos (litros a gramos, despejar cₑ o m, °F, dos tramos); N3, de examen (la curva entera, ¿alcanza el calor?,
  // Juliaca contra Lima, la variación en K y en °F de San Marcos, kcal a kJ). Lo pedido va con «?» en las figuras.
  // Cuentas revisadas aparte (17 nov, script fuera del repo, cuentas-materia.py, que no usa este archivo): 500·1·10 = 5000;
  // 200·80 = 16 000; 100·540 = 54 000; 25 K; 1000·4,18 = 4180; 1000·1·77 = 77 000; 440/(200·10) = 0,22; 1,8·20 = 36;
  // 100·0,5·10 + 100·80 = 8500; 27 000/540 = 50; 10·80 + 10·100 + 10·540 = 7200; 10 000 − 8000 = 2000, 2000/100 = 20;
  // 1000·(100 − 17) − 1000·(87 − 17) = 13 000; 70 − (−10) = 80 K, 1,8·80 = 144; 2000·50 = 100 000 cal, ·4,18 = 418 000 J.
  // Correcciones del 17 nov (lector en frío), rehechas con otro script fuera del repo (cuentas-corr.py, sin este archivo):
  // todas las respuestas que cambiaron de forma o de color dan lo mismo; ver rutinas/frio/quimica.materia-y-energia.md.
  const EJEMPLOS_CALOR = [
    { nivel: 1, titulo: 'Agua tibia para el mate',
      enunciado: ['¿Cuánto calor necesitan ', vO('500 g'), ' de agua para pasar de 20 °C a 30 °C?'],
      datos: [DEF_SENS, D_AGUA, DEF_DT],
      solucion: [{ texto: ['Es calor sensible, sin cambio de estado: ', dTi, ' = 30 − 20 = ', vD('10 °C'), '.'], ecuacion: [Qf, ' = ', vO('500'), ' · ', vI('1'), ' · ', vD('10'), ' = ', dR('5000 cal')] }],
      respuesta: [dR('5000 cal')] },
    { nivel: 1, titulo: 'Hielo que se funde',
      enunciado: ['¿Cuánto calor necesitan ', vO('200 g'), ' de hielo a 0 °C para fundirse por completo?'],
      datos: [DEF_LAT, D_FUS],
      figura: fig2([{ tipo: 'vaso', titulo: '200 g de hielo', nivel: 0.15, cubitos: 3, rotulos: [{ texto: 'Q = ?' }] }]),
      solucion: [{ texto: ['El hielo ya está a 0 °C, así que todo el calor va a fundirlo, sin subir la temperatura.'], ecuacion: [Qf, ' = ', vO('200'), ' · ', vI('80'), ' = ', dR('16 000 cal')] }],
      respuesta: [dR('16 000 cal')] },
    { nivel: 1, titulo: 'Agua que se va en vapor',
      enunciado: ['Una olla hierve. ¿Cuánto calor hace falta para que ', vO('100 g'), ' de esa agua se vuelvan vapor?'],
      datos: [DEF_LAT, D_VAP],
      solucion: [{ texto: ['El agua ya hierve, así que el calor solo le cambia el estado.'], ecuacion: [Qf, ' = ', vO('100 g'), ' · ', vI('540 cal/g'), ' = ', dR('54 000 cal')] }],
      respuesta: [dR('54 000 cal')] },
    { nivel: 1, titulo: 'Una variación en kelvin',
      enunciado: ['El agua de una tetera sube ', vD('25 °C'), '. ¿Cuántos kelvin subió?'],
      datos: ['En una variación: ΔK = Δ°C'],
      solucion: [{ texto: ['Un kelvin mide lo mismo que un grado Celsius: la variación es el mismo número.'], ecuacion: ['ΔK = Δ°C = ', vD('25 K')] }],
      respuesta: [vD('25 K')] },
    { nivel: 1, titulo: 'Calorías a joules',
      enunciado: ['Una taza de agua recibió ', dR('1000 cal'), '. ¿Cuántos joules son?'],
      datos: ['1 cal ≈ 4,18 J'],
      solucion: [{ texto: ['Cada caloría son unos 4,18 joules.'], ecuacion: [dR('1000 cal'), ' · ', { frac: [vI('4,18 J'), '1 cal'] }, ' = ', dR('4180 J')] }],
      respuesta: [dR('4180 J')] },
    { nivel: 2, titulo: 'Una olla en Juliaca',
      enunciado: ['En Juliaca, 1 L de agua a ', vD('10 °C'), ' se pone a hervir. ¿Cuánto calor necesita para empezar a hervir?'],
      datos: [DEF_SENS, D_AGUA, '1 L de agua = 1000 g', 'En Juliaca el agua hierve a unos 87 °C'],
      figura: fig2([{ tipo: 'olla', titulo: '1 L de agua', fuego: true, termometro: '10 °C', rotulos: [{ texto: 'Q = ?' }] }]),
      solucion: [
        { texto: ['Un litro de agua tiene 1000 g, y en Juliaca sube de 10 °C a 87 °C, donde hierve.'], ecuacion: [mR, ' = ', vO('1000 g'), ';  ', dTi, ' = 87 − 10 = ', vD('77 °C')] },
        { texto: ['Hasta que empieza a hervir no cambia de estado, así que es calor sensible.'], ecuacion: [Qf, ' = ', vO('1000'), ' · ', vI('1'), ' · ', vD('77'), ' = ', dR('77 000 cal')] },
      ],
      respuesta: [dR('77 000 cal'), ' = 77 kcal'] },
    { nivel: 2, titulo: 'El calor específico de un metal',
      enunciado: [vO('200 g'), ' de un metal suben ', vD('10 °C'), ' con ', dR('440 cal'), '. ¿Cuál es su calor específico?'],
      datos: [['Calor sensible: Q = ', mR, ' · ', ceD, ' · ', dTi]],
      solucion: [
        { texto: ['De la fórmula del calor sensible se despeja cₑ: el calor entre la masa y lo que sube la temperatura.'], ecuacion: [ceD, ' = ', { frac: [Qf, [mR, ' · ', dTi]] }] },
        { texto: ['Reemplazo los datos. El resultado dice cuántas calorías pide cada gramo de ese metal para subir 1 °C.'], ecuacion: [ceD, ' = ', { frac: [dR('440 cal'), [vO('200 g'), ' · ', vD('10 °C')]] }, ' = ', vI('0,22 cal/(g·°C)')] },
      ],
      respuesta: [vI('0,22 cal/(g·°C)')] },
    { nivel: 2, titulo: 'Una variación en °F',
      enunciado: ['Una sopa pasa de ', vD('15 °C'), ' a ', vD('35 °C'), '. ¿Cuánto varió su temperatura en °F?'],
      datos: DEF_ESCALAS,
      solucion: [
        { texto: ['Primero calculo la variación en °C.'], ecuacion: ['Δ°C = 35 − 15 = ', vD('20 °C')] },
        { texto: ['Es una variación: Δ°F = 1,8 · Δ°C, sin el + 32 de los datos, que es para leer un punto.'], ecuacion: ['Δ°F = ', vI('1,8'), ' · ', vD('20'), ' = ', vD('36 °F')] },
      ],
      respuesta: [vD('36 °F')] },
    { nivel: 2, titulo: 'Hielo de la helada',
      enunciado: ['¿Cuánto calor necesitan ', vO('100 g'), ' de hielo a −10 °C para quedar fundidos a 0 °C?'],
      datos: [DEF_LAT_T, DEF_SENS, 'Hielo: cₑ = 0,5 cal/(g·°C)', D_FUS],
      solucion: [
        { texto: ['Primero el hielo sube de −10 °C a 0 °C, sin fundirse.'], ecuacion: [Qf, ' = ', vO('100'), ' · ', vI('0,5'), ' · ', vD('10'), ' = 500 cal'] },
        { texto: ['Después se funde a 0 °C, sin que suba la temperatura.'], ecuacion: [Qf, ' = ', vO('100'), ' · 80 = 8000 cal'] },
        { texto: ['El calor total es la suma de los dos tramos.'], ecuacion: ['500 + 8000 = ', dR('8500 cal')] },
      ],
      respuesta: [dR('8500 cal')] },
    { nivel: 2, titulo: '¿Cuánta agua se fue?',
      enunciado: ['Una olla que ya hierve recibe ', dR('27 000 cal'), ' más. ¿Cuántos gramos de agua se vuelven vapor?'],
      datos: [DEF_LAT, D_VAP],
      solucion: [
        { texto: ['Mientras hierve, todo el calor va a cambiar el estado, así que de Q = m · L se despeja la masa.'], ecuacion: [mR, ' = ', { frac: [Qf, Li] }] },
        { texto: ['Reemplazo el calor y el calor latente de ebullición: cada gramo que se vuelve vapor se lleva 540 cal.'], ecuacion: [mR, ' = ', { frac: [dR('27 000'), vI('540')] }, ' = ', vO('50 g')] },
      ],
      respuesta: [vO('50 g')] },
    { nivel: 3, titulo: 'Del hielo al vapor',
      enunciado: ['¿Cuánto calor necesitan ', vO('10 g'), ' de hielo a 0 °C para volverse vapor a 100 °C, al nivel del mar?'],
      datos: [DEF_LAT_T, DEF_SENS, D_FUS, D_AGUA, D_VAP, 'Al nivel del mar, el agua hierve a 100 °C'],
      figura: fig2([{ tipo: 'curva', titulo: '10 g de agua', puntos: [[0, 0], [0.8, 0], [1.8, 100], [7.2, 100]], xmax: 8, ymin: 0, ymax: 110, xMarcas: [], yMarcas: [0, 100], x: 'Q', y: 'T (°C)', completa: false, colorX: 'tinta', colorY: 'tinta' }]),
      solucion: [
        { texto: ['Primero se funde el hielo a 0 °C, y después se calienta el agua de 0 °C a 100 °C.'], ecuacion: ['10 · 80 = 800 cal;  10 · 1 · 100 = 1000 cal'] },
        { texto: ['Al final, el agua hierve a 100 °C: es el tramo plano más largo.'], ecuacion: ['10 · 540 = 5400 cal'] },
        { texto: ['El calor total es la suma de los tres tramos.'], ecuacion: ['800 + 1000 + 5400 = ', dR('7200 cal')] },
      ],
      respuesta: [dR('7200 cal')] },
    { nivel: 3, titulo: '¿Alcanza el calor?',
      enunciado: ['A ', vO('100 g'), ' de hielo a 0 °C se le dan ', dR('10 000 cal'), '. ¿A qué temperatura queda el agua?'],
      datos: [DEF_LAT_T, DEF_SENS, D_FUS, D_AGUA],
      solucion: [
        { texto: ['Fundir todo el hielo pide 100 · 80 = 8000 cal. El calor alcanza, y sobran 2000 cal.'], ecuacion: ['10 000 − 8000 = 2000 cal'] },
        { texto: ['Lo que sobra calienta el agua desde 0 °C.'], ecuacion: [dTi, ' = ', { frac: ['2000', [vO('100'), ' · ', vI('1')]] }, ' = ', vD('20 °C')] },
        { texto: ['Error típico: hacer 10 000 ÷ 100 = 100 °C, sin gastar primero el calor de fundir.'] },
      ],
      respuesta: [vD('20 °C')] },
    { nivel: 3, titulo: 'Juliaca contra Lima',
      enunciado: 'En Juliaca y en Lima se pone a hervir 1 L de agua a 17 °C. ¿Cuántas calorías más hacen falta en Lima para que empiece a hervir?',
      datos: [DEF_SENS, D_AGUA, '1 L de agua = 1000 g', 'Hierve a unos 87 °C en Juliaca y a unos 100 °C en Lima'],
      figura: fig2([{ tipo: 'olla', titulo: 'En Juliaca', tam: 0.9, fuego: true, termometro: '17 °C' }, { tipo: 'olla', titulo: 'En Lima', tam: 0.9, fuego: true, termometro: '17 °C', rotulos: [{ texto: 'Q más = ?' }] }]),
      solucion: [
        { texto: ['En Juliaca el agua hierve a 87 °C, así que sube 70 °C; en Lima hierve a 100 °C y sube 83 °C.'], ecuacion: ['1000 · 1 · 70 = 70 000 cal;  1000 · 1 · 83 = 83 000 cal'] },
        { texto: ['Lo que hace falta de más en Lima es la diferencia.'], ecuacion: ['83 000 − 70 000 = ', dR('13 000 cal')] },
        { texto: ['En la altura hace falta menos calor para que el agua hierva, pero el agua hervida está menos caliente, y por eso la comida tarda más en cocinarse.'] },
      ],
      respuesta: [dR('13 000 cal'), ' más en Lima'] },
    // Con su curva dibujada (lector en frío, 17 nov: el enunciado hablaba de una curva que no estaba). Los datos se leen
    // en la figura, con la meseta de fundir en medio: el nivel sube por leer la curva y elegir la fórmula de los datos.
    { nivel: 3, titulo: 'Una curva de examen',
      enunciado: 'La figura muestra la curva temperatura–tiempo de una sustancia que se calienta. Del inicio al final de la curva, ¿cuánto varió su temperatura en kelvin y en °F?',
      datos: DEF_ESCALAS,
      figura: fig2([{ tipo: 'curva', titulo: 'Una sustancia que se calienta', puntos: [[0, -10], [2, 0], [5, 0], [8, 70]], xmax: 9, ymin: -20, ymax: 80, xMarcas: [], yMarcas: [-10, 70], x: 't', y: 'T (°C)', completa: false, colorX: 'tinta', colorY: 'tinta' }]),
      solucion: [
        { texto: ['En la curva, empieza a −10 °C y termina a 70 °C; la meseta del medio no cambia el inicio ni el final.'], ecuacion: ['Δ°C = 70 − (−10) = ', vD('80 °C')] },
        { texto: ['Es una variación: en kelvin queda el mismo número, y en °F se multiplica por 1,8.'], ecuacion: ['ΔK = ', vD('80 K'), ';  Δ°F = ', vI('1,8'), ' · 80 = ', vD('144 °F')] },
        { texto: ['Error típico: sumar 273 o 32, que en los datos sirven para leer un punto, no una variación.'] },
      ],
      respuesta: [vD('80 K'), ' y ', vD('144 °F')] },
    { nivel: 3, titulo: 'La terma en joules',
      enunciado: ['Una terma calienta ', vO('2 kg'), ' de agua de 20 °C a 70 °C. ¿Cuánto calor recibe el agua, en kJ?'],
      datos: [DEF_SENS, D_AGUA, '1 kg = 1000 g', DEF_CAL, '1 kJ = 1000 J'],
      solucion: [
        { texto: ['Paso la masa a gramos y calculo cuánto sube la temperatura.'], ecuacion: [mR, ' = ', vO('2000 g'), ';  ', dTi, ' = ', vD('50 °C')] },
        { texto: ['No hay cambio de estado, así que es calor sensible, en calorías.'], ecuacion: [Qf, ' = ', vO('2000'), ' · ', vI('1'), ' · ', vD('50'), ' = 100 000 cal'] },
        { texto: ['Cada caloría son unos 4,18 J, y 1000 J son 1 kJ.'], ecuacion: ['100 000 · 4,18 = 418 000 J = ', dR('418 kJ')] },
      ],
      respuesta: [dR('418 kJ')] },
  ];

  // «En el mundo» de la idea 4 (29 nov; docs/teoria.md, 4k): el vapor quema más que el agua hirviendo. Calor latente
  // de vaporización del agua a 100 °C: unos 2257 J/g, 540 cal/g (OpenStax Chemistry 2e, §10.3; el mismo dato de «Mira»).
  // Un gramo de vapor a 100 °C que se condensa y baja a 37 °C le da a la piel 540 + 63 = 603 cal; un gramo de agua a
  // 100 °C, solo 63 cal: casi diez veces menos (603/63 = 9,6). Las cuentas las hace el código (Q4M). La pregunta va al
  // cántaro de barro sin barniz, que enfría el agua por evaporación (Pinto y Zubizarreta, 1995; Maldita.es, 2021: el
  // barnizado no enfría). No toca la Predice del hielo (0 °C) ni la misión (87 °C en Juliaca).
  const Q4M = (() => { const L = 540, ce = 1, dT = 100 - 37; return { L, ce, dT, agua: ce * dT, vapor: L + ce * dT }; })();
  const MUNDO_CALOR = {
    hecho: 'El vapor quema más que el agua hirviendo',
    parrafos: [
      // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): la nube blanca ya son gotitas; el vapor
      // mismo no se ve. La cuenta compara 1 g de vapor a 100 °C y 1 g de agua a 100 °C que llegan a 37 °C: (540 + 63)/63 ≈ 9,6.
      'El vapor que sale de una olla, que no se ve hasta formar una nube de gotitas, puede causar una quemadura más grave que unas gotas de agua hirviendo, aunque los dos estén a la misma temperatura. La diferencia no se ve en el termómetro, sino en el cambio de estado que ocurre sobre la piel.',
      [`Al tocar la piel, el vapor se vuelve líquido y le entrega su calor latente sin enfriarse; recién después se enfría como agua. Con 1 g de vapor, de 100 °C a los 37 °C de la piel:`,
        { linea: [vO('1 g'), ' · ', vI(`${Q4M.L} cal/g`), ' = ', dR(`${Q4M.L} cal`)] },
        { linea: [vO('1 g'), ' · ', vI('1 cal/(g·°C)'), ' · ', vD(`${Q4M.dT} °C`), ' = ', dR(`${Q4M.agua} cal`)] },
        `El agua hirviendo solo entrega la segunda parte, así que el vapor le da casi diez veces más calor.`],
    ],
    pregunta: {
      texto: 'Un cántaro de barro sin barniz deja salir un poco de agua por sus poros, y esa agua se evapora por fuera. ¿Por qué el agua de adentro se mantiene fresca?',
      opciones: [
        { id: 'c', texto: 'Al evaporarse, esa agua toma calor del barro y del agua', correcta: true },
        { id: 'barro', texto: 'Porque el barro es un material frío que no se calienta', error: 'QM-MATERIAL-FRIO',
          siFuera: 'El barro se siente fresco al tocarlo, bien. Pero un material no fabrica frío: un cántaro barnizado, que no deja salir agua, no enfría. Lo que enfría es el agua que se evapora y se lleva calor.' },
        { id: 'frio', texto: 'Porque la evaporación hace entrar el frío del aire', error: 'QM-FRIO-SUSTANCIA',
          siFuera: 'Pensaste en la evaporación, y es la clave. Pero el frío no es algo que entre: el agua, para volverse vapor, toma calor del cántaro, y el agua de adentro se queda con menos calor.' },
      ],
      porque: 'Para pasar de líquido a gas, cada gramo de agua necesita su calor latente. Esa agua lo toma de lo que tiene más cerca, el barro y el agua de adentro, y por eso los enfría.',
    },
    fuente: 'Calor latente del agua: OpenStax Chemistry 2e, §10.3; enfriamiento del cántaro poroso: Pinto y Zubizarreta (1995).',
  };
  const calor = {
    id: 'calor-sensible-latente',
    titulo: 'Calor que no sube la temperatura',
    pregunta: '¿Por qué el agua que hierve no se calienta más?',
    temas: ['Calor sensible y latente'],
    pieza: 'quim-cocina',
    actividad: 'Darle calor a una olla con agua y mirar el termómetro y la curva.',
    aprendizaje: 'Mientras el agua hierve o el hielo se funde, la temperatura no sube aunque entre calor: Q = m·L. Si no, Q = m·cₑ·ΔT.',
    ejemplos: EJEMPLOS_CALOR,
    // Lee: calor y temperatura, el calor específico, los cambios de estado y qué mirar. No dice qué hace el termómetro
    // durante un cambio de estado (es lo que se juega y se predice).
    lee: {
      tarjetas: [
        { titulo: 'Calor y temperatura', texto: 'El calor es energía que pasa de algo caliente a algo más frío; aquí se mide en calorías (cal) y kilocalorías (1 kcal = 1000 cal). La temperatura, en cambio, dice qué tan caliente está algo, en grados Celsius.',
          pieza: 'quim-cocina', dibujo: coc([{ tipo: 'olla', titulo: '1 L de agua', fuego: true, termometro: '10 °C', colorT: 'd' }]) },
        { titulo: 'Cada sustancia pide lo suyo', texto: 'Para subir 1 °C, cada gramo de agua pide 1 caloría: es su calor específico, cₑ. El aceite pide la mitad, así que se calienta más rápido. Como el agua pide tanto, el lago Titicaca tarda en calentarse y en enfriarse.' },
        { titulo: 'Cambios de estado', texto: 'Fundir es pasar de sólido a líquido, y hervir es pasar de líquido a gas. En las heladas de Puno, el agua de los charcos se congela de noche y se funde con el sol de la mañana.' },
        { titulo: 'Qué mirar', texto: 'En el juego, el punto de la curva avanza a la derecha cuando entra calor y sube cuando sube la temperatura. Fíjate qué hace el termómetro en cada momento.' },
      ],
    },
    juega: {
      pieza: 'quim-cocina',
      consigna: 'La hornilla le da calor a 1 L de agua que empieza a 10 °C, en una cocina de Juliaca.',
      mision: {
        texto: 'Deja hervida la mitad del agua. ¿Cuánto subió el termómetro mientras hervía?',
        // La mitad del agua se fue en vapor (entre 45 % y 55 %), con el mismo cálculo que dibuja la olla.
        logrado: v => { const e = olla4(v.q); return e.frac >= 0.45 && e.frac <= 0.55; },
        bien: 'Listo: media olla se fue en vapor y el termómetro siguió en 87 °C.',
      },
      voz: 'Mira el termómetro mientras el agua hierve.',
      leyenda: [
        { s: Qf, t: 'calor que da la hornilla' },
        { s: Td, t: 'temperatura del agua' },
        { s: 'kcal', t: 'kilocaloría: 1000 calorías' },
        { s: '°C', t: 'grado Celsius' },
      ],
      controles: [{ id: 'q', etiqueta: 'Calor entregado, Q', color: 'c-f', min: 0, max: QMAX4, paso: 10, inicio: 0, unidad: 'kcal', decimales: 0, auto: { velocidad: 40 } }],
      dibujo: v => juego4(v),
      lectura: v => lectura4(v),
      minimo: 3,
      // Se agarra el punto de la curva y se lo empuja: la manija mueve Q y el termómetro responde (o no, en la meseta).
      arrastres: [{ id: 'calor', etiqueta: 'punto de la curva: calor entregado', color: 'c-f',
        donde: v => { const g = Kit.piezas['quim-cocina'].geoCurva(juego4(v).datos, 1); return { x: g.X(v.q), y: g.Y(olla4(v.q).T) }; },
        mover: (pt, v) => { const g = Kit.piezas['quim-cocina'].geoCurva(juego4(v).datos, 1); return { q: (pt.x - g.x0) / (g.x1 - g.x0) * QMAX4 }; } }],
    },
    predice: {
      pregunta: 'En un vaso hay agua con cubitos de hielo que se están derritiendo. ¿Qué marca el termómetro mientras queda hielo?',
      datos: ['El hielo se funde a 0 °C', 'La cocina está a unos 18 °C'],
      voz: 'Piensa en lo que viste en la olla que hervía.',
      pieza: 'quim-cocina',
      opciones: [
        { id: 'c', texto: '0 °C todo el tiempo', correcta: true },
        { id: 'sube', texto: 'Va subiendo poco a poco mientras se derrite', error: 'MA6', siFuera: 'Entra calor de la cocina, cierto. Pero mientras queda hielo, ese calor se usa en fundirlo y no en calentar: el agua no sube de 0 °C mientras tenga hielo que fundir.' },
        { id: 'bajo', texto: 'Menos de 0 °C, porque el hielo está bajo cero', error: 'QM-BAJO-CERO', siFuera: 'El hielo puede estar bajo cero, sí, cuando sale del congelador. Pero mientras se funde con agua alrededor, el hielo y el agua quedan justo a 0 °C, su temperatura de fusión.' },
        { id: 'cocina', texto: 'La temperatura de la cocina, unos 18 °C', error: 'QM-T-COCINA', siFuera: 'El vaso irá hacia 18 °C, cierto, porque recibe calor de la cocina. Pero mientras quede hielo, ese calor se gasta en fundirlo; solo cuando ya no queda hielo empieza a subir.' },
      ],
      dibujo: coc([{ tipo: 'vaso', titulo: 'Agua con hielo', cubitos: 3, termometro: '?' }]),
      revelar: coc([{ tipo: 'vaso', titulo: 'Agua con hielo', cubitos: 3, termometro: '0 °C', colorT: 'd' }]),
      coincide: 'Coincide: mientras queda hielo, el calor funde y el termómetro se queda en 0 °C.',
      noCoincide: 'Mientras queda hielo, el calor se usa en fundir: el termómetro se queda en 0 °C.',
    },
    mira: {
      haz: ['Funde el último cubito', 'Compara los dos tramos', 'Compara con hervir', 'Pasa a kelvin y a °F'],
      pieza: 'quim-cocina',
      datos: coc([
        { tipo: 'vaso', titulo: '200 g de hielo en agua', cubitos: 3, termometro: '0 °C', colorT: 'd' },
        { tipo: 'curva', fila: 1, puntos: [[0, 0], [16, 0], [19.6, 18]], xmax: 22, ymin: 0, ymax: 25, xMarcas: [0, 8, 16], yMarcas: [0, 18], x: 'Q (kcal)', y: 'T (°C)', colorX: 'f', colorY: 'd', completa: false },
      ]).datos,
      voz: 'Separemos el calor tramo por tramo.',
      pasos: [
        // L y su 80 cal/g se dicen en la llave (lector en frío: «no dicen qué es L, ni que el 80 son cal por gramo»).
        { estado: { corte: 1 }, texto: 'Mientras queda hielo, el termómetro marca 0 °C, porque el calor funde el hielo en vez de calentar.',
          ecuacion: [Qf, ' = ', mR, ' · ', { llave: [Li], nota: 'calor latente: lo que pide cada gramo para fundirse', color: 'c-i' }, ' = ', vO('200 g'), ' · ', vI('80 cal/g'), ' = ', dR('16 000 cal'), ' = ', dR('16 kcal')] },
        { estado: { corte: 1 }, texto: 'Cuando ya no queda hielo, el calor vuelve a subir la temperatura: el agua pasa de 0 °C a 18 °C, y ese calor es sensible.', ecuacion: [Qf, ' = ', mR, ' · ', ceD, ' · ', dTi, ' = ', vO('200 g'), ' · ', vI('1 cal/(g·°C)'), ' · ', vD('18 °C'), ' = ', dR('3600 cal')] },
        { estado: { corte: 1 }, texto: 'Fundir el hielo pidió más de cuatro veces lo que pidió calentar el agua 18 °C. Por eso, en la curva, el tramo plano es más largo que el que sube.', ecuacion: [dR('16 000 cal'), ' contra ', dR('3600 cal')] },
        { estado: { corte: 1 }, texto: 'Hervir pide aún más: 540 cal por gramo, casi siete veces lo que pide fundir, porque en el vapor las moléculas quedan muy separadas unas de otras.', ecuacion: ['ebullición: ', Li, ' = ', vI('540 cal/g'), ';  fusión: ', Li, ' = ', vI('80 cal/g')] },
        { estado: { corte: 1 }, texto: 'Una variación en kelvin (K) es el mismo número que en °C; en grados Fahrenheit (°F) es 1,8 veces mayor.', ecuacion: ['ΔK = Δ°C = ', vD('18 K'), ';  Δ°F = 1,8 · 18 = ', vD('32,4 °F')] },
      ],
    },
    regla: {
      texto: 'Sin cambio de estado, el calor sube la temperatura y se llama calor sensible: depende de la masa, del calor específico y de cuánto sube. Durante un cambio de estado, como fundir o hervir, la temperatura no cambia aunque entre calor, porque ese calor se gasta en soltar las partículas unas de otras: es el calor latente.',
      // Cada fórmula en su línea (el separador '   ·   ' las parte; lector en frío: «Q = m·cₑ· ·ΔT Q =» y «m·L» abajo).
      ecuacion: [Qf, ' = ', mR, ' · ', { llave: [ceD], nota: 'calor específico', color: 'c-i' }, ' · ', dTi, '   ·   ', Qf, ' = ', mR, ' · ', { llave: [Li], nota: 'calor latente', color: 'c-i' }],
      // Sin repetir «Vale» (el lector pone «Vale si» delante; lector en frío: «Vale si Vale para…»).
      condicion: 'la sustancia es pura y la presión no cambia; si la presión baja, el agua hierve antes, como en Juliaca. Para leer un punto, K = °C + 273 y °F = 1,8 · °C + 32; para una variación no se suma nada.',
      voz: 'Antes de usar una fórmula, pregunta en qué tramo estás.',
    },
    mundo: MUNDO_CALOR,
    // Así se resuelve: el mismo tipo que «Ahora tú» con la misma semilla, pero otro caso (caso4(s, true)).
    resuelve: {
      pieza: 'quim-cocina',
      generar(s) {
        const c = caso4(s, true);
        if (c.tipo === 0) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: ['Piden el calor ', Qf, ` que calienta el ${c.x.nombre}, sin cambio de estado.`] },
            { tipo: 'datos', texto: [mR, ` = ${c.m} g, `, ceD, ` = ${f(c.x.ce)} cal/(g·°C) y `, dTi, ` = ${c.t1} − ${c.t0} = ${c.t1 - c.t0} °C.`] },
            { tipo: 'regla', texto: 'Como no hay cambio de estado, todo el calor sube la temperatura: es calor sensible, y depende de la masa, del calor específico y de cuánto sube.', ecuacion: [Qf, ' = ', mR, ' · ', ceD, ' · ', dTi] },
            { tipo: 'cuentas', texto: 'Multiplico los tres datos: la masa, lo que pide cada gramo por cada grado y los grados que sube.', ecuacion: [Qf, ' = ', vO(`${c.m}`), ' · ', vI(f(c.x.ce)), ' · ', vD(`${c.t1 - c.t0}`), ' = ', dR(`${f(c.q)} cal`)] },
            { tipo: 'sentido', texto: 'Unidades: g · cal/(g·°C) · °C deja calorías. Y con el doble de masa haría falta el doble de calor.' },
          ],
          respuesta: [dR(`${f(c.q)} cal`)],
        };
        if (c.tipo === 1) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: ['Piden el calor ', Qf, c.funde ? ' que funde todo el hielo.' : ' que vuelve vapor toda esa agua.'] },
            { tipo: 'datos', texto: c.funde ? 'El hielo ya está a 0 °C, así que no hay que calentarlo, solo fundirlo. Su calor latente de fusión es 80 cal/g.' : 'El agua ya hierve, así que no hay que calentarla, solo cambiarle el estado. Su calor latente de ebullición es 540 cal/g.' },
            { tipo: 'regla', texto: 'Durante un cambio de estado, la temperatura no cambia y cada gramo pide su calor latente.', ecuacion: [Qf, ' = ', mR, ' · ', Li] },
            { tipo: 'cuentas', texto: 'Multiplico la masa por el calor latente, porque cada gramo pide esas calorías para cambiar de estado.', ecuacion: [Qf, ' = ', vO(`${c.m}`), ' · ', vI(`${c.L}`), ' = ', dR(`${f(c.q)} cal`)] },
            { tipo: 'sentido', texto: 'Comprobación: aunque el termómetro no se mueva, el calor no es cero, porque se gasta en el cambio de estado.' },
          ],
          respuesta: [dR(`${f(c.q)} cal`)],
        };
        if (c.tipo === 2) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: 'Piden el calor de dos tramos: fundir el hielo y calentar el agua que queda.' },
            { tipo: 'regla', texto: 'Cada tramo lleva su fórmula: el que cambia de estado usa Q = m · L, y el que sube de temperatura usa Q = m · cₑ · ΔT.' },
            { tipo: 'cuentas', texto: 'Primero se funde el hielo a 0 °C, y después se sube la temperatura del agua.', ecuacion: [`${c.m} · 80 = ${f(c.q1)} cal;  `, vO(`${c.m}`), ' · ', vI('1'), ' · ', vD(`${c.t}`), ` = ${f(c.q2)} cal`] },
            { tipo: 'cuentas', texto: 'El calor total es la suma de los dos tramos.', ecuacion: [`${f(c.q1)} + ${f(c.q2)} = `, dR(`${f(c.q)} cal`)] },
            { tipo: 'sentido', texto: 'Comprobación: fundir pide más calor que calentar unos grados, y por eso el tramo plano de la curva es el más largo.' },
          ],
          respuesta: [dR(`${f(c.q)} cal`)],
        };
        if (c.tipo === 3) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: `Piden cuánto varió la temperatura, en ${c.aF ? '°F' : 'kelvin'}. Es una variación, no la lectura de un punto.` },
            { tipo: 'regla', texto: c.aF ? 'En una variación, Δ°F = 1,8 · Δ°C, sin sumar 32: el 32 solo corre el cero de la escala, y al restar dos lecturas ese corrimiento se cancela.' : 'En una variación, ΔK = Δ°C, sin sumar 273: el 273 solo corre el cero de la escala, y al restar dos lecturas se cancela.' },
            { tipo: 'cuentas', texto: 'Primero calculo la variación en °C, y después la paso a la otra escala.', ecuacion: [`Δ°C = ${c.t1} − (${c.t0}) = `, vD(`${c.d}`), ';  ', c.aF ? `Δ°F = 1,8 · ${c.d} = ` : 'ΔK = ', vD(c.aF ? `${f(1.8 * c.d)} °F` : `${c.d} K`)] },
            { tipo: 'sentido', texto: c.aF ? 'Comprobación: un °F es más chico que un °C, así que el número en °F tiene que salir mayor.' : 'Comprobación: un kelvin y un °C miden lo mismo, así que el número no cambia.' },
          ],
          respuesta: [vD(c.aF ? `${f(1.8 * c.d)} °F` : `${c.d} K`)],
        };
        return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: 'Piden la temperatura final del agua.' },
            { tipo: 'regla', texto: 'Primero se funde todo el hielo, sin que suba la temperatura, y el calor que sobra calienta el agua.' },
            { tipo: 'cuentas', texto: `Fundir pide ${c.m} · 80 = ${f(c.m * LF4)} cal, así que sobran ${f(c.q - c.m * LF4)} cal para calentar el agua.`, ecuacion: [dTi, ' = ', { frac: [`${f(c.q - c.m * LF4)}`, [vO(`${c.m}`), ' · ', vI('1')]] }, ' = ', vD(`${c.t} °C`)] },
            { tipo: 'sentido', texto: 'Comprobación: si el calor no alcanzara para fundir todo, quedaría hielo y el agua estaría a 0 °C.' },
          ],
          respuesta: [vD(`${c.t} °C`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'quim-cocina',
      voz: 'Decide primero si hay cambio de estado.',
      generar(s) {
        const c = caso4(s, false);
        let solucion;
        if (c.tipo === 0) solucion = { texto: 'No hay cambio de estado, así que todo el calor sube la temperatura: es calor sensible, y se multiplican la masa, cₑ y lo que sube la temperatura.', ecuacion: [Qf, ` = ${c.m} · ${f(c.x.ce)} · ${c.t1 - c.t0} = `, dR(`${f(c.q)} cal`)] };
        else if (c.tipo === 1) solucion = { texto: 'Hay un cambio de estado a temperatura fija, así que es calor latente: cada gramo pide sus calorías aunque el termómetro no se mueva.', ecuacion: [Qf, ` = ${c.m} · ${c.L} = `, dR(`${f(c.q)} cal`)] };
        else if (c.tipo === 2) solucion = { texto: 'Primero se funde y después se calienta: son dos tramos con fórmulas distintas, y el calor total es la suma de los dos.', ecuacion: [`${f(c.q1)} + ${f(c.q2)} = `, dR(`${f(c.q)} cal`)] };
        else if (c.tipo === 3) solucion = { texto: c.aF ? 'Es una variación, así que se multiplica por 1,8 sin sumar 32: el 32 solo corre el cero y se cancela al restar.' : 'Es una variación, y en kelvin vale lo mismo que en °C, porque un kelvin mide lo mismo que un grado Celsius.', ecuacion: [vD(c.aF ? `${f(1.8 * c.d)} °F` : `${c.d} K`)] };
        else solucion = { texto: 'Primero se funde todo el hielo, sin que suba la temperatura, y el calor que sobra calienta el agua desde 0 °C.', ecuacion: [vD(`${c.t} °C`)] };
        return { pregunta: c.pregunta, datos: c.datos, opciones: c.opciones, solucion };
      },
    },
  };

  // ---------- Idea 5: poca masa, muchísima energía (E = Δm · c²) ----------
  // Rehecha el 17 nov contra el contrato (docs/etapa2/propuesta-quimica.md, idea 5, con docs/etapa2/decisiones.md: solo
  // E = Δm · c²; la radiactividad y la vida media van aparte, en la idea 6). Primera pantalla: una balanza con un granito
  // de unos miligramos y una fila de balones de gas con la misma energía (quim-cocina, objetos de prueba). Un dibujo de
  // variables: Δm naranja (c-o), c² turquesa (c-i), E violeta (c-f), la energía de un balón verde (c-d, tercer dato) y el
  // número de balones en carmín (c-h: esta unidad no tiene ángulos, y el número no puede compartir el violeta de E en un
  // mismo problema). Cada magnitud conserva su color en todos los ejemplos, también cuando es la que se pide (corrección
  // del 17 nov, lector en frío: «Δm morado en la 13 y café en la 15»).
  // Las potencias de 10 van como potencias de la ecuación ({ sup }) y no con los superíndices de Unicode: la fuente de la
  // app no trae ⁰ ni ⁻ y «10⁻²⁷» salía desarmado (lector en frío). Lo hace potencias(), al final de la idea.
  // Valores de libro, con «unos»: un balón de gas de 10 kg da unos 4,6 × 10⁸ J al quemarse (unos 46 MJ por kg de gas);
  // H ≈ 1,0078 u y He-4 ≈ 4,0026 u; c = 3 × 10⁸ m/s (valor de academia; NIST: 299 792 458 m/s).
  // Cambia: la masa que desaparece · Permanece: un balón de gas como medida · Progresa: de unas decenas a miles de balones
  // · Se reserva: que el helio del Sol pesa menos que los cuatro hidrógenos (la predicción) · Debe verse: que unos
  // miligramos equivalen a cientos de balones.
  // Las cuentas las hace el motor de la escena materia-energia (MotorMateria.energia, masaDeEnergia y defectoMasa) con
  // c = 3 × 10⁸ m/s. Códigos: QM-MASA-IGUAL y QM-TODA-MASA (Taber y Riggs 2023, sin cifra, en el informe de materia),
  // QM-MAS-PESADO, QM-G-KG (no pasar a kg), QM-MC (c sin elevar), QM-C-KM (c en km/s), QM-MULTIPLICA (el inverso).
  const C2 = Motor.C * Motor.C, E_BALON = 4.6e8;
  const dmO = vO('Δm'), Ef = dR('E'), c2i = { sup: [vI('c'), '2'] };
  // La masa del control se redondea a su décima antes de calcular: la lectura muestra 1,1 mg y la cuenta usa 1,1 mg, no el
  // 1,08 que deja la animación a medio camino (lector en frío: «1,1 mg da 9,9 × 10¹⁰, no 9,7»).
  const mg1 = mg => Math.round(mg * 10) / 10;
  const balones5 = mg => Motor.energia(mg * 1e-6).E / E_BALON;
  const redondo = x => (x >= 100 ? Math.round(x / 10 ** (Math.floor(Math.log10(x)) - 2)) * 10 ** (Math.floor(Math.log10(x)) - 2) : Math.round(x));
  // Cada balón dibujado vale 100 y la caja punteada es la meta de 1000: lo dice el título de la fila (lector en frío:
  // «hay 20 balones dibujados y dice 211»).
  const juego5 = v => { const n = balones5(mg1(v.mg)); return coc([
    { tipo: 'balanza', titulo: 'Masa que desaparece', carga: 'pizca', pantalla: `${f(mg1(v.mg), 1)} mg`, color: 'o' },
    { tipo: 'balon', titulo: 'Un balón de gas', rotulos: [{ texto: 'unos 4,6 × 10⁸ J', color: 'd' }] },
    { tipo: 'balones', fila: 1, titulo: 'Cada balón dibujado vale 100; la caja punteada, 1000', valor: n, por: 100, total: 20, meta: 1000, color: 'h', rotulos: [{ texto: `unos ${f(redondo(n), 0)} balones`, color: 'h' }] },
  ]); };
  const lectura5 = v => [vO(`${f(mg1(v.mg), 1)} mg`), ' → ', dR(`${cien(Motor.energia(mg1(v.mg) * 1e-6).E)} J`), ': ', vH(`unos ${f(redondo(balones5(mg1(v.mg))), 0)} balones`), '.'];
  const DEF_E = ['E = ', dmO, ' · ', c2i];
  const DEF_C = 'c = 3 × 10⁸ m/s, la rapidez de la luz';
  const DEF_MG = '1 g = 1000 mg;  1 kg = 1000 g';
  const DEF_BALON = 'Un balón de gas de 10 kg da unos 4,6 × 10⁸ J al quemarse';
  const DEF_POT = 'Potencias de 10: al multiplicar, los exponentes se suman';
  // Tipo 0 a 4 (el caso del Así se resuelve sale de otra lista con la misma semilla).
  const MASAS5 = [[2, 'mg'], [5, 'mg'], [20, 'mg'], [50, 'mg'], [0.5, 'g'], [2, 'g']];
  const ENERGIAS5 = [9e10, 4.5e13, 1.8e12, 2.7e14, 9e13];
  // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q41): 4 × 1,00783 = 4,0313, masa de átomos enteros.
  const DEFECTOS5 = [{ texto: 'una reacción nuclear en el Sol', antes: 4.0313, despues: 4.0026, u: 'g' }, { texto: 'una reacción nuclear', antes: 2000, despues: 1998, u: 'g' },
    { texto: 'el combustible de un reactor nuclear', antes: 1000, despues: 999.1, u: 'g' }, { texto: 'una reacción nuclear', antes: 10, despues: 9.99, u: 'g' }];
  const aKg = (x, u) => (u === 'mg' ? x * 1e-6 : u === 'g' ? x * 1e-3 : x);
  function caso5(s, otro) {
    const tipo = s % 5, r = azar(s + (otro ? 900 : 0));
    if (tipo === 0) {
      const [x, u] = MASAS5[idx(s, MASAS5.length, otro)], kg = aKg(x, u), e = Motor.energia(kg);
      return { tipo, x, u, kg, e, datos: [DEF_E, DEF_C, DEF_MG],
        pregunta: ['En un proceso nuclear desaparecen ', vO(`${f(x)} ${u}`), ' de masa. ¿Cuánta energía se libera?'],
        opciones: opciones(e.E, [
          { id: 'sinkg', valor: x * C2, error: 'QM-G-KG', siFuera: `Multiplicaste por c², bien. Pero la masa va en kg, para que la energía salga en joules: ${f(x)} ${u} no son ${f(x)} kg, y por eso te sobran ceros.` },
          { id: 'sinc2', valor: e.errores.sinCuadrado, error: 'QM-MC', siFuera: 'Pasaste a kg, bien. Pero c va al cuadrado: se multiplica por 9 × 10¹⁶, no por 3 × 10⁸, y con c sola la energía sale muchísimo menor.' },
          { id: 'mil', valor: e.E * 1000, error: 'QM-G-KG', siFuera: 'Multiplicaste por c², bien. Pero en el paso a kg te sobra un factor 1000: revisa cuántos gramos tiene un kilogramo y cuántos miligramos, un gramo.' },
        ], v => `${cien(v)} J`) };
    }
    if (tipo === 1) {
      const E = ENERGIAS5[idx(s, ENERGIAS5.length, otro)], m = Motor.masaDeEnergia(E);
      return { tipo, E, m, datos: ['E = Δm · c²', DEF_C, '1 kg = 1000 g'],
        pregunta: ['Un proceso nuclear libera ', dR(`${cien(E)} J`), '. ¿Cuántos gramos de masa desaparecieron?'],
        opciones: opciones(m.g, [
          { id: 'kg', valor: m.kg, error: 'QM-G-KG', siFuera: 'Dividiste entre c², bien. Ese resultado está en kg, porque la energía estaba en joules; falta pasarlo a gramos, multiplicando por 1000.' },
          { id: 'sinc2', valor: m.errores.sinCuadrado * 1000, error: 'QM-MC', siFuera: 'Despejaste bien, pero dividiste entre c y no entre c². Como E = Δm · c², la masa es la energía entre c², o sea entre 9 × 10¹⁶.' },
          { id: 'mult', valor: Math.min(m.errores.multiplica, 1e40) * 1000, error: 'QM-MULTIPLICA', siFuera: 'Usaste c², bien, pero multiplicaste. Si E = Δm · c², para hallar la masa se hace al revés: se divide la energía entre c².' },
        ], v => `${cien(v)} g`) };
    }
    if (tipo === 2) {
      const x = DEFECTOS5[idx(s, DEFECTOS5.length, otro)], dmg = Math.round((x.antes - x.despues) * 1e6) / 1e6, kg = dmg / 1000, E = kg * C2;
      return { tipo, x, dmg, kg, E, datos: [['E = ', dmO, ' · ', c2i, ', con ', dmO, ': masa antes menos masa después'], DEF_C, '1 kg = 1000 g'],
        pregunta: [`En ${x.texto}, la masa pasa de ${f(x.antes, 4)} g a ${f(x.despues, 4)} g. ¿Cuánta energía se liberó?`],
        opciones: opciones(E, [
          { id: 'total', valor: x.antes / 1000 * C2, error: 'QM-TODA-MASA', siFuera: 'Usaste c², bien. Pero solo la masa que falta se vuelve energía; la que queda después sigue ahí como materia y no cuenta.' },
          { id: 'sinkg', valor: dmg * C2, error: 'QM-G-KG', siFuera: 'Restaste bien las masas. Pero falta pasar los gramos a kg, porque con c en m/s la masa tiene que ir en kg para que salgan joules.' },
          { id: 'sinc2', valor: kg * Motor.C, error: 'QM-MC', siFuera: 'La masa que falta está bien. Pero c va al cuadrado: se multiplica por 9 × 10¹⁶, no por 3 × 10⁸.' },
        ], v => `${cien(v)} J`) };
    }
    if (tipo === 3) {
      const mg = r.de([1, 2, 5, 10, 50]), e = Motor.energia(mg * 1e-6).E, n = e / E_BALON;
      return { tipo, mg, e, n, datos: [DEF_E, DEF_C, '1 kg = 1 000 000 mg', DEF_BALON],
        pregunta: ['Si desaparecen ', vO(`${mg} mg`), ' en un proceso nuclear, ¿a cuántos balones de gas equivale la energía que sale?'],
        opciones: opciones(redondo(n), [
          { id: 'g', valor: redondo(n * 1000), error: 'QM-G-KG', siFuera: 'La idea está bien: primero la energía y después los balones. Pero en el paso de mg a kg sobra un factor 1000; un mg es una millonésima de kg.' },
          { id: 'uno', valor: redondo(n / 1000), error: 'QM-G-KG', siFuera: 'La idea está bien: primero la energía y después los balones. Pero en el paso de mg a kg falta un factor 1000; un mg es una millonésima de kg.' },
        ], v => `Unos ${f(v, v < 1 ? 3 : 0)}`) };
    }
    if ((Math.floor(s / 5) + (otro ? 1 : 0)) % 2 === 0) {
      const mg = r.de([2, 4, 6, 8]), kg = mg * 1e-6, e = Motor.energia(kg);
      return { tipo, km: true, mg, kg, e, datos: ['E = Δm · c²', 'c = 300 000 km/s', '1 km = 1000 m', '1 kg = 1 000 000 mg'],
        pregunta: ['Desaparecen ', vO(`${mg} mg`), ' de masa en un proceso nuclear. ¿Cuántos joules salen?'],
        opciones: opciones(e.E, [
          { id: 'km', valor: e.errores.cEnKmPorS, error: 'QM-C-KM', siFuera: 'Pasaste la masa a kg, bien. Pero c tiene que estar en m/s, 3 × 10⁸ m/s, para que la energía salga en joules; en km/s queda un millón de veces menor.' },
          { id: 'sinkg', valor: mg * C2, error: 'QM-G-KG', siFuera: 'Pusiste bien c en m/s. Pero falta pasar los mg a kg: un mg es una millonésima de kg, y sin ese paso la energía sale un millón de veces mayor.' },
          { id: 'sinc2', valor: e.errores.sinCuadrado, error: 'QM-MC', siFuera: 'Las unidades están bien. Pero c va al cuadrado: se multiplica por 9 × 10¹⁶, no por 3 × 10⁸.' },
        ], v => `${cien(v)} J`) };
    }
    const kgU = r.de([1, 2, 5]), dmg = 0.9 * kgU, E = dmg / 1000 * C2;
    return { tipo, km: false, kgU, dmg, E, datos: ['E = Δm · c²', DEF_C, '1 kg = 1000 g'],
      pregunta: [`En un reactor nuclear se ${kgU === 1 ? 'usa' : 'usan'} ${kgU} kg de combustible y, al final, a lo que queda le faltan `, vO(`${f(dmg)} g`), '. ¿Cuánta energía salió?'],
      opciones: opciones(E, [
        { id: 'total', valor: kgU * C2, error: 'QM-TODA-MASA', siFuera: 'Usaste c², bien. Pero solo la masa que falta se vuelve energía, no todo el combustible: casi todo el combustible sigue ahí después.' },
        { id: 'sinkg', valor: dmg * C2, error: 'QM-G-KG', siFuera: 'Tomaste la masa que falta, bien. Pero hay que pasarla de gramos a kg antes de multiplicar, para que la energía salga en joules.' },
        { id: 'resta', valor: (kgU - dmg / 1000) * C2, error: 'QM-TODA-MASA', siFuera: 'Usaste c², bien. Pero esa es la masa que queda después; la energía sale solo de la que falta, que es mucho menor.' },
      ], v => `${cien(v)} J`) };
  }

  // Ejemplos resueltos de la idea 5: 5 por nivel. N1, un paso (E de 1 g y de 1 kg, Δm de una energía, c², mg a kg); N2,
  // dos pasos (mg a kg y por c², la masa que falta, el inverso en gramos, balones, c en km/s); N3, de examen (el Sol,
  // el balón que casi no pierde masa, la masa total como error, un gramo en balones, el reactor). Lo pedido va con «?».
  // Cuentas revisadas aparte (17 nov, script fuera del repo, cuentas-materia.py, que no usa este archivo ni el motor): 10⁻³·9·10¹⁶ =
  // 9·10¹³; 9·10¹⁶; 9·10¹⁰/9·10¹⁶ = 10⁻⁶ kg = 1 mg; (3·10⁸)² = 9·10¹⁶; 5 mg = 5·10⁻⁶ kg; 2·10⁻⁵·9·10¹⁶ = 1,8·10¹²;
  // 2000 − 1998 = 2 g, 2·10⁻³·9·10¹⁶ = 1,8·10¹⁴; 4,5·10¹³/9·10¹⁶ = 5·10⁻⁴ kg = 0,5 g; 9·10¹⁰/4,6·10⁸ ≈ 195,7;
  // 3·10⁵ km/s = 3·10⁸ m/s, 2·10⁻⁶·9·10¹⁶ = 1,8·10¹¹; 4,0313 − 4,0026 = 0,0287 g, 2,87·10⁻⁵·9·10¹⁶ ≈ 2,6·10¹²;
  // 4,6·10⁸/9·10¹⁶ ≈ 5,1·10⁻⁹ kg; 0,9 g → 8,1·10¹³ (no 9·10¹⁶); 9·10¹³/4,6·10⁸ ≈ 195 652; 0,0071 kg·9·10¹⁶ ≈ 6,4·10¹⁴.
  // Correcciones del 17 nov (lector en frío), rehechas con otro script fuera del repo (cuentas-corr.py, sin este archivo):
  // todas las respuestas que cambiaron de forma o de color dan lo mismo; ver rutinas/frio/quimica.materia-y-energia.md.
  const EJEMPLOS_MASA = [
    { nivel: 1, titulo: 'Un gramo que desaparece',
      enunciado: ['En un proceso nuclear desaparece ', vO('1 g'), ' de masa, o sea 0,001 kg. ¿Cuánta energía sale?'],
      datos: [DEF_E, 'c² = 9 × 10¹⁶ m²/s²'],
      solucion: [{ texto: ['Se multiplica la masa en kg por c².'], ecuacion: [Ef, ' = ', vO('0,001'), ' · ', vI('9 × 10¹⁶'), ' = ', dR('9 × 10¹³ J')] }],
      respuesta: [dR('9 × 10¹³ J')] },
    { nivel: 1, titulo: 'Un kilogramo entero',
      enunciado: ['Si desapareciera ', vO('1 kg'), ' de masa entero, ¿cuánta energía saldría?'],
      datos: [DEF_E, 'c² = 9 × 10¹⁶ m²/s²'],
      solucion: [{ texto: ['La masa ya está en kg, así que se multiplica directamente por c².'], ecuacion: [Ef, ' = ', vO('1'), ' · ', vI('9 × 10¹⁶'), ' = ', dR('9 × 10¹⁶ J')] }],
      respuesta: [dR('9 × 10¹⁶ J')] },
    { nivel: 1, titulo: 'De la energía a la masa',
      enunciado: ['Un proceso nuclear libera ', dR('9 × 10¹⁰ J'), '. ¿Cuántos kg de masa desaparecieron?'],
      datos: [DEF_E, 'c² = 9 × 10¹⁶ m²/s²'],
      solucion: [{ texto: ['Se despeja la masa, que es la energía dividida entre c².'], ecuacion: [dmO, ' = ', { frac: [dR('9 × 10¹⁰'), vI('9 × 10¹⁶')] }, ' = ', vO('10⁻⁶ kg'), ', un miligramo'] }],
      respuesta: [vO('10⁻⁶ kg'), ' = 1 mg'] },
    { nivel: 1, titulo: 'La luz al cuadrado',
      enunciado: 'La rapidez de la luz es c = 3 × 10⁸ m/s. ¿Cuánto vale c²?',
      datos: [DEF_C, 'Potencia de una potencia: (10⁸)² = 10¹⁶'],
      solucion: [{ texto: ['Se eleva al cuadrado el 3 y también la potencia de 10.'], ecuacion: [c2i, ' = (3 × 10⁸)² = 3² × (10⁸)² = ', vI('9 × 10¹⁶ m²/s²')] }],
      respuesta: [vI('9 × 10¹⁶ m²/s²')] },
    { nivel: 1, titulo: 'Miligramos a kilogramos',
      enunciado: ['¿Cuántos kilogramos son ', vO('5 mg'), '?'],
      datos: ['1 kg = 1 000 000 mg = 10⁶ mg'],
      solucion: [{ texto: ['Un millón de miligramos hacen un kilogramo, así que se divide entre 10⁶.'], ecuacion: [vO('5 mg'), ' ÷ 10⁶ = ', vO('5 × 10⁻⁶ kg')] }],
      respuesta: [vO('5 × 10⁻⁶ kg')] },
    { nivel: 2, titulo: 'Veinte miligramos',
      enunciado: ['En un proceso nuclear desaparecen ', vO('20 mg'), '. ¿Cuánta energía sale?'],
      datos: [DEF_E, DEF_C, '1 kg = 10⁶ mg', DEF_POT],
      figura: fig2([{ tipo: 'balanza', titulo: 'Masa que desaparece', carga: 'pizca', pantalla: '20 mg', color: 'o', rotulos: [{ texto: 'E = ?' }] }]),
      solucion: [
        { texto: ['Primero paso la masa a kg.'], ecuacion: [dmO, ' = 20 ÷ 10⁶ = ', vO('2 × 10⁻⁵ kg')] },
        { texto: ['Multiplico por c², que es (3 × 10⁸)², o sea 9 × 10¹⁶.'], ecuacion: [Ef, ' = ', vO('2 × 10⁻⁵'), ' · ', vI('9 × 10¹⁶'), ' = ', dR('1,8 × 10¹² J')] },
      ],
      respuesta: [dR('1,8 × 10¹² J')] },
    { nivel: 2, titulo: 'La masa que falta',
      enunciado: 'En una reacción nuclear, la masa pasa de 2000 g a 1998 g. ¿Cuánta energía se liberó?',
      datos: [['E = ', dmO, ' · ', c2i, ', con ', dmO, ': masa antes menos masa después'], DEF_C, '1 kg = 1000 g'],
      solucion: [
        { texto: ['Calculo la masa que falta y la paso a kg.'], ecuacion: [dmO, ' = 2000 − 1998 = 2 g = ', vO('0,002 kg')] },
        { texto: ['Multiplico por c², que es (3 × 10⁸)², o sea 9 × 10¹⁶.'], ecuacion: [Ef, ' = ', vO('0,002'), ' · ', vI('9 × 10¹⁶'), ' = ', dR('1,8 × 10¹⁴ J')] },
      ],
      respuesta: [dR('1,8 × 10¹⁴ J')] },
    { nivel: 2, titulo: 'Cuánta masa, en gramos',
      enunciado: ['Un reactor libera ', dR('4,5 × 10¹³ J'), '. ¿Cuántos gramos de masa desaparecieron?'],
      datos: [DEF_E, DEF_C, '1 kg = 1000 g', DEF_POT],
      solucion: [
        { texto: ['Primero c²: se eleva al cuadrado el 3 y también la potencia de 10.'], ecuacion: [c2i, ' = (3 × 10⁸)² = 3² × 10⁸ · 10⁸ = ', vI('9 × 10¹⁶')] },
        { texto: ['Después se despeja la masa, que sale en kg.'], ecuacion: [dmO, ' = ', { frac: [dR('4,5 × 10¹³'), vI('9 × 10¹⁶')] }, ' = ', vO('5 × 10⁻⁴ kg')] },
        { texto: ['Al final paso los kg a gramos.'], ecuacion: ['5 × 10⁻⁴ · 1000 = ', vO('0,5 g')] },
      ],
      respuesta: [vO('0,5 g')] },
    { nivel: 2, titulo: 'Un miligramo en balones',
      enunciado: ['Si desaparece 1 mg de masa, sale ', dR('9 × 10¹⁰ J'), '. ¿A cuántos balones de gas de cocina equivale?'],
      datos: [DEF_BALON],
      figura: fig2([{ tipo: 'balanza', titulo: 'Masa que desaparece', carga: 'pizca', pantalla: '1 mg', color: 'o' }, { tipo: 'balon', titulo: 'Un balón de gas', rotulos: [{ texto: 'unos 4,6 × 10⁸ J', color: 'd' }] }]),
      solucion: [
        { texto: ['Se divide la energía entre la de un balón.'], ecuacion: [{ frac: [dR('9 × 10¹⁰ J'), vD('4,6 × 10⁸ J')] }, ' ≈ ', vH('196')] },
        { texto: ['Son unos 196 balones, lo que una familia gasta en muchos años.'] },
      ],
      respuesta: [vH('Unos 196 balones')] },
    { nivel: 2, titulo: 'La luz en km/s',
      enunciado: ['Desaparecen ', vO('2 mg'), ' de masa. Si c = 300 000 km/s, ¿cuántos joules salen?'],
      datos: ['E = Δm · c²', '1 km = 1000 m', '1 kg = 10⁶ mg'],
      solucion: [
        { texto: ['Paso la masa a kg y c a m/s, para que la energía salga en joules.'], ecuacion: [vO('2 × 10⁻⁶ kg'), ';  ', vI('c'), ' = 300 000 · 1000 = 3 × 10⁸ m/s'] },
        { texto: ['Multiplico por c², que es (3 × 10⁸)², o sea 9 × 10¹⁶.'], ecuacion: [Ef, ' = ', vO('2 × 10⁻⁶'), ' · ', vI('9 × 10¹⁶'), ' = ', dR('1,8 × 10¹¹ J')] },
      ],
      respuesta: [dR('1,8 × 10¹¹ J')] },
    { nivel: 3, titulo: 'Lo que pierde el Sol',
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q41): son masas de átomos enteros, con sus electrones, no de núcleos.
      enunciado: 'En el Sol, 4,0313 g de hidrógeno forman 4,0026 g de helio, contando las masas de los átomos enteros. ¿Cuánta energía se libera?',
      datos: [['E = ', dmO, ' · ', c2i, ', con ', dmO, ': masa antes menos masa después'], DEF_C, '1 kg = 1000 g'],
      figura: fig2([{ tipo: 'balanza2', titulo: 'En el Sol', izq: { nucleos: ['H', 'H', 'H', 'H'] }, der: { nucleos: ['He'] }, inclina: 'izq', rotulos: [{ texto: 'E = ?' }] }]),
      solucion: [
        { texto: ['Calculo la masa que falta y la paso a kg.'], ecuacion: [dmO, ' = 4,0313 − 4,0026 = 0,0287 g = ', vO('2,87 × 10⁻⁵ kg')] },
        { texto: ['Multiplico por c², que es (3 × 10⁸)², o sea 9 × 10¹⁶.'], ecuacion: [Ef, ' = ', vO('2,87 × 10⁻⁵'), ' · ', vI('9 × 10¹⁶'), ' ≈ ', dR('2,6 × 10¹² J')] },
        { texto: ['Error típico: usar los 4,0313 g enteros, cuando solo la masa que falta se vuelve energía.'] },
      ],
      respuesta: [dR('Unos 2,6 × 10¹² J')] },
    { nivel: 3, titulo: 'El balón que casi no pierde',
      enunciado: ['Al quemarse, un balón de gas de 10 kg da unos ', vD('4,6 × 10⁸ J'), '. ¿Cuánta masa pierde el sistema? ¿Se nota en una balanza?'],
      datos: ['E = Δm · c²', DEF_C],
      solucion: [
        { texto: ['Se despeja la masa que falta con la energía del balón y c², que es (3 × 10⁸)², o sea 9 × 10¹⁶.'], ecuacion: [dmO, ' = ', { frac: [vD('4,6 × 10⁸'), vI('9 × 10¹⁶')] }, ' ≈ ', vO('5 × 10⁻⁹ kg')] },
        { texto: ['Son unas cinco millonésimas de gramo en 10 kg de gas, y ninguna balanza la nota.'] },
        { texto: ['Por eso, en un cambio químico, se dice que la masa se conserva.'] },
      ],
      respuesta: [vO('Unos 5 × 10⁻⁹ kg'), '; no se nota'] },
    { nivel: 3, titulo: 'No toda la masa',
      enunciado: ['En un reactor nuclear se usa 1 kg de combustible y, al final, a lo que queda le faltan ', vO('0,9 g'), '. ¿Cuánta energía salió?'],
      datos: ['E = Δm · c²', DEF_C, '1 kg = 1000 g'],
      solucion: [
        { texto: ['Solo la masa que falta se vuelve energía: 0,9 g = 9 × 10⁻⁴ kg.'] },
        { texto: ['Multiplico por c², que es (3 × 10⁸)², o sea 9 × 10¹⁶.'], ecuacion: [Ef, ' = ', vO('9 × 10⁻⁴'), ' · ', vI('9 × 10¹⁶'), ' = ', dR('8,1 × 10¹³ J')] },
        { texto: ['Error típico: usar 1 kg entero y obtener 9 × 10¹⁶ J, mil veces más.'] },
      ],
      respuesta: [dR('8,1 × 10¹³ J')] },
    { nivel: 3, titulo: 'Un gramo en balones',
      enunciado: ['¿A cuántos balones de gas de 10 kg equivale la energía de ', vO('1 g'), ' de masa que desaparece?'],
      datos: [DEF_E, DEF_C, '1 kg = 1000 g', DEF_POT, DEF_BALON],
      figura: fig2([{ tipo: 'balanza', titulo: 'Masa que desaparece', carga: 'pizca', pantalla: '1 g', color: 'o' }, { tipo: 'balon', titulo: 'Un balón de gas', rotulos: [{ texto: 'unos 4,6 × 10⁸ J', color: 'd' }] }]),
      solucion: [
        { texto: ['Paso la masa a kg y elevo c al cuadrado.'], ecuacion: [dmO, ' = 1 ÷ 1000 = ', vO('0,001 kg'), ';  ', c2i, ' = (3 × 10⁸)² = ', vI('9 × 10¹⁶')] },
        { texto: ['Calculo la energía que da ese gramo.'], ecuacion: [Ef, ' = ', vO('0,001'), ' · ', vI('9 × 10¹⁶'), ' = ', dR('9 × 10¹³ J')] },
        { texto: ['La divido entre la energía de un balón.'], ecuacion: [{ frac: [dR('9 × 10¹³'), vD('4,6 × 10⁸')] }, ' ≈ ', vH('195 652')] },
        { texto: ['Un solo gramo vale unos 200 000 balones de gas.'] },
      ],
      respuesta: [vH('Unos 200 000 balones')] },
    { nivel: 3, titulo: 'Un kilogramo de hidrógeno',
      enunciado: 'En el Sol, al formar helio, a cada kilogramo de hidrógeno le faltan unos 7,1 g. ¿Cuánta energía sale por cada kilogramo?',
      datos: ['E = Δm · c²', DEF_C, '1 kg = 1000 g'],
      solucion: [
        { texto: ['Calculo la masa que falta y la paso a kg.'], ecuacion: [dmO, ' = 7,1 g = ', vO('0,0071 kg')] },
        { texto: ['Multiplico por c², que es (3 × 10⁸)², o sea 9 × 10¹⁶.'], ecuacion: [Ef, ' = ', vO('0,0071'), ' · ', vI('9 × 10¹⁶'), ' ≈ ', dR('6,4 × 10¹⁴ J')] },
        { texto: ['Es la energía que darían más de un millón de balones de gas.'] },
      ],
      respuesta: [dR('Unos 6,4 × 10¹⁴ J')] },
  ];

  // Potencias de 10 escritas con superíndices de Unicode («10⁻⁶») → potencias de la ecuación ({ sup: ['10', '−6'] }).
  // Dentro de una variable con color, la base y el exponente quedan del mismo color y la unidad sigue en tinta.
  const SUP_A = { '⁻': '−', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
  const RE_POT = /10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/;
  // En los textos con tope corto (siFuera, pasos de Mira, lecturas, tarjetas) solo se cambian los exponentes con ⁰ o ⁻,
  // los que la fuente no trae: una potencia de la ecuación se cuenta como «elevado a» y suma palabras.
  const MALO = /10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁻⁰][⁻⁰¹²³⁴⁵⁶⁷⁸⁹]*/;
  const potCorto = x => (typeof x === 'string' ? (MALO.test(x) ? potencias(x) : x) : Array.isArray(x) ? x.map(potCorto)
    : x && typeof x === 'object' && 'v' in x ? (MALO.test(x.t) ? potencias(x) : x) : x);
  const deSup = x => [...x].map(c => SUP_A[c]).join('');
  function trozosPot(t, envolver) {
    const out = [];
    let resto = String(t), m;
    while ((m = resto.match(RE_POT))) {
      const antes = resto.slice(0, m.index);
      out.push({ sup: [envolver(`${antes}10`), envolver(deSup(m[1]))] });
      resto = resto.slice(m.index + m[0].length);
    }
    if (resto) out.push(resto);
    return out;
  }
  function potencias(x) {
    if (x === null || x === undefined || typeof x === 'number') return x;
    if (typeof x === 'string') return RE_POT.test(x) ? trozosPot(x, String) : x;
    if (Array.isArray(x)) return x.map(potencias);
    if (typeof x !== 'object') return x;
    if ('v' in x) return RE_POT.test(x.t) ? trozosPot(x.t, t => ({ v: x.v, t })) : x;
    const y = {};
    for (const [k, v] of Object.entries(x)) y[k] = ['nota', 'llave', 'frac', 'sup', 'raiz', 'par', 'abs', 'tacha', 'vec'].includes(k) ? potencias(v) : v;
    return y;
  }
  const potCaso = c => Object.assign({}, c, ...['enunciado', 'pregunta', 'datos', 'respuesta'].filter(k => k in c).map(k => ({ [k]: potencias(c[k]) })),
    c.pasos ? { pasos: c.pasos.map(p => Object.assign({}, p, { texto: potencias(p.texto), ecuacion: p.ecuacion && potencias(p.ecuacion) })) } : {},
    c.solucion ? { solucion: Array.isArray(c.solucion) ? c.solucion.map(p => Object.assign({}, p, { texto: potencias(p.texto), ecuacion: p.ecuacion && potencias(p.ecuacion) }))
      : Object.assign({}, c.solucion, { texto: potencias(c.solucion.texto), ecuacion: c.solucion.ecuacion && potencias(c.solucion.ecuacion) }) } : {},
    c.opciones ? { opciones: c.opciones.map(o => Object.assign({}, o, { texto: potencias(o.texto), siFuera: o.siFuera && potCorto(o.siFuera) })) } : {});

  // «En el mundo» de la idea 5 (29 nov; docs/teoria.md, 4k): el róver Perseverance y su MMRTG. NASA y JPL: 4,8 kg de
  // dióxido de plutonio (sobre todo plutonio-238), unos 2000 W de calor al inicio y unos 110 W de electricidad; el calor
  // que sobra calienta el róver en las noches de Marte; se espera que funcione al menos 14 años. Las cuentas las hace el
  // código (M5M): en un año, 2000 W · 3,156 × 10⁷ s ≈ 6,3 × 10¹⁰ J, y Δm = E/c² ≈ 7 × 10⁻⁷ kg (0,7 mg). La pregunta va a la
  // batería de un celular, química. Sin el Sol, el helio ni «un poquito menos» (Predice) y sin la misión (5,2 mg).
  const M5M = (() => { const P = 2000, s = 365.25 * 24 * 3600, E = P * s, dm = E / 9e16; return { E, dm }; })();
  const cien5 = x => { const e = Math.floor(Math.log10(x)), m = x / 10 ** e; return `${f(Math.round(m * 10) / 10)} × 10${String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`; };
  // Revisión del Escribidor Escribano (28 nov): el cierre decía que, por faltar menos de un miligramo al año, «unos kilos
  // de combustible bastan… durante unos 14 años». Ese «por eso» no se sostiene: lo que dura el combustible lo decide la
  // vida media del plutonio-238 (unos 88 años), no la masa que se lleva la energía, y cada año se desintegran decenas de
  // gramos de plutonio que siguen ahí como uranio. Ahora cierra comparando la masa que falta con un grano de arroz (unos
  // 20 a 30 mg), que es lo que la regla explica. Los 14 años quedan en la fuente.
  const MUNDO_MASA = {
    hecho: 'El róver Perseverance funciona con unos kilos de plutonio',
    parrafos: [
      'El róver Perseverance recorre Marte desde 2021, y su energía no sale de paneles solares, sino de 4,8 kg de dióxido de plutonio. Sus átomos de plutonio-238 cambian solos de elemento, y al empezar la misión soltaban unos 2000\u00a0W de calor, que daban unos 110\u00a0W de electricidad y abrigan al róver en las noches marcianas.',
      [`Como el combustible suelta energía todo el tiempo, su masa baja un poco. En un año, 2000\u00a0W dan unos ${cien5(M5M.E)} J, y la masa que falta es esa energía entre c²:`,
        { linea: [dmO, ' = ', { frac: [Ef, c2i] }] },
        { linea: [dmO, ' = ', { frac: [dR(`${cien5(M5M.E)} J`), vI('9 × 10¹⁶ m²/s²')] }] },
        { linea: [dmO, ' ≈ ', vO(`${cien5(M5M.dm)} kg`)] },
        'Es menos de un miligramo por año: la energía de un año entero sale de menos masa que la de un grano de arroz.'],
    ],
    pregunta: {
      texto: 'La batería de un celular también entrega energía al descargarse, aunque por una reacción química. ¿Qué pasa con su masa mientras se descarga?',
      opciones: [
        // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): las potencias son de comienzo de misión y bajan con
        // los años; «ninguna balanza» pasa a «una balanza corriente».
        { id: 'c', texto: 'Baja, pero tan poco que una balanza corriente no lo nota', correcta: true },
        { id: 'nuclear', texto: 'No cambia: solo pierde masa un cambio nuclear', error: 'QM-SOLO-NUCLEAR',
          siFuera: 'Es cierto que la masa que falta se nota en un cambio nuclear, porque sale muchísima energía. Pero la regla vale para todo sistema que suelta energía: en la batería también falta masa, solo que es diminuta.' },
        { id: 'gramos', texto: 'Baja varios gramos, porque se gasta el material de adentro', error: 'QM-MASA-MATERIAL',
          siFuera: 'El material de adentro sí cambia, cierto, porque es una reacción química. Pero sus átomos se quedan en la batería; solo falta la masa que se llevó la energía, que es esa energía entre c², mucho menos que un gramo.' },
      ],
      porque: 'Toda energía que sale se lleva masa: la masa que falta es la energía entre c². Una batería suelta tan poca energía, comparada con c², que la masa que le falta no se nota en una balanza corriente.',
    },
    fuente: 'Perseverance: NASA/JPL, Mars 2020 Press Kit (4,8 kg de dióxido de plutonio; 2000 W de calor y 110 W eléctricos al inicio).',
  };
  const energia = {
    id: 'masa-energia',
    titulo: 'Poca masa, muchísima energía',
    pregunta: '¿De dónde sale la enorme energía de lo nuclear?',
    temas: ['Equivalencia masa-energía'],
    pieza: 'quim-cocina',
    actividad: 'Hacer desaparecer unos miligramos y contar a cuántos balones de gas equivalen.',
    aprendizaje: 'Cuando un proceso nuclear libera energía, lo que queda pesa un poco menos: E = Δm·c². Un gramo equivale a unos 200 000 balones.',
    ejemplos: EJEMPLOS_MASA,
    // Lee: Einstein, químico contra nuclear, las unidades y qué mirar. No dice que el sistema pierde masa al soltar
    // energía (es la predicción) ni da la fórmula.
    lee: {
      tarjetas: [
        { titulo: 'Masa y energía', texto: 'En 1905, Einstein propuso que la masa y la energía están ligadas, y que en esa relación entra la rapidez de la luz, c: unos 300 000 km por segundo, 3 × 10⁸ m/s. La energía se mide en joules (J).' },
        { titulo: 'Químico y nuclear', texto: 'Al quemar el gas de un balón, los átomos se reordenan: es un cambio químico. En el Sol, núcleos de hidrógeno (el núcleo es el centro del átomo) se unen y forman helio: es la fusión nuclear. Los dos sueltan energía, pero no la misma.',
          pieza: 'quim-cocina', dibujo: coc([{ tipo: 'balon', titulo: 'Un balón de gas', rotulos: [{ texto: 'unos 4,6 × 10⁸ J', color: 'd' }] }]) },
        { titulo: 'Números muy grandes y muy chicos', texto: 'Un miligramo (mg) es la milésima parte de un gramo, y un kilogramo tiene un millón de miligramos. Para escribir números muy grandes se usan potencias de 10: 10⁸ es un 1 seguido de ocho ceros.' },
        { titulo: 'Qué mirar', texto: 'En el juego, una masa diminuta desaparece en un proceso nuclear. Cada balón dibujado vale por cien balones de gas: mira cuántos hacen falta para igualar esa energía.' },
      ],
    },
    juega: {
      pieza: 'quim-cocina',
      consigna: 'Un balón de gas de 10 kg da unos 4,6 × 10⁸ J al quemarse. Aquí, en cambio, solo desaparecen unos miligramos.',
      mision: {
        texto: 'Encuentra la menor masa que, al desaparecer, da tanta energía como 1000 balones.',
        // Lo comprueba el motor (MotorMateria.energia) con c = 3 × 10⁸ m/s: la menor masa de la grilla que llega a 1000.
        logrado: v => balones5(v.mg) >= 1000 && balones5(v.mg - 0.1) < 1000,
        bien: 'Listo: unos 5,2 mg bastan para mil balones de gas.',
      },
      voz: 'Mira cuántos balones vale cada miligramo.',
      leyenda: [
        { s: dmO, t: 'masa que desaparece' },
        { s: Ef, t: 'energía que sale de esa masa' },
        { s: vD('un balón'), t: 'la energía de un balón, para comparar' },
        { s: vH('balones'), t: 'a cuántos balones equivale E' },
        { s: 'mg', t: 'miligramo: milésima de gramo' },
        { s: 'J', t: 'joule, unidad de energía' },
        { s: '× 10⁸', t: 'por cien millones' },
      ],
      controles: [{ id: 'mg', etiqueta: 'Masa que desaparece, Δm', color: 'c-o', min: 0.1, max: 10, paso: 0.1, inicio: 0.5, unidad: 'mg', decimales: 1, auto: { velocidad: 1, modo: 'rebota' } }],
      dibujo: v => juego5(v),
      lectura: v => lectura5(v),
      minimo: 3,
    },
    predice: {
      pregunta: 'En el Sol, cuatro núcleos de hidrógeno se juntan y forman uno de helio, y sale mucha luz y calor. ¿Cuánto pesa el helio que se formó, comparado con los cuatro hidrógenos?',
      voz: 'Piensa de dónde sale la luz del Sol.',
      pieza: 'quim-cocina',
      opciones: [
        { id: 'c', texto: 'Un poquito menos', correcta: true },
        { id: 'igual', texto: 'Exactamente lo mismo: la masa siempre se conserva', error: 'QM-MASA-IGUAL', siFuera: 'En un cambio químico, eso es casi exacto, porque la energía que sale es poca. Pero en uno nuclear sale tanta energía que se lleva una parte medible de la masa.' },
        { id: 'nada', texto: 'Nada: toda la masa se volvió luz', error: 'QM-TODA-MASA', siFuera: 'Sale masa como luz, bien. Pero es solo un poquito: casi toda la masa de los cuatro hidrógenos queda en el núcleo de helio que se formó.' },
        { id: 'mas', texto: 'Más, porque el helio es un núcleo más grande', error: 'QM-MAS-PESADO', siFuera: 'El helio es más grande que cada hidrógeno, cierto. Pero se compara con los cuatro juntos, y tiene un poco menos de masa que ellos, porque una parte salió como luz y calor.' },
      ],
      dibujo: coc([{ tipo: 'balanza2', titulo: 'En el Sol', izq: { nucleos: ['H', 'H', 'H', 'H'] }, der: { nucleos: ['He'] }, inclina: 'duda' }]),
      revelar: coc([{ tipo: 'balanza2', titulo: 'En el Sol', izq: { nucleos: ['H', 'H', 'H', 'H'] }, der: { nucleos: ['He'] }, inclina: 'izq',
        rotulos: [{ texto: 'átomos: 4,0313 u contra 4,0026 u' }] }]),
      coincide: 'Coincide: el helio pesa cerca de 0,7 % menos. Esa masa salió como luz y calor.',
      noCoincide: 'El helio pesa un poquito menos, cerca de 0,7 %: esa masa salió como luz y calor.',
    },
    mira: {
      haz: ['Busca la masa que falta', 'Vuelve energía esa masa', 'Prueba con 1 kg de hidrógeno', 'Prueba con un balón de gas', 'Pregunta a la balanza'],
      pieza: 'quim-cocina',
      datos: coc([{ tipo: 'balanza2', titulo: 'En el Sol', izq: { nucleos: ['H', 'H', 'H', 'H'] }, der: { nucleos: ['He'] }, inclina: 'izq',
        rotulos: [{ texto: 'átomos: 4,0313 u contra 4,0026 u', desde: 1 }, { texto: 'Δm = 0,0287 u', color: 'o', desde: 2 }] }]).datos,
      voz: 'Sigamos la masa que falta.',
      pasos: [
        // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q41): las masas son de átomos enteros, no de núcleos.
        { estado: { corte: 1 }, texto: 'Si se pesan los átomos enteros, con sus electrones, cuatro hidrógenos tienen unos 4,0313 u, y un helio, unos 4,0026 u.', ecuacion: ['u: unidad de masa para átomos, unos 1,66 × 10⁻²⁷ kg'] },
        { estado: { corte: 2 }, texto: 'Después falta un poco de masa: 0,0287 u, cerca del 0,7 % de lo que había.', ecuacion: [dmO, ' = 4,0313 − 4,0026 = 0,0287 u'] },
        { estado: { corte: 2 }, texto: 'Esa masa que falta salió del Sol como luz y calor: la energía es la masa que falta por c².', ecuacion: [Ef, ' = ', dmO, ' · ', c2i] },
        { estado: { corte: 2 }, texto: 'Si se usa 1 kg de hidrógeno, faltan unos 7 g, y salen unos 6,4 × 10¹⁴ J.', ecuacion: [Ef, ' = 0,0071 · 9 × 10¹⁶ ≈ 6,4 × 10¹⁴ J'] },
        { estado: { corte: 2 }, texto: 'Un balón de gas que arde da unos 4,6 × 10⁸ J. Al dividir esa energía entre c², la masa que pierde sale diminuta, porque c² es enorme.', ecuacion: [dmO, ' = ', { frac: [Ef, c2i] }, ' ≈ 5 × 10⁻⁹ kg'] },
        { estado: { corte: 2 }, texto: 'En un cambio químico, ninguna balanza nota esa masa; en uno nuclear sí se puede medir, porque la energía que sale es millones de veces mayor.' },
      ],
    },
    regla: {
      texto: 'Cuando un sistema suelta energía, su masa baja un poco: lo que queda tiene menos masa que lo de antes. La energía que sale es esa masa que falta multiplicada por la rapidez de la luz al cuadrado, un número enorme; por eso unos miligramos dan muchísima energía.',
      ecuacion: [Ef, ' = ', { llave: [dmO], nota: 'masa que falta', color: 'c-o' }, ' · ', { llave: [c2i], nota: 'c = 3 × 10⁸ m/s', color: 'c-i' }],
      condicion: 'Δm es la masa de antes menos la de después, en kilogramos, y no la masa total; así, la energía E sale en joules. Con la masa entera, o en gramos, la energía sale demasiado grande.',
      voz: 'La masa no se vuelve energía entera: solo la diferencia.',
    },
    mundo: MUNDO_MASA,
    // Así se resuelve: el mismo tipo que «Ahora tú» con la misma semilla, pero otro caso (caso5(s, true)).
    resuelve: {
      pieza: 'quim-cocina',
      generar(s) {
        const c = caso5(s, true);
        const sentido = 'Unidades: kg · m²/s² es un joule. Y sale un número enorme porque c² es enorme.';
        if (c.tipo === 0) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: ['Piden la energía ', Ef, ' que sale cuando desaparece esa masa.'] },
            { tipo: 'datos', texto: [`La masa, ${f(c.x)} ${c.u}, se pasa a kilogramos, porque c está en m/s y así la energía sale en joules.`], ecuacion: [dmO, ` = ${f(c.x)} ${c.u} = `, vO(`${cien(c.kg)} kg`)] },
            { tipo: 'regla', texto: 'La energía es la masa que falta multiplicada por c², la rapidez de la luz al cuadrado.', ecuacion: [Ef, ' = ', dmO, ' · ', c2i, ', con c² = (3 × 10⁸)² = 9 × 10¹⁶ m²/s²'] },
            { tipo: 'cuentas', texto: 'Multiplico la masa en kg por c².', ecuacion: [Ef, ' = ', vO(cien(c.kg)), ' · ', vI('9 × 10¹⁶'), ' = ', dR(`${cien(c.e.E)} J`)] },
            { tipo: 'sentido', texto: sentido },
          ],
          respuesta: [dR(`${cien(c.e.E)} J`)],
        };
        if (c.tipo === 1) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: 'Piden la masa que desapareció, en gramos.' },
            { tipo: 'regla', texto: 'De E = Δm · c² se despeja la masa: la energía entre c², con c² = (3 × 10⁸)² = 9 × 10¹⁶.', ecuacion: [dmO, ' = ', { frac: [Ef, c2i] }] },
            { tipo: 'cuentas', texto: 'Divido la energía entre c², y después paso los kg a gramos.', ecuacion: [dmO, ' = ', { frac: [dR(cien(c.E)), vI('9 × 10¹⁶')] }, ` = ${cien(c.m.kg)} kg = `, vO(`${cien(c.m.g)} g`)] },
            { tipo: 'sentido', texto: 'Comprobación: de vuelta, la masa en kg por 9 × 10¹⁶ da la energía que dice el enunciado.' },
          ],
          respuesta: [vO(`${cien(c.m.g)} g`)],
        };
        if (c.tipo === 2) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: ['Piden la energía ', Ef, ' que salió.'] },
            { tipo: 'datos', texto: 'Solo la masa que falta se vuelve energía, y es la de antes menos la de después.', ecuacion: [dmO, ` = ${f(c.x.antes, 4)} − ${f(c.x.despues, 4)} = ${f(c.dmg, 4)} g = `, vO(`${cien(c.kg)} kg`)] },
            { tipo: 'regla', texto: 'La energía es la masa que falta multiplicada por c², la rapidez de la luz al cuadrado.', ecuacion: [Ef, ' = ', dmO, ' · ', c2i] },
            { tipo: 'cuentas', texto: 'Multiplico la masa que falta, en kg, por c².', ecuacion: [Ef, ' = ', vO(cien(c.kg)), ' · ', vI('9 × 10¹⁶'), ' = ', dR(`${cien(c.E)} J`)] },
            { tipo: 'sentido', texto: 'Comprobación: con la masa total saldría muchísimo más energía, pero casi toda esa masa sigue ahí después: solo la diferencia se fue como energía.' },
          ],
          respuesta: [dR(`${cien(c.E)} J`)],
        };
        if (c.tipo === 3) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: 'Piden cuántos balones de gas dan la misma energía.' },
            { tipo: 'regla', texto: 'Primero calculo la energía con E = Δm · c² y la masa en kg. Después veo cuántas veces cabe ahí la energía de un balón.' },
            { tipo: 'cuentas', texto: `Paso ${c.mg} mg a kg, que dan ${cien(c.mg * 1e-6)} kg, y divido la energía entre la de un balón.`, ecuacion: [Ef, ` = ${cien(c.mg * 1e-6)} · 9 × 10¹⁶ = `, dR(`${cien(c.e)} J`), ';  ', { frac: [dR(cien(c.e)), vD('4,6 × 10⁸')] }, ' ≈ ', vH(f(redondo(c.n), 0))] },
            { tipo: 'sentido', texto: 'Comprobación: unos pocos miligramos valen cientos o miles de balones, como se vio en el juego.' },
          ],
          respuesta: [vH(`Unos ${f(redondo(c.n), 0)} balones`)],
        };
        if (c.km) return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: ['Piden la energía ', Ef, ' en joules.'] },
            { tipo: 'datos', texto: 'Para que la energía salga en joules, la masa va en kg y c va en m/s.', ecuacion: [vO(`${cien(c.kg)} kg`), ';  ', vI('c'), ' = 300 000 · 1000 = 3 × 10⁸ m/s'] },
            { tipo: 'regla', texto: 'La energía es la masa que falta multiplicada por c², la rapidez de la luz al cuadrado.', ecuacion: [Ef, ' = ', dmO, ' · ', c2i] },
            { tipo: 'cuentas', texto: 'Multiplico la masa en kg por c².', ecuacion: [Ef, ' = ', vO(cien(c.kg)), ' · ', vI('9 × 10¹⁶'), ' = ', dR(`${cien(c.e.E)} J`)] },
            { tipo: 'sentido', texto: 'Comprobación: con c en km/s, el resultado sale un millón de veces menor, porque c² quedaría 1000 · 1000 veces más chico.' },
          ],
          respuesta: [dR(`${cien(c.e.E)} J`)],
        };
        return {
          enunciado: c.pregunta, datos: c.datos,
          pasos: [
            { tipo: 'pide', texto: ['Piden la energía ', Ef, ' que salió del reactor.'] },
            { tipo: 'datos', texto: `Solo cuenta la masa que falta, ${f(c.dmg)} g, no los ${c.kgU} kg de combustible.`, ecuacion: [dmO, ` = ${f(c.dmg)} g = `, vO(`${cien(c.dmg / 1000)} kg`)] },
            { tipo: 'regla', texto: 'La energía es la masa que falta multiplicada por c², la rapidez de la luz al cuadrado.', ecuacion: [Ef, ' = ', dmO, ' · ', c2i] },
            { tipo: 'cuentas', texto: 'Multiplico la masa que falta, en kg, por c².', ecuacion: [Ef, ' = ', vO(cien(c.dmg / 1000)), ' · ', vI('9 × 10¹⁶'), ' = ', dR(`${cien(c.E)} J`)] },
            { tipo: 'sentido', texto: 'Comprobación: con el combustible entero saldría unas mil veces más energía.' },
          ],
          respuesta: [dR(`${cien(c.E)} J`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'quim-cocina',
      voz: 'Pasa la masa a kilogramos primero.',
      generar(s) {
        const c = caso5(s, false);
        let solucion;
        if (c.tipo === 0) solucion = { texto: `La masa, ${f(c.x)} ${c.u}, son ${cien(c.kg)} kg, y se multiplica por c². La masa va en kg para que la energía salga en joules.`, ecuacion: [Ef, ` = ${cien(c.kg)} · 9 × 10¹⁶ = `, dR(`${cien(c.e.E)} J`)] };
        else if (c.tipo === 1) solucion = { texto: 'Como E = Δm · c², se divide la energía entre c². El resultado sale en kg, y se pasa a gramos.', ecuacion: [vO(`${cien(c.m.g)} g`)] };
        else if (c.tipo === 2) solucion = { texto: 'Solo cuenta la masa que falta, la de antes menos la de después: se pasa a kg y se multiplica por c².', ecuacion: [Ef, ` = ${cien(c.kg)} · 9 × 10¹⁶ = `, dR(`${cien(c.E)} J`)] };
        else if (c.tipo === 3) solucion = { texto: 'Se calcula la energía con E = Δm · c² y la masa en kg. Después se divide entre la energía de un balón, para saber cuántas veces cabe.', ecuacion: [vH(`Unos ${f(redondo(c.n), 0)}`)] };
        else if (c.km) solucion = { texto: 'La masa va en kg y c en m/s, o sea 3 × 10⁸ m/s; con c en km/s, la energía no saldría en joules.', ecuacion: [Ef, ` = ${cien(c.kg)} · 9 × 10¹⁶ = `, dR(`${cien(c.e.E)} J`)] };
        else solucion = { texto: 'Solo cuenta la masa que falta, no todo el combustible, que casi entero sigue ahí: se pasa a kg y se multiplica por c².', ecuacion: [dR(`${cien(c.E)} J`)] };
        return { pregunta: c.pregunta, datos: c.datos, opciones: c.opciones, solucion };
      },
    },
  };

  // Las potencias de 10 de toda la idea, como potencias de la ecuación (ver potencias()).
  energia.ejemplos = EJEMPLOS_MASA.map(potCaso);
  for (const t of energia.lee.tarjetas) t.texto = potCorto(t.texto);
  energia.juega.consigna = potCorto(energia.juega.consigna);
  energia.juega.lectura = v => potCorto(lectura5(v));
  energia.mira.pasos = energia.mira.pasos.map(p => Object.assign({}, p, { texto: potCorto(p.texto), ecuacion: p.ecuacion && potencias(p.ecuacion) }));
  energia.regla.ecuacion = potencias(energia.regla.ecuacion);
  for (const m of ['resuelve', 'ahoraTu']) { const g = energia[m].generar; energia[m].generar = s => potCaso(g(s)); }

  // ---------- Idea 6: la mitad cada cierto tiempo (vida media) ----------
  // Pedido de Gerson en la mesa de revisión (17 nov, docs/etapa2/decisiones.md, «Cambios posteriores»): la vida media
  // vuelve a la unidad como idea propia, con el hueso de C-14 que la idea 3 ya mostró. Sin partículas subatómicas: los
  // átomos de carbono-14 se cuentan en la lupa, no se desarman (ni protones ni neutrones, ni alfa ni beta; tampoco la
  // palabra «isótopo», que el glosario del curso define con neutrones en estructura atómica).
  // Primera pantalla: el hueso de una llama en un museo (quim-vasos, objeto de prueba), con su lupa de 16 átomos de C-14.
  // Cambia: los años que pasan · Permanece: el hueso al morir, a la izquierda, con sus 16 átomos · Progresa: los átomos de
  // C-14 que pasan a N-14 · Se reserva: la segunda vida media (es la predicción: el juego llega solo hasta 5730 años) ·
  // Debe verse: en una vida media se va la mitad, y después la mitad de lo que queda.
  // Un dibujo es de partículas o de variables, nunca de los dos: el hueso y su lupa van con la paleta de elementos (C y N,
  // un par que sí se distingue: Elementos.VISTAS), y la curva de masa de los ejemplos y de «Ahora tú» va en quim-cocina con
  // los colores de variable. Colores (un color por magnitud en toda la unidad): la masa y lo que queda o se desintegró de
  // la sustancia radiactiva (m, m₀, átomos, fracción o porcentaje), naranja, como la masa de las ideas 2 a 5; el tiempo que
  // pasa (t), turquesa; la vida media (t₁/₂), violeta; las vidas medias que caben (n), carmín, como las cuentas de la
  // idea 5. Letras: t₁/₂ es la de los libros de academia; n no choca con nada en la unidad.
  // Vidas medias de libro, con «unos» y sin fuente (molde §4): carbono-14 unos 5730 años (el valor de los libros y los
  // exámenes; NUBASE2020 da 5700 ± 30), cobalto-60 unos 5,3 años, cesio-137 unos 30, estroncio-90 unos 29, yodo-131 unos
  // 8 días, fósforo-32 unos 14 días y tecnecio-99m unas 6 horas. Masas creíbles (contrato, punto 10): en gramos solo las
  // fuentes grandes que existen (cobalto de una planta que irradia alimentos, cesio de un equipo de radioterapia,
  // estroncio de un generador de faro); lo de hospital y el carbono-14 de un hueso van en fracción o porcentaje.
  // La cuenta la hace el motor de la escena materia-energia (MotorMateria.desintegracion y atomosQueQuedan; regla 1).
  // Códigos (hipótesis, docs/investigacion/cinetica-ideas-erroneas.md, «Vida media»; los AQ-vm-* son los de
  // conversiones-quimica y de la plantilla vida-media): AQ-vm-lineal (se pierde lo mismo cada vida media: en dos se acaba),
  // AQ-vm-divide-entre-2n, AQ-vm-desintegrada (lo que se fue por lo que queda), AQ-vm-tiempo-como-una-vida,
  // AQ-vm-una-vida-de-menos y de-mas, AQ-vm-multiplica-fraccion, AQ-vm-divide-vida-media, AQ-vm-sin-convertir (un día como
  // una vida media de horas), AQ-vm-lee-tiempo-sin-mitad, AQ-vm-lee-otra-marca (leer en la curva otro punto que la mitad)
  // y las nuevas QM-VM-SE-DETIENE (lo que queda ya no cambia) y QM-VM-CUENTA-DOBLE (dividir lo que queda entre 2ⁿ).
  const VM_C14 = 5730, N_HUESO = 16;
  // 5730, no «5 730»; 11 460 con un espacio que no parte la línea (un título partía «Tras 11 / 460 años»).
  const ent6 = x => f(Math.round(x * 100) / 100, 2).replace(/^(−?\d)\s(\d{3})(?=,|$)/, '$1$2').replace(/(\d)\s(\d{3})/g, '$1\u00a0$2');
  const v6m = t => vO(t), v6t = t => vI(t), v6v = t => dR(t), v6n = t => vH(t);
  const mS = v6m('m'), m0S = { sub: [v6m('m'), v6m('0')] }, nS = v6n('n'), tS = v6t('t'), thS = { sub: [v6v('t'), v6v('1/2')] };
  const pot2 = n => ({ sup: ['2', n] });
  // Fracciones de potencias de 2 (1/8, 15/16) y porcentajes (87,5 %).
  const fr6 = x => { for (let d = 1; d <= 4096; d *= 2) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return d === 1 ? String(Math.round(x)) : `${Math.round(x * d)}/${d}`; return f(x, 3); };
  const pc6 = x => `${f(Math.round(x * 1e4) / 100, 2)} %`;
  const des6 = (m0, tMedia, t) => Motor.desintegracion({ m0, tMedia, t });
  const quedan6 = t => Motor.atomosQueQuedan(N_HUESO, t, VM_C14);
  // El hueso con su lupa: k átomos de C-14 y el resto ya de N-14 (las mismas celdas: los que cambian se ven en su sitio).
  const hueso6 = (titulo, k, desde) => ({ tipo: 'hueso', titulo, lupa: Object.assign(L3(0.1, [{ particulas: [{ e: 'C', n: k }, { e: 'N', n: N_HUESO - k }] }]), desde ? { desde } : {}) });
  const huesos6 = (rs, sep) => mesa3(rs, { separacion: sep || (rs.length === 3 ? 16 : 18) });
  // El tiempo del juego, en años enteros (el control animado pasa por valores intermedios).
  const ano6 = t => Math.round(t);
  const juego6 = v => huesos6([hueso6('Al morir', N_HUESO), hueso6(ano6(v.t) === 0 ? 'Recién muerta' : `${ent6(ano6(v.t))} años después`, quedan6(ano6(v.t)))]);
  // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q42): la lupa es un modelo; cada bolita es 1/16 del carbono-14 del hueso,
  // que tiene miles de millones de átomos. Con 16 átomos sueltos, la mitad sería solo lo esperado, no un conteo exacto.
  const lectura6 = v => [v6t(`${ent6(ano6(v.t))} años`), ': quedan ', v6m(`${quedan6(ano6(v.t))} de 16`), ' bolitas de carbono-14.'];
  // Datos (contrato, punto 13): la definición y las fórmulas generales, nunca la cuenta hecha.
  const DEF_VM6 = 'Vida media: tiempo en que se desintegra la mitad de lo que hay';
  const DEF_M6 = ['Tras ', nS, ' vidas medias queda ', mS, ' = ', { frac: [m0S, pot2(nS)] }, ', con ', m0S, ' lo que había al inicio'];
  const DEF_N6 = [nS, ' = ', { frac: [tS, thS] }, ', con ', thS, ' la vida media: vidas medias que caben en el tiempo ', tS];
  const DEF_F6 = ['Fracción que queda tras ', nS, ' vidas medias: 1/', pot2(nS)];
  const DEF_D6 = 'Lo desintegrado es lo que falta: lo que había menos lo que queda';
  const vida6 = (nombre, txt) => [`Vida media del ${nombre}: `, thS, ' = ', v6v(txt)];
  // Fuentes con masa creíble (en gramos) y sustancias de hospital (en fracción o porcentaje).
  const GRANDES6 = [
    { nombre: 'cobalto-60', vm: 5.3, txt: 'unos 5,3 años', donde: 'Una planta que irradia alimentos tiene', masas: [20, 40, 64, 80] },
    { nombre: 'cesio-137', vm: 30, txt: 'unos 30 años', donde: 'Un equipo antiguo de radioterapia guarda', masas: [4, 8, 12, 16] },
    { nombre: 'estroncio-90', vm: 29, txt: 'unos 29 años', donde: 'El generador eléctrico de un faro antiguo tiene', masas: [40, 80, 120, 160] },
  ];
  const HOSPITAL6 = [
    { nombre: 'yodo-131', vm: 8, u: 'días', txt: 'unos 8 días', uso: 'se usa para tratar la tiroides' },
    { nombre: 'tecnecio-99m', vm: 6, u: 'horas', txt: 'unas 6 horas', uso: 'se usa para tomar imágenes en hospitales' },
    { nombre: 'fósforo-32', vm: 14, u: 'días', txt: 'unos 14 días', uso: 'se usa en algunos tratamientos médicos' },
  ];
  const g6 = x => `${ent6(x)} g`;
  const anos6 = x => `${ent6(x)} años`;
  // Un caso de cada tipo; «Así se resuelve» toma otro (otro = true): otra fuente y, en los tipos con dos variantes, la otra.
  function caso6(s, otro) {
    const tipo = s % 5, r = azar(s + (otro ? 900 : 0)), alterna = (Math.floor(s / 5) + (otro ? 1 : 0)) % 2 === 0;
    if (tipo === 0) {   // masa que queda
      const x = GRANDES6[idx(s, GRANDES6.length, otro)], m0 = r.de(x.masas), n = r.de([2, 3]), t = Math.round(n * x.vm * 100) / 100, d = des6(m0, x.vm, t);
      return { tipo, x, m0, n, t, d, datos: [DEF_M6, DEF_N6, vida6(x.nombre, x.txt)],
        pregunta: [`${x.donde} `, v6m(`${m0} g`), ` de ${x.nombre}. ¿Cuántos gramos quedarán dentro de `, v6t(anos6(t)), '?'],
        opciones: opciones(d.queda, [
          { id: 'n2', valor: d.errores.entre2n, error: 'AQ-vm-divide-entre-2n', siFuera: `Contaste ${n} vidas medias, bien. Pero cada una divide entre 2 lo que queda, así que se divide una vez por cada una: entre 2${SUP[n]}, no entre 2 × ${n}.` },
          { id: 'des', valor: d.desintegrado, error: 'AQ-vm-desintegrada', siFuera: 'Hiciste bien las mitades. Pero ese número es lo que se desintegró, lo que ya falta; piden lo que queda, que es la masa inicial partida en mitades.' },
          { id: 'una', valor: d.errores.unaSola, error: 'AQ-vm-tiempo-como-una-vida', siFuera: `Dividiste entre 2, bien. Pero eso vale para una sola vida media, y en ${anos6(t)} caben ${n}: hay que dividir entre 2 una vez por cada una.` },
          { id: 'lin', valor: d.errores.lineal, error: 'AQ-vm-lineal', siFuera: 'Se va perdiendo, bien. Pero no se pierde lo mismo cada vez: en cada vida media se va la mitad de lo que queda, así que la masa baja cada vez menos y nunca se acaba.' },
          { id: 'menos', valor: m0 / 2 ** (n - 1), error: 'AQ-vm-una-vida-de-menos', siFuera: `Dividiste entre 2 cada vida media, bien. Pero en ${anos6(t)} caben ${n}, no ${n - 1}: divide el tiempo entre la vida media para contarlas.` },
          { id: 'mas', valor: m0 / 2 ** (n + 1), error: 'AQ-vm-una-vida-de-mas', siFuera: `Dividiste entre 2 cada vida media, bien. Pero en ${anos6(t)} caben ${n}, no ${n + 1}: divide el tiempo entre la vida media para contarlas.` },
        ], g6) };
    }
    if (tipo === 1) {   // tiempo que pasó
      if (alterna) {
        const n = r.de([2, 3]), t = n * VM_C14, q = 2 ** -n, txt = r.de([0, 1]) ? `la ${n === 2 ? 'cuarta' : 'octava'} parte` : `el ${pc6(q).replace(' %', '')} %`;
        return { tipo, c14: true, n, t, q, datos: [DEF_F6, DEF_N6, vida6('carbono-14', 'unos 5730 años')],
          pregunta: ['Un hueso hallado en una cueva de los Andes conserva ', v6m(txt), ' del carbono-14 que tenía al morir el animal. ¿Hace cuántos años murió?'],
          opciones: opciones(t, [
            { id: 'pot', valor: 2 ** n * VM_C14, error: 'AQ-vm-multiplica-fraccion', siFuera: `Usaste la vida media, bien. Pero ${2 ** n} es 2${SUP[n]}: quedar 1/${2 ** n} es partir ${n} veces en dos, así que son ${n} vidas medias, no ${2 ** n}.` },
            { id: 'menos', valor: (n - 1) * VM_C14, error: 'AQ-vm-una-vida-de-menos', siFuera: `Multiplicaste por la vida media, bien. Pero para quedar 1/${2 ** n} hacen falta ${n} mitades: con ${n - 1} quedaría 1/${2 ** (n - 1)}.` },
            { id: 'mas', valor: (n + 1) * VM_C14, error: 'AQ-vm-una-vida-de-mas', siFuera: `Multiplicaste por la vida media, bien. Pero contaste una mitad de más: 1/${2 ** n} son ${n} mitades, y con ${n + 1} quedaría 1/${2 ** (n + 1)}.` },
          ], anos6) };
      }
      const x = HOSPITAL6[idx(s, HOSPITAL6.length, otro)], n = r.de([3, 4]), t = n * x.vm;
      return { tipo, c14: false, x, n, t, datos: [DEF_F6, DEF_N6, vida6(x.nombre, x.txt)],
        pregunta: [`El ${x.nombre} ${x.uso}. ¿Cuánto tiempo pasa hasta que de una dosis quede `, v6m(`1/${2 ** n}`), '?'],
        opciones: opciones(t, [
          { id: 'pot', valor: 2 ** n * x.vm, error: 'AQ-vm-multiplica-fraccion', siFuera: `Usaste la vida media, bien. Pero ${2 ** n} es 2${SUP[n]}: quedar 1/${2 ** n} es partir ${n} veces en dos, así que son ${n} vidas medias, no ${2 ** n}.` },
          { id: 'menos', valor: (n - 1) * x.vm, error: 'AQ-vm-una-vida-de-menos', siFuera: `Multiplicaste por la vida media, bien. Pero para llegar a 1/${2 ** n} hacen falta ${n} mitades: con ${n - 1} quedaría 1/${2 ** (n - 1)}.` },
          { id: 'div', valor: x.vm / 2 ** n, error: 'AQ-vm-divide-vida-media', siFuera: 'Usaste la fracción, bien, pero dividiste la vida media. Mientras menos queda, más tiempo pasó, así que el tiempo es la vida media multiplicada por las mitades.' },
        ], v => `${ent6(v)} ${v === 1 ? x.u.replace(/s$/, '') : x.u}`) };
    }
    if (tipo === 2) {   // porcentaje que se desintegra
      const x = HOSPITAL6[idx(s, HOSPITAL6.length, otro)], n = r.de([2, 3, 4]), t = n * x.vm, d = des6(100, x.vm, t);
      return { tipo, x, n, t, d, datos: [DEF_N6, DEF_F6, DEF_D6, vida6(x.nombre, x.txt)],
        pregunta: [`El ${x.nombre} ${x.uso}. ¿Qué porcentaje de una dosis se desintegra en `, v6t(`${t} ${x.u}`), '?'],
        opciones: opciones(d.desintegrado, [
          { id: 'queda', valor: d.queda, error: 'AQ-vm-desintegrada', siFuera: `Hiciste bien las ${n} mitades. Pero ese es el porcentaje que queda; piden el que se desintegra, que es lo que falta para el 100 %.` },
          ...(n === 2 ? [{ id: 'lin', valor: 100, error: 'AQ-vm-lineal', siFuera: 'Se desintegra más con el tiempo, bien. Pero no se va lo mismo cada vez: en cada vida media se va la mitad de lo que queda, así que nunca se llega al 100 %.' }] : []),
          { id: 'una', valor: 50, error: 'AQ-vm-tiempo-como-una-vida', siFuera: `La mitad en una vida media, bien. Pero en ${t} ${x.u} caben ${n} vidas medias, y en cada una se desintegra la mitad de lo que quedaba.` },
          { id: 'menos', valor: 100 * (1 - 2 ** -(n - 1)), error: 'AQ-vm-una-vida-de-menos', siFuera: `Calculaste lo desintegrado, bien. Pero en ${t} ${x.u} caben ${n} vidas medias, no ${n - 1}: divide el tiempo entre la vida media para contarlas.` },
        ], v => pc6(v / 100)) };
    }
    if (tipo === 3) {   // hallar la vida media: de dos masas o leída en la curva
      const x = GRANDES6[idx(s, 2, otro)], m0 = x.nombre === 'cesio-137' ? 16 : 48, n = 2, t = Math.round(n * x.vm * 100) / 100;
      const vm6 = v => `${ent6(v)} años`;
      if (alterna) return { tipo, curva: true, x, m0, n, t, datos: [DEF_VM6],
        dibujo: curva6(x, m0),
        pregunta: [`La gráfica muestra cómo baja la masa de ${x.nombre} de una fuente. ¿Cuál es su vida media?`],
        opciones: opciones(x.vm, [
          { id: 'cuarto', valor: 2 * x.vm, error: 'AQ-vm-lee-otra-marca', siFuera: `Leíste bien el eje del tiempo. Pero a ${vm6(2 * x.vm)} queda la cuarta parte, no la mitad: ahí ya pasaron dos vidas medias.` },
          { id: 'medio', valor: x.vm / 2, error: 'AQ-vm-lee-otra-marca', siFuera: `Buscaste en el eje del tiempo, bien. Pero a ${vm6(x.vm / 2)} todavía no se va la mitad: la vida media es cuando la masa llega justo a la mitad de la inicial.` },
          { id: 'fin', valor: 4 * x.vm, error: 'AQ-vm-lineal', siFuera: 'La curva baja, bien. Pero la vida media no es cuando casi se acaba: es cuando queda la mitad, y la curva nunca llega a cero.' },
        ], vm6) };
      return { tipo, curva: false, x, m0, n, t, datos: [DEF_VM6, DEF_N6],
        pregunta: [`Una fuente de ${x.nombre} pasa de `, v6m(`${m0} g`), ' a ', v6m(`${m0 / 4} g`), ' en ', v6t(anos6(t)), '. ¿Cuál es su vida media?'],
        opciones: opciones(x.vm, [
          { id: 'todo', valor: t, error: 'AQ-vm-tiempo-como-una-vida', siFuera: `Usaste el tiempo, bien. Pero en ${anos6(t)} no queda la mitad sino la cuarta parte, así que pasaron 2 vidas medias, y cada una dura la mitad de ese tiempo.` },
          { id: 'cuatro', valor: t / 4, error: 'AQ-vm-divide-entre-2n', siFuera: 'Viste que queda la cuarta parte, bien. Pero 1/4 son 2 mitades, no 4: la mitad de la mitad. Por eso el tiempo se divide entre 2.' },
          { id: 'doble', valor: 2 * t, error: 'AQ-vm-multiplica-fraccion', siFuera: 'Contaste 2 mitades, bien. Pero esas 2 vidas medias caben dentro del tiempo dado, así que cada una dura la mitad de ese tiempo: se divide, no se multiplica.' },
        ], vm6) };
    }
    if (alterna) {   // examen: unidades mezcladas (horas y días, días y semanas)
      const x = otro ? HOSPITAL6[2] : HOSPITAL6[1], n = x.u === 'horas' ? 4 : 3, eq = x.u === 'horas' ? '1 día = 24 h' : '1 semana = 7 días';
      const cuando = x.u === 'horas' ? 'un día después' : 'seis semanas después', q = 2 ** -n;
      return { tipo, mezcla: true, x, n, eq, q, datos: [DEF_N6, DEF_F6, vida6(x.nombre, x.txt), eq],
        // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q52): solo el decaimiento físico.
        pregunta: [`A un paciente le aplican ${x.nombre}, que ${x.uso}. Sin contar lo que el cuerpo elimina, ¿qué fracción de la dosis queda `, v6t(cuando), '?'],
        opciones: opciones(q, [
          { id: 'sin', valor: x.u === 'horas' ? 0.5 : 2 ** -6, error: 'AQ-vm-sin-convertir', siFuera: `Dividiste entre 2, bien. Pero el tiempo y la vida media van en la misma unidad: ${eq}. Sin ese paso, cuentas mal cuántas vidas medias caben.` },
          { id: 'des', valor: 1 - q, error: 'AQ-vm-desintegrada', siFuera: 'Contaste bien las vidas medias. Pero esa fracción es la que se desintegró; piden la que queda, que es 1 dividido entre 2 una vez por cada vida media.' },
          { id: 'menos', valor: 2 * q, error: 'AQ-vm-una-vida-de-menos', siFuera: `Pasaste a la misma unidad, bien. Pero caben ${n} vidas medias, no ${n - 1}: divide el tiempo entre la vida media para contarlas.` },
        ], fr6) };
    }
    // examen: la vida media sale de los datos y después se usa (como lo pregunta San Marcos)
    const x = otro ? GRANDES6[0] : GRANDES6[1], m0 = x.nombre === 'cesio-137' ? 64 : 80, t1 = Math.round(2 * x.vm * 100) / 100, t2 = Math.round(5 * x.vm * 100) / 100, d = des6(m0, x.vm, t2);
    return { tipo, mezcla: false, x, m0, t1, t2, d, datos: [DEF_VM6, DEF_M6, DEF_N6],
      pregunta: [`Una fuente de ${x.nombre} pasa de `, v6m(`${m0} g`), ' a ', v6m(`${m0 / 4} g`), ' en ', v6t(anos6(t1)), '. ¿Cuántos gramos quedarán a los ', v6t(anos6(t2)), ' de empezar?'],
      opciones: opciones(d.queda, [
        { id: 'sinmitad', valor: m0 / 2 ** (t2 / t1), error: 'AQ-vm-lee-tiempo-sin-mitad', siFuera: `Dividiste entre 2 por tramo, bien. Pero en ${anos6(t1)} no se fue la mitad sino tres cuartos: pasaron 2 vidas medias, así que la vida media es la mitad de ese tiempo.` },
        { id: 'des', valor: d.desintegrado, error: 'AQ-vm-desintegrada', siFuera: 'Hallaste bien la vida media. Pero ese número es lo que se desintegró, lo que ya falta; piden lo que queda en la fuente.' },
        { id: 'menos', valor: m0 / 2 ** 4, error: 'AQ-vm-una-vida-de-menos', siFuera: `La vida media está bien. Pero en ${anos6(t2)} caben 5 vidas medias, no 4: divide el tiempo entre la vida media para contarlas.` },
      ], g6) };
  }
  // La curva de masa de una fuente: lo que se pide (la vida media) no va rotulado; el eje del tiempo marca cada vida media.
  function curva6(x, m0) {
    const xmax = 4.5 * x.vm, pts = Array.from({ length: 46 }, (_, i) => [xmax * i / 45, m0 * 2 ** -(4.5 * i / 45)]);
    return coc([{ tipo: 'curva', titulo: `Masa de ${x.nombre}`, puntos: pts, xmax, ymin: 0, ymax: m0 * 1.1, xMarcas: [0, 1, 2, 3].map(k => Math.round(k * x.vm * 100) / 100),
      yMarcas: [0, m0 / 4, m0 / 2, m0], x: 't (años)', y: 'm (g)', colorX: 'i', colorY: 'o' }],
    { alt: `Curva de la masa de ${x.nombre} de una fuente: empieza en ${m0} g y baja cada vez más despacio; el eje del tiempo va de 0 a ${ent6(xmax)} años.` });
  }

  // Ejemplos resueltos de la idea 6: 5 por nivel. N1, un paso (una mitad, contar vidas medias, la fracción, lo
  // desintegrado, la lupa del hueso); N2, dos pasos (masa con n, edad de un hueso, porcentaje desintegrado, hallar la vida
  // media, leerla en la curva); N3, de examen (un perezoso gigante en porcentaje, la fracción desintegrada, horas y días,
  // la vida media que sale de los datos y se usa, cuánto falta). Lo pedido no va en la figura.
  // Cuentas revisadas aparte (17 nov, script fuera del repo, cuentas-vida-media.py en el scratchpad de la sesión, con
  // fracciones exactas, que no usa este archivo ni el motor): 12/2 = 6; 24/8 = 3; (1/2)³ = 1/8; 16 − 4 = 12; 16 → 8 → 4 son 2; 15,9/5,3 = 3, 40/8 = 5; 1/4 = (1/2)²,
  // 2 · 5730 = 11 460; 18/6 = 3, 100 − 12,5 = 87,5; 48 → 24 → 12 son 2, 10,6/2 = 5,3; la curva de 16 g pasa por 8 g a
  // los 30 años; 6,25 % = 1/16 = (1/2)⁴, 4 · 5730 = 22 920; 32/8 = 4, 1 − 1/16 = 15/16; 24/6 = 4, 1/16 = 6,25 %;
  // 64 → 16 en 60 años son 2 vidas medias de 30, 150/30 = 5, 64/32 = 2; de 1/4 a 1/16 son 2 mitades más, 11 460 años.
  const EJEMPLOS_VIDA = [
    { nivel: 1, titulo: 'Una sola vida media',
      enunciado: ['Un equipo antiguo de radioterapia guarda ', v6m('12 g'), ' de cesio-137. ¿Cuántos gramos quedan después de una vida media?'],
      datos: [DEF_VM6],
      solucion: [{ texto: ['En una vida media se desintegra la mitad de lo que hay.'], ecuacion: [v6m('12'), ' ÷ 2 = ', v6m('6 g')] }],
      respuesta: [v6m('6 g')] },
    { nivel: 1, titulo: 'Contar vidas medias',
      enunciado: ['El yodo-131 se usa para tratar la tiroides. ¿Cuántas vidas medias pasan en ', v6t('24 días'), '?'],
      datos: [DEF_N6, vida6('yodo-131', 'unos 8 días')],
      solucion: [{ texto: ['Se ve cuántas veces cabe la vida media, de 8 días, en el tiempo que pasa.'], ecuacion: [nS, ' = ', { frac: [v6t('24'), v6v('8')] }, ' = ', v6n('3')] }],
      respuesta: [v6n('3 vidas medias')] },
    { nivel: 1, titulo: 'La fracción que queda',
      enunciado: '¿Qué fracción del carbono-14 que tenía al morir conserva un hueso después de 3 vidas medias?',
      datos: [DEF_VM6],
      solucion: [{ texto: ['Cada vida media deja la mitad de lo que había.'], ecuacion: ['1 → 1/2 → 1/4 → ', v6m('1/8')] }],
      respuesta: [v6m('1/8')] },
    { nivel: 1, titulo: 'Lo que se desintegró',
      enunciado: ['Una fuente tenía ', v6m('16 g'), ' de cesio-137 y hoy le quedan ', v6m('4 g'), '. ¿Cuántos gramos se desintegraron?'],
      datos: [DEF_D6],
      solucion: [{ texto: ['Lo desintegrado es lo que falta: la masa inicial menos la que queda.'], ecuacion: [v6m('16'), ' − ', v6m('4'), ' = ', v6m('12 g')] }],
      respuesta: [v6m('12 g')] },
    { nivel: 1, titulo: 'El hueso del museo',
      enunciado: 'La lupa muestra en bolitas el carbono-14 de un hueso al morir el animal y hoy. ¿Cuántas vidas medias pasaron?',
      datos: [DEF_VM6],
      figura: Object.assign({ pieza: 'quim-vasos' }, huesos6([hueso6('Al morir', 16), hueso6('Hoy', 4)])),
      solucion: [{ texto: ['Al morir había 16 bolitas grises, y hoy hay 4. Como cada vida media deja la mitad, se cuentan las mitades.'], ecuacion: [v6m('16'), ' → ', v6m('8'), ' → ', v6m('4'), ': ', v6n('2'), ' mitades'] }],
      respuesta: [v6n('2 vidas medias')] },
    { nivel: 2, titulo: 'El cobalto que irradia',
      enunciado: ['Una planta que irradia alimentos tiene ', v6m('40 g'), ' de cobalto-60. ¿Cuántos gramos quedarán dentro de ', v6t('15,9 años'), '?'],
      datos: [DEF_M6, DEF_N6, vida6('cobalto-60', 'unos 5,3 años')],
      solucion: [
        { texto: ['Primero se cuenta cuántas vidas medias caben en el tiempo.'], ecuacion: [nS, ' = ', { frac: [v6t('15,9'), v6v('5,3')] }, ' = ', v6n('3')] },
        { texto: ['Después se divide la masa entre 2 tres veces, una por cada vida media.'], ecuacion: [mS, ' = ', { frac: [v6m('40'), pot2(v6n('3'))] }, ' = ', { frac: [v6m('40'), '8'] }, ' = ', v6m('5 g')] },
      ],
      respuesta: [v6m('5 g')] },
    { nivel: 2, titulo: 'La edad de un hueso',
      enunciado: ['Un hueso hallado en una cueva de los Andes conserva ', v6m('la cuarta parte'), ' del carbono-14 que tenía al morir el animal. ¿Hace cuántos años murió?'],
      datos: [DEF_F6, DEF_N6, vida6('carbono-14', 'unos 5730 años')],
      solucion: [
        { texto: ['La cuarta parte es la mitad de la mitad, así que pasaron dos vidas medias.'], ecuacion: [v6m('1/4'), ' = 1/', pot2(v6n('2')), ': ', v6n('2'), ' vidas medias'] },
        { texto: ['El tiempo es n veces la vida media.'], ecuacion: [tS, ' = ', v6n('2'), ' · ', v6v('5730'), ' = ', v6t('11 460 años')] },
      ],
      respuesta: [v6t('Unos 11 460 años')] },
    { nivel: 2, titulo: 'El porcentaje que se va',
      enunciado: ['El tecnecio-99m se usa para tomar imágenes en hospitales. ¿Qué porcentaje de una dosis se desintegra en ', v6t('18 horas'), '?'],
      datos: [DEF_N6, DEF_F6, DEF_D6, vida6('tecnecio-99m', 'unas 6 horas')],
      solucion: [
        { texto: ['Caben 3 vidas medias, así que queda 1/8.'], ecuacion: [nS, ' = ', { frac: [v6t('18'), v6v('6')] }, ' = ', v6n('3'), ';  1/', pot2(v6n('3')), ' = ', v6m('1/8'), ' = ', v6m('12,5 %')] },
        { texto: ['Lo que se desintegra es lo que falta para el 100 %.'], ecuacion: ['100 % − ', v6m('12,5 %'), ' = ', v6m('87,5 %')] },
      ],
      respuesta: [v6m('87,5 %')] },
    { nivel: 2, titulo: 'Hallar la vida media',
      enunciado: ['Una fuente de cobalto-60 pasa de ', v6m('48 g'), ' a ', v6m('12 g'), ' en ', v6t('10,6 años'), '. ¿Cuál es su vida media?'],
      datos: [DEF_VM6, DEF_N6],
      solucion: [
        { texto: ['Se cuentan las veces que la masa se parte en dos.'], ecuacion: [v6m('48'), ' → ', v6m('24'), ' → ', v6m('12'), ': ', v6n('2'), ' vidas medias'] },
        { texto: ['Esas dos vidas medias caben en el tiempo dado, así que se divide el tiempo entre 2.'], ecuacion: [thS, ' = ', { frac: [v6t('10,6'), v6n('2')] }, ' = ', v6v('5,3 años')] },
      ],
      respuesta: [v6v('5,3 años')] },
    { nivel: 2, titulo: 'Leer la curva',
      enunciado: 'La gráfica muestra cómo baja la masa de cesio-137 de una fuente sellada. ¿Cuál es su vida media?',
      datos: [DEF_VM6],
      figura: Object.assign({ pieza: 'quim-cocina' }, curva6(GRANDES6[1], 16)),
      solucion: [
        { texto: ['Al inicio hay 16 g, y la mitad son 8 g.'], ecuacion: [v6m('16 g'), ' ÷ 2 = ', v6m('8 g')] },
        { texto: ['La curva pasa por 8 g en la marca de 30 años, y esa es la vida media. Comprobación: a los 60 años quedan 4 g.'] },
      ],
      respuesta: [v6v('30 años')] },
    { nivel: 3, titulo: 'Un perezoso gigante',
      enunciado: ['Un hueso de perezoso gigante conserva el ', v6m('6,25 %'), ' del carbono-14 que tenía al morir. ¿Hace cuántos años murió?'],
      datos: [DEF_F6, DEF_N6, vida6('carbono-14', 'unos 5730 años')],
      figura: Object.assign({ pieza: 'quim-vasos' }, huesos6([hueso6('Al morir', 16), hueso6('Hoy', 1)])),
      solucion: [
        { texto: ['Escribo el porcentaje como una fracción con una potencia de 2.'], ecuacion: [v6m('6,25 %'), ' = ', v6m('1/16'), ' = 1/', pot2(v6n('4')), ': ', v6n('4'), ' vidas medias'] },
        { texto: ['El tiempo es el número de vidas medias por lo que dura cada una.'], ecuacion: [tS, ' = ', v6n('4'), ' · ', v6v('5730'), ' = ', v6t('22 920 años')] },
        { texto: ['Error típico: hacer 100 ÷ 6,25 = 16 y tomar 16 vidas medias. Son 4, porque 16 = 2⁴.'] },
      ],
      respuesta: [v6t('Unos 22 920 años')] },
    { nivel: 3, titulo: 'La dosis de yodo',
      enunciado: ['El yodo-131 se usa para tratar la tiroides. ¿Qué fracción de una dosis se desintegra en ', v6t('32 días'), '?'],
      datos: [DEF_N6, DEF_F6, DEF_D6, vida6('yodo-131', 'unos 8 días')],
      solucion: [
        { texto: ['Se cuenta cuántas vidas medias caben y qué fracción queda.'], ecuacion: [nS, ' = ', { frac: [v6t('32'), v6v('8')] }, ' = ', v6n('4'), ';  queda 1/', pot2(v6n('4')), ' = ', v6m('1/16')] },
        { texto: ['Lo desintegrado es lo que falta para completar la dosis.'], ecuacion: ['1 − ', v6m('1/16'), ' = ', v6m('15/16')] },
        { texto: ['Error típico: responder 1/16, que es lo que queda, no lo que se desintegró.'] },
      ],
      respuesta: [v6m('15/16')] },
    { nivel: 3, titulo: 'De un día al otro',
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q52): solo el decaimiento físico; lo que el
      // cuerpo elimina por su cuenta no se cuenta, y el enunciado lo dice.
      enunciado: ['A un paciente le aplican tecnecio-99m a las 8 de la mañana. Sin contar lo que el cuerpo elimina, ¿qué porcentaje de la dosis queda sin desintegrarse ', v6t('a las 8 del día siguiente'), '?'],
      datos: [DEF_N6, DEF_F6, vida6('tecnecio-99m', 'unas 6 horas'), '1 día = 24 h'],
      solucion: [
        { texto: ['Se pone el tiempo en horas, la misma unidad de la vida media.'], ecuacion: [tS, ' = ', v6t('24 h'), ';  ', nS, ' = ', { frac: [v6t('24'), v6v('6')] }, ' = ', v6n('4')] },
        { texto: ['Con 4 vidas medias, la dosis se divide entre 2⁴.'], ecuacion: ['1/', pot2(v6n('4')), ' = ', v6m('1/16'), ' = ', v6m('6,25 %')] },
        { texto: ['Error típico: tomar el día como una vida media y responder 50 %. En el paciente queda aún menos, porque el cuerpo también elimina parte del tecnecio.'] },
      ],
      respuesta: [v6m('6,25 %')] },
    { nivel: 3, titulo: 'La vida media escondida',
      enunciado: ['Una fuente de cesio-137 pasa de ', v6m('64 g'), ' a ', v6m('16 g'), ' en ', v6t('60 años'), '. ¿Cuántos gramos quedarán a los ', v6t('150 años'), ' de empezar?'],
      datos: [DEF_VM6, DEF_M6, DEF_N6],
      solucion: [
        { texto: ['De 64 g a 16 g, la masa se parte 2 veces en dos: caben 2 vidas medias en 60 años.'], ecuacion: [thS, ' = ', { frac: [v6t('60'), v6n('2')] }, ' = ', v6v('30 años')] },
        { texto: ['En 150 años caben 5 vidas medias, y la masa se divide entre 2⁵.'], ecuacion: [nS, ' = ', { frac: [v6t('150'), v6v('30')] }, ' = ', v6n('5'), ';  ', mS, ' = ', { frac: [v6m('64'), pot2(v6n('5'))] }, ' = ', v6m('2 g')] },
        { texto: ['Error típico: hacer 150 ÷ 60 = 2,5 tramos, como si en 60 años se fuera la mitad.'] },
      ],
      respuesta: [v6m('2 g')] },
    { nivel: 3, titulo: 'Cuánto falta todavía',
      enunciado: ['Un hueso conserva hoy ', v6m('la cuarta parte'), ' de su carbono-14. ¿Cuántos años más deben pasar para que conserve ', v6m('la dieciseisava parte'), '?'],
      datos: [DEF_F6, DEF_N6, vida6('carbono-14', 'unos 5730 años')],
      solucion: [
        { texto: ['Cada vida media divide entre 2 lo que queda.'], ecuacion: [v6m('1/4'), ' → ', v6m('1/8'), ' → ', v6m('1/16'), ': ', v6n('2'), ' vidas medias más'] },
        { texto: ['El tiempo que falta es esas 2 vidas medias.'], ecuacion: [tS, ' = ', v6n('2'), ' · ', v6v('5730'), ' = ', v6t('11 460 años')] },
        { texto: ['Error típico: hacer 16 ÷ 4 = 4 y tomar 4 vidas medias, cuando de 1/4 a 1/16 solo hay 2 mitades.'] },
      ],
      respuesta: [v6t('11 460 años'), ' más'] },
  ];

  // «En el mundo» de la idea 6 (29 nov; docs/teoria.md, 4k): el uranio natural trae poco uranio-235. Vidas medias:
  // U-238, 4,468 × 10⁹ años; U-235, 7,04 × 10⁸ años (Britannica; Wikipedia, «Natural uranium»); Th-232, 1,40 × 10¹⁰ años
  // (NNDC; CIAAW). Uranio natural: 0,72 % de U-235; las centrales usan uranio enriquecido de 3 a 5 % (OIEA: «menos de
  // 5 %»). Edad de la Tierra: unos 4540 millones de años (USGS). Las cuentas las hace el código (VM6M): 4540/4470 ≈ 1,0,
  // 4540/704 ≈ 6,4 (de U-235 queda 1/2^6,4 ≈ 1/87, menos de 1/64) y, para el torio, 4540/14 000 ≈ 0,3 (queda un 80 %).
  // Sin el carbono-14 del hueso (Predice y misión) y con otros números. Figura: dos curvas de quim-cocina, una por tipo.
  const VM6M = (() => { const t = 4540, u8 = 4470, u5 = 704, th = 14000;
    return { t, u8, u5, th, n8: t / u8, n5: t / u5, nth: t / th }; })();
  const curvaU6 = (titulo, vm) => { const xmax = VM6M.t, pts = Array.from({ length: 41 }, (_, i) => [xmax * i / 40, 100 * 2 ** -(xmax * i / 40 / vm)]);
    return { tipo: 'curva', titulo, puntos: pts, xmax: xmax * 1.35, ymin: 0, ymax: 110, xMarcas: [0, xmax], yMarcas: [0, 50, 100],
      x: 't', y: '% que queda', colorX: 'i', colorY: 'o', completa: false }; };
  // Revisión del Escribidor Escribano (28 nov): «pasó casi una sola» dejaba la palabra en el aire y era inexacto (4540
  // entre 4470 da 1,02, un poco más de una): ahora dice «pasó apenas una vida media».
  const MUNDO_VIDA = {
    hecho: 'El uranio de las minas trae poco uranio-235',
    parrafos: [
      'Las centrales nucleares necesitan uranio-235, el tipo de uranio que se parte con facilidad, pero el uranio que sale de las minas solo trae un 0,7 % de ese tipo: casi todo es uranio-238. Por eso, para los reactores de agua ligera, los más comunes, se enriquece en plantas especiales hasta tener de 3 a 5 % de uranio-235.',
      [`Los dos tipos se desintegran desde que se formó la Tierra, hace unos ${VM6M.t} millones de años, pero a ritmos muy distintos. El uranio-238 tiene una vida media de unos ${VM6M.u8} millones de años, así que en ese tiempo pasó apenas una vida media:`,
        { linea: [nS, ' = ', { frac: [tS, thS] }, ' = ', { frac: [v6t(`${VM6M.t}`), v6v(`${VM6M.u8}`)] }, ' ≈ ', v6n(f(Math.round(VM6M.n8)))] }],
      [`El uranio-235, con una vida media de ${VM6M.u5} millones de años, ya pasó más de seis vidas medias en el mismo tiempo:`,
        { linea: [nS, ' = ', { frac: [v6t(`${VM6M.t}`), v6v(`${VM6M.u5}`)] }, ' ≈ ', v6n(f(Math.round(VM6M.n5 * 10) / 10))] },
        'Del uranio-235 con que nació la Tierra queda menos de 1/64, mientras que del uranio-238 queda cerca de la mitad.'],
    ],
    figura: Object.assign({ pieza: 'quim-cocina' }, coc([curvaU6('Uranio-238', VM6M.u8), curvaU6('Uranio-235', VM6M.u5)],
      { alt: `Dos curvas del porcentaje que queda de cada tipo de uranio desde que se formó la Tierra, de 0 a ${VM6M.t} millones de años. La del uranio-238 baja despacio y termina cerca del 50 %; la del uranio-235 cae rápido y termina cerca de 0 %.` })),
    pregunta: {
      texto: 'El torio-232 también está en las rocas desde que se formó la Tierra, y su vida media es de unos 14 000 millones de años. ¿Cuánto queda del torio con que nació la Tierra?',
      opciones: [
        { id: 'c', texto: 'Más de la mitad: aún no pasa ni una vida media', correcta: true },
        { id: 'nada', texto: 'Casi nada, porque lleva miles de millones de años', error: 'QM-VM-TIEMPO-LARGO',
          siFuera: 'Miles de millones de años son muchísimo para nosotros, cierto. Pero lo que cuenta es cuántas vidas medias caben en ese tiempo: 4540 entre 14 000 da menos de una, así que todavía no se fue ni la mitad.' },
        { id: 'mitad', texto: 'La mitad, porque eso es lo que deja una vida media', error: 'QM-VM-SIEMPRE-MITAD',
          siFuera: 'Una vida media sí deja la mitad, bien recordado. Pero los 4540 millones de años que pasaron son mucho menos que 14 000 millones: no alcanzan para una vida media, así que queda más de la mitad.' },
      ],
      porque: `Las vidas medias que caben son el tiempo entre la vida media: 4540 entre 14 000 da cerca de ${f(Math.round(VM6M.nth * 10) / 10)}. Como no llega a una, todavía no se desintegró ni la mitad del torio.`,
    },
    // Auditoría de fuentes (30 nov, docs/investigacion/verificacion-mundo-2/quimica.md): los reactores CANDU usan uranio natural.
    fuente: 'Vidas medias: NNDC y Britannica; uranio enriquecido: OIEA; CANDU con uranio natural: Canadian Nuclear Association.',
  };
  const vida = {
    id: 'vida-media',
    titulo: 'La mitad cada cierto tiempo',
    pregunta: '¿Cuánto queda de una sustancia radiactiva cuando pasa el tiempo?',
    temas: ['Vida media'],
    pieza: 'quim-vasos',
    actividad: 'Dejar pasar los años sobre un hueso y contar su carbono-14 en la lupa.',
    aprendizaje: 'En cada vida media se desintegra la mitad de lo que queda: tras n vidas medias queda m₀/2ⁿ, y en dos no se acaba.',
    ejemplos: EJEMPLOS_VIDA,
    // Lee: el hueso y su carbono-14 (lo nuclear de la idea 3), qué es desintegrarse y qué mirar. No dice cuánto tarda la
    // mitad (es la misión) ni qué pasa en la segunda vida media (es la predicción).
    lee: {
      tarjetas: [
        { titulo: 'El reloj del hueso', texto: 'Los seres vivos tienen un poco de carbono-14 en el cuerpo y lo reponen al comer. Cuando un animal muere, ya no lo repone: sus átomos de carbono-14 pasan, de a pocos, a nitrógeno-14. Es el cambio nuclear de la idea 3.',
          pieza: 'quim-vasos', dibujo: huesos6([hueso6('Hueso de llama', N_HUESO)], 18) },
        { titulo: 'Desintegrarse', texto: 'Que un átomo cambie solo de elemento se llama desintegración, y una sustancia con átomos así es radiactiva. Nadie sabe qué átomo cambiará primero, pero con muchos átomos el ritmo siempre es el mismo.' },
        { titulo: 'Qué mirar', texto: 'En el juego, cada una de las 16 bolitas de la lupa representa 1/16 del carbono-14 del hueso, que tiene miles de millones de átomos. A la izquierda está el hueso al morir la llama; a la derecha, años después. Mueve el tiempo y cuenta las bolitas grises.' },
      ],
    },
    juega: {
      pieza: 'quim-vasos',
      consigna: 'Un museo guarda el hueso de una llama de una tumba antigua. Al morir el animal, su carbono-14 empezó a pasar a nitrógeno-14.',
      mision: {
        texto: 'Deja en el hueso la mitad de su carbono-14: 8 de 16 bolitas.',
        // Lo comprueba el motor (MotorMateria.atomosQueQuedan) con la vida media del carbono-14, unos 5730 años.
        logrado: v => quedan6(ano6(v.t)) === N_HUESO / 2,
        bien: 'Listo: unos 5730 años. Ese tiempo es la vida media del carbono-14.',
      },
      voz: 'Cuenta las bolitas grises de la derecha.',
      leyenda: [
        { s: 'C', t: 'carbono-14: bolita gris llena' },
        { s: 'N', t: 'nitrógeno-14: bolita azul llena' },
        { s: v6t('años'), t: 'tiempo desde que murió la llama' },
        { s: v6m('de 16'), t: 'bolitas de carbono-14 que quedan' },
        { s: '→', t: 'del hueso al morir al de después' },
        { s: 'lupa', t: 'modelo: cada bolita, 1/16 del carbono-14' },
      ],
      controles: [{ id: 't', etiqueta: 'Años desde que murió la llama, t', color: 'c-i', min: 0, max: VM_C14, paso: VM_C14 / 10, inicio: 0, unidad: 'años', decimales: 0, auto: { velocidad: VM_C14 / 10, modo: 'rebota' } }],
      dibujo: v => juego6(v),
      lectura: v => lectura6(v),
      minimo: 3,
    },
    predice: {
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q42): se cuentan bolitas del modelo, no átomos sueltos.
      pregunta: 'En la lupa, cada bolita es 1/16 del carbono-14 del hueso. Tras unos 5730 años quedan 8 de las 16 bolitas. Si pasan otros 5730 años, ¿cuántas bolitas de carbono-14 quedarán?',
      datos: ['Al morir la llama: 16 bolitas de carbono-14 en la lupa', 'Vida media del carbono-14: unos 5730 años'],
      voz: 'Mira cuántas bolitas grises tiene la lupa del medio.',
      pieza: 'quim-vasos',
      opciones: [
        { id: 'c', texto: '4: se va la mitad de los 8', correcta: true },
        { id: 'acaba', texto: '0: se van los otros 8', error: 'AQ-vm-lineal', siFuera: 'Sigue bajando, bien. Pero cada 5730 años se va la mitad de lo que queda, no la misma cantidad que antes: de 16 se fueron 8, y de los 8 que quedan se va la mitad.' },
        { id: 'dos', texto: '2: los 8 se dividen entre 4', error: 'QM-VM-CUENTA-DOBLE', siFuera: 'Dividir otra vez es la idea, bien. Pero en otros 5730 años pasa una sola vida media más, así que los 8 se dividen entre 2 una sola vez, no entre 4.' },
        { id: 'ocho', texto: '8: lo que queda ya no cambia', error: 'QM-VM-SE-DETIENE', siFuera: 'Lo que queda es carbono-14, cierto. Pero por eso mismo se sigue desintegrando al mismo ritmo: ningún átomo sabe cuánto tiempo pasó, y en cada vida media se va otra mitad.' },
      ],
      dibujo: huesos6([hueso6('Al morir', N_HUESO), hueso6('5730 años después', 8), { tipo: 'hueso', titulo: '11 460 años después', lupa: { vacia: true, foco: 0.1 } }]),
      revelar: huesos6([hueso6('Al morir', N_HUESO), hueso6('5730 años después', 8), hueso6('11 460 años después', quedan6(2 * VM_C14))]),
      coincide: 'Coincide: quedan 4, la mitad de 8. Cada vida media se lleva la mitad de lo que queda.',
      noCoincide: 'Quedan 4, la mitad de los 8: cada vida media se lleva la mitad de lo que queda, no lo mismo.',
    },
    mira: {
      haz: ['Deja pasar otra vida media', 'Deja pasar una tercera', 'Pásalo a masa', 'Cuenta las vidas medias', 'Cuenta lo desintegrado'],
      pieza: 'quim-vasos',
      datos: huesos6([hueso6('Tras 5730 años', 8, 1), hueso6('Tras 11 460 años', 4, 2), hueso6('Tras 17 190 años', 2, 3)]).datos,
      voz: 'Sigamos el hueso tres vidas medias.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Tras una vida media, unos 5730 años, quedan 8 de las 16 bolitas: la mitad del carbono-14.', ecuacion: [v6m('16'), ' ÷ 2 = ', v6m('8')] },
        { estado: { corte: 2 }, texto: 'Tras otra vida media se va la mitad de los 8: quedan 4.', ecuacion: [v6m('8'), ' ÷ 2 = ', v6m('4'), ', la cuarta parte de 16'] },
        { estado: { corte: 3 }, texto: 'Tras la tercera vida media quedan 2, un octavo de los 16: cada vida media divide entre 2.', ecuacion: [v6m('16'), ' ÷ 2 ÷ 2 ÷ 2 = ', { frac: [v6m('16'), pot2(v6n('3'))] }, ' = ', v6m('2')] },
        { estado: { corte: 3 }, texto: 'La masa de carbono-14 baja del mismo modo: la que había al inicio, m₀, se divide entre 2 en cada vida media.', ecuacion: [mS, ' = ', { frac: [m0S, pot2(nS)] }] },
        { estado: { corte: 3 }, texto: 'La letra n es el número de vidas medias que caben en el tiempo t.', ecuacion: [nS, ' = ', { frac: [tS, thS] }, ' = ', { frac: [v6t('17 190'), v6v('5730')] }, ' = ', v6n('3')] },
        { estado: { corte: 3 }, texto: 'Lo desintegrado es lo que falta: 14 de las 16 bolitas ya son nitrógeno-14.', ecuacion: [v6m('16'), ' − ', v6m('2'), ' = ', v6m('14'), ', o sea ', v6m('7/8')] },
      ],
    },
    regla: {
      texto: 'La vida media es el tiempo en que se desintegra la mitad de lo que hay. En cada vida media se va la mitad de lo que queda, no una cantidad fija: de 16 g quedan 8, y luego 4. Tras n vidas medias, la cantidad inicial, m₀, queda dividida entre 2ⁿ, así que nunca se acaba de golpe.',
      ecuacion: [{ llave: [mS], nota: 'lo que queda', color: 'c-o' }, ' = ', { frac: [m0S, pot2(nS)] }, '   ·   ', { llave: [nS], nota: 'vidas medias', color: 'c-h' }, ' = ', { frac: [tS, thS] }],
      // Auditoría conceptual (30 nov, docs/investigacion/encargo-3/A-quimica.md, ficha Q42): la mitad exacta vale para muchísimos átomos.
      condicion: 'hay muchísimos átomos y el tiempo t y la vida media están en la misma unidad; si uno va en días y el otro en semanas, n sale mal. Lo desintegrado es m₀ − m, y la fracción que queda es 1/2ⁿ.',
      voz: 'Cada vida media parte en dos lo que queda.',
    },
    mundo: MUNDO_VIDA,
    // Así se resuelve: el mismo tipo que «Ahora tú» con la misma semilla, pero otro caso (caso6(s, true)).
    resuelve: {
      pieza: 'quim-cocina',
      generar(s) {
        const c = caso6(s, true), base = { enunciado: c.pregunta, datos: c.datos };
        if (c.tipo === 0) return Object.assign(base, {
          pasos: [
            { tipo: 'pide', texto: ['Piden la masa ', mS, ' que queda dentro de ', v6t(anos6(c.t)), '.'] },
            { tipo: 'regla', texto: 'Primero cuento cuántas vidas medias caben en el tiempo, y después divido entre 2 una vez por cada una.', ecuacion: [nS, ' = ', { frac: [tS, thS] }, ';  ', mS, ' = ', { frac: [m0S, pot2(nS)] }] },
            { tipo: 'cuentas', texto: 'Divido el tiempo entre la vida media para contar las mitades, y divido la masa inicial entre 2 elevado a ese número.', ecuacion: [nS, ' = ', { frac: [v6t(ent6(c.t)), v6v(ent6(c.x.vm))] }, ' = ', v6n(String(c.n)), ';  ', mS, ' = ', { frac: [v6m(String(c.m0)), pot2(v6n(String(c.n)))] }, ' = ', v6m(g6(c.d.queda))] },
            { tipo: 'sentido', texto: `Comprobación: de mitad en mitad, ${[...Array(c.n + 1).keys()].map(k => ent6(c.m0 / 2 ** k)).join(' → ')} g.` },
          ],
          respuesta: [v6m(g6(c.d.queda))] });
        if (c.tipo === 1) {
          const vm = c.c14 ? VM_C14 : c.x.vm, u = c.c14 ? 'años' : c.x.u;
          return Object.assign(base, {
            pasos: [
              { tipo: 'pide', texto: ['Piden el tiempo ', tS, ' que pasó.'] },
              { tipo: 'datos', texto: 'Escribo lo que queda como una fracción con una potencia de 2.', ecuacion: [v6m(`1/${2 ** c.n}`), ' = 1/', pot2(v6n(String(c.n))), ': ', v6n(String(c.n)), ' vidas medias'] },
              { tipo: 'regla', texto: 'El tiempo que pasó es n veces la vida media, porque cada mitad tarda una vida media.', ecuacion: [tS, ' = ', nS, ' · ', thS] },
              { tipo: 'cuentas', texto: 'Multiplico las vidas medias por lo que dura cada una.', ecuacion: [tS, ' = ', v6n(String(c.n)), ' · ', v6v(ent6(vm)), ' = ', v6t(`${ent6(c.t)} ${u}`)] },
              { tipo: 'sentido', texto: 'Comprobación: mientras menos queda, más tiempo pasó, y con 1/2 habría pasado una sola vida media.' },
            ],
            respuesta: [v6t(`${c.c14 ? 'Unos ' : ''}${ent6(c.t)} ${u}`)] });
        }
        if (c.tipo === 2) return Object.assign(base, {
          pasos: [
            { tipo: 'pide', texto: 'Piden el porcentaje que se desintegra, no el que queda.' },
            { tipo: 'regla', texto: 'Veo cuántas vidas medias caben y qué fracción queda; lo desintegrado es lo que falta para el 100 %.', ecuacion: [nS, ' = ', { frac: [tS, thS] }, ';  queda 1/', pot2(nS)] },
            { tipo: 'cuentas', texto: 'Cuento las vidas medias, calculo lo que queda y lo resto del 100 %.', ecuacion: [nS, ' = ', { frac: [v6t(String(c.t)), v6v(String(c.x.vm))] }, ' = ', v6n(String(c.n)), ';  queda ', v6m(pc6(c.d.fraccionQueda)), ';  100 % − ', v6m(pc6(c.d.fraccionQueda)), ' = ', v6m(pc6(c.d.fraccionDesintegrada))] },
            { tipo: 'sentido', texto: 'Comprobación: lo que queda más lo desintegrado da 100 %.' },
          ],
          respuesta: [v6m(pc6(c.d.fraccionDesintegrada))] });
        if (c.tipo === 3) return Object.assign(base, c.curva ? { dibujo: c.dibujo } : {}, {
          pasos: c.curva ? [
            { tipo: 'pide', texto: ['Piden la vida media ', thS, ', el tiempo en que queda la mitad.'] },
            { tipo: 'regla', texto: 'La vida media es el tiempo en que la masa baja a la mitad de la inicial.' },
            { tipo: 'cuentas', texto: `Al inicio hay ${c.m0} g; la mitad son ${c.m0 / 2} g, y la curva pasa por ahí en la primera marca del tiempo.`, ecuacion: [v6m(`${c.m0} g`), ' ÷ 2 = ', v6m(`${c.m0 / 2} g`), ' → ', thS, ' = ', v6v(anos6(c.x.vm))] },
            { tipo: 'sentido', texto: `Comprobación: en la marca siguiente quedan ${c.m0 / 4} g, la mitad de la mitad.` },
          ] : [
            { tipo: 'pide', texto: ['Piden la vida media ', thS, '.'] },
            { tipo: 'datos', texto: 'Cuento cuántas veces se parte en dos la masa para pasar de la primera a la segunda.', ecuacion: [v6m(String(c.m0)), ' → ', v6m(String(c.m0 / 2)), ' → ', v6m(String(c.m0 / 4)), ': ', v6n('2'), ' vidas medias'] },
            { tipo: 'regla', texto: 'Esas vidas medias caben en el tiempo dado, así que la vida media es el tiempo entre n.', ecuacion: [thS, ' = ', { frac: [tS, nS] }] },
            { tipo: 'cuentas', texto: 'Divido el tiempo entre las 2 vidas medias.', ecuacion: [thS, ' = ', { frac: [v6t(ent6(c.t)), v6n('2')] }, ' = ', v6v(anos6(c.x.vm))] },
            { tipo: 'sentido', texto: 'Comprobación: dos vidas medias de ese largo dejan la cuarta parte, como dice el enunciado.' },
          ],
          respuesta: [v6v(anos6(c.x.vm))] });
        if (c.mezcla) return Object.assign(base, {
          pasos: [
            { tipo: 'pide', texto: 'Piden la fracción de la dosis que queda.' },
            { tipo: 'datos', texto: `Paso el tiempo a la misma unidad que la vida media: ${c.eq}.`, ecuacion: [tS, ' = ', v6t(`${c.n * c.x.vm} ${c.x.u}`)] },
            { tipo: 'regla', texto: 'Veo cuántas vidas medias caben en ese tiempo y qué fracción queda.', ecuacion: [nS, ' = ', { frac: [tS, thS] }, ';  queda 1/', pot2(nS)] },
            { tipo: 'cuentas', texto: 'Cuento las vidas medias y escribo la fracción que queda.', ecuacion: [nS, ' = ', { frac: [v6t(String(c.n * c.x.vm)), v6v(String(c.x.vm))] }, ' = ', v6n(String(c.n)), ';  1/', pot2(v6n(String(c.n))), ' = ', v6m(fr6(c.q))] },
            { tipo: 'sentido', texto: `Comprobación: ${c.n} vidas medias de ${c.x.vm} ${c.x.u} suman ${c.n * c.x.vm} ${c.x.u}, el tiempo dado.` },
          ],
          respuesta: [v6m(fr6(c.q))] });
        return Object.assign(base, {
          pasos: [
            { tipo: 'pide', texto: ['Piden la masa ', mS, ` que queda a los ${anos6(c.t2)}.`] },
            { tipo: 'datos', texto: 'De la primera masa a la segunda, la masa se parte 2 veces en dos: pasaron 2 vidas medias.', ecuacion: [thS, ' = ', { frac: [v6t(ent6(c.t1)), v6n('2')] }, ' = ', v6v(anos6(c.x.vm))] },
            { tipo: 'regla', texto: 'Con la vida media cuento las que caben en el nuevo tiempo, n, y con n calculo la masa que queda.', ecuacion: [nS, ' = ', { frac: [tS, thS] }, ';  ', mS, ' = ', { frac: [m0S, pot2(nS)] }] },
            { tipo: 'cuentas', texto: 'Cuento las vidas medias y divido la masa inicial.', ecuacion: [nS, ' = ', { frac: [v6t(ent6(c.t2)), v6v(ent6(c.x.vm))] }, ' = ', v6n('5'), ';  ', mS, ' = ', { frac: [v6m(String(c.m0)), pot2(v6n('5'))] }, ' = ', v6m(g6(c.d.queda))] },
            { tipo: 'sentido', texto: 'Comprobación: en el primer tiempo no se fue la mitad sino tres cuartos, y por eso ese tiempo no es la vida media.' },
          ],
          respuesta: [v6m(g6(c.d.queda))] });
      },
    },
    ahoraTu: {
      pieza: 'quim-cocina',
      voz: 'Cuenta cuántas veces se parte en dos.',
      generar(s) {
        const c = caso6(s, false);
        let solucion;
        if (c.tipo === 0) solucion = { texto: `En ese tiempo caben ${c.n} vidas medias, así que la masa se divide ${c.n} veces entre 2: cada vida media se lleva la mitad de lo que quedaba.`, ecuacion: [mS, ' = ', { frac: [v6m(String(c.m0)), pot2(v6n(String(c.n)))] }, ' = ', v6m(g6(c.d.queda))] };
        else if (c.tipo === 1) solucion = { texto: `Quedar 1/${2 ** c.n} es partir ${c.n} veces en dos, así que pasaron ${c.n} vidas medias, y cada una dura lo mismo.`, ecuacion: [tS, ' = ', v6n(String(c.n)), ' · ', v6v(ent6(c.c14 ? VM_C14 : c.x.vm)), ' = ', v6t(`${ent6(c.t)} ${c.c14 ? 'años' : c.x.u}`)] };
        else if (c.tipo === 2) solucion = { texto: `Caben ${c.n} vidas medias, así que queda ${pc6(c.d.fraccionQueda)}; lo desintegrado es lo que falta para llegar al 100 %.`, ecuacion: [v6m(pc6(c.d.fraccionDesintegrada))] };
        else if (c.tipo === 3) solucion = c.curva ? { texto: `La vida media es el tiempo en que queda la mitad. La mitad de ${c.m0} g son ${c.m0 / 2} g, y la curva pasa por ese valor en esta marca del tiempo.`, ecuacion: [thS, ' = ', v6v(anos6(c.x.vm))] }
          : { texto: 'Pasar a la cuarta parte es partir 2 veces en dos, así que en ese tiempo caben 2 vidas medias, y el tiempo se divide entre 2.', ecuacion: [thS, ' = ', { frac: [v6t(ent6(c.t)), v6n('2')] }, ' = ', v6v(anos6(c.x.vm))] };
        else if (c.mezcla) solucion = { texto: `Con el tiempo pasado a ${c.x.u}, la misma unidad de la vida media, caben ${c.n} vidas medias, y queda 1/${2 ** c.n} de la dosis.`, ecuacion: ['1/', pot2(v6n(String(c.n))), ' = ', v6m(fr6(c.q))] };
        else solucion = { texto: 'La vida media sale de las 2 mitades del primer tramo: es el primer tiempo entre 2. Con ella, en el tiempo pedido caben 5 vidas medias.', ecuacion: [mS, ' = ', { frac: [v6m(String(c.m0)), pot2(v6n('5'))] }, ' = ', v6m(g6(c.d.queda))] };
        return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujo, opciones: c.opciones, solucion };
      },
    },
  };

  // ---------- Laboratorio ----------
  // Mesa «Separar o transformar» (Mesa 7, 22 dic 2026; docs/3d.md): cuatro separaciones y dos cambios, uno físico y uno
  // químico, con las partículas a la vista. Todo sale de nucleo/materia3d.js: la figura, la lectura y los retos.
  // El control «Avance» va en % (0 a 100); el motor lo recibe de 0 a 1. Al destilar la mezcla es de 200 g, para que toda
  // la sal quepa disuelta (unos 36 g de NaCl por cada 100 g de agua): el motor lo comprueba en su prueba.
  // Colores de la lectura: naranja la sustancia que fija «Cantidad», turquesa el agua, violeta el CO₂.
  const m3 = val => materia3d().escena({ caso: val.caso, m: val.m, t: (val.t || 0) / 100 });
  const g3 = x => vO(`${f(x, 1)} g`), a3 = x => vI(`${f(x, 1)} g`), c3 = x => ({ v: 'c-f', t: `${f(x, 1)} g` });
  const terminado = q => m3(q).listo;
  const mesaMateria3d = {
    id: 'separar-3d', titulo: 'Separar o transformar', pieza: 'quim-materia-3d',
    consigna: 'Elige un montaje: funciona solo, más rápido que en la realidad. Gíralo y sigue a las partículas, dibujadas enormes. Cambia la cantidad.',
    controles: [
      { id: 'caso', etiqueta: 'Montaje', inicio: 'filtrar', opciones: [{ valor: 'filtrar', texto: 'Filtrar arena' }, { valor: 'destilar', texto: 'Destilar agua con sal' }, { valor: 'iman', texto: 'Imán y limaduras' },
        { valor: 'decantar', texto: 'Decantar aceite' }, { valor: 'yodo', texto: 'Calentar yodo' }, { valor: 'papel', texto: 'Quemar papel' }] },
      { id: 'm', etiqueta: 'Cantidad', color: 'c-o', min: 10, max: 40, paso: 10, inicio: 20, unidad: 'g', decimales: 0 },
      { id: 't', etiqueta: 'Avance', min: 0, max: 100, paso: 5, inicio: 0, unidad: '%', decimales: 0, auto: { velocidad: 10, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: m3(val).datos, estado: {} }),
    lectura: val => {
      const q = m3(val).masas;
      if (val.caso === 'filtrar') return ['En el papel: ', g3(q.solido), ' de arena; agua filtrada: ', a3(q.pasa)];
      if (val.caso === 'destilar') return ['En el matraz: ', g3(q.solido), ' de sal; agua destilada: ', a3(q.pasa)];
      if (val.caso === 'iman') return ['Hierro en el imán: ', g3(q.pasa), '; en la bandeja: ', g3(q.queda)];
      if (val.caso === 'decantar') return ['Aceite arriba: ', g3(q.solido), '; agua en el vaso: ', a3(q.pasa)];
      if (val.caso === 'yodo') return ['Yodo sólido: ', g3(q.queda), '; yodo gas: ', g3(q.pasa)];
      return ['Papel: ', g3(q.queda), '; CO₂: ', c3(q.CO2), '; agua: ', a3(q.H2O)];
    },
    invitaciones: [
      { texto: 'Guarda terminados el yodo que se calienta y el papel que se quema.',
        logrado: (val, gs) => ['yodo', 'papel'].every(c => gs.some(q => q.caso === c && terminado(q))),
        bien: 'El yodo sigue siendo I₂: cambio físico. El papel formó CO₂ y H₂O: cambio químico.',
        pista: 'Lleva el avance hasta el final en cada uno y guárdalo.' },
      { texto: 'Pausa el filtro cuando en el vaso haya entre 35 y 45 g de agua.',
        logrado: val => val.caso === 'filtrar' && m3(val).masas.pasa >= 35 && m3(val).masas.pasa <= 45,
        bien: 'El agua atraviesa el papel; los granos de arena no caben por sus huecos.',
        pista: 'Mueve el avance cerca de la mitad.' },
      { texto: 'Destila hasta que en el matraz queden solo 30 g de sal.',
        logrado: val => val.caso === 'destilar' && val.m === 30 && terminado(val),
        bien: 'El agua hierve y se va como vapor. La sal se queda en el matraz.',
        pista: 'Elige la cantidad de sal y lleva el avance hasta el final.' },
      { texto: 'Pausa el imán cuando ya levantó parte del hierro, pero no todo.',
        logrado: val => val.caso === 'iman' && m3(val).masas.pasa > 0 && !terminado(val),
        bien: 'El imán atrae al hierro y no a la arena. Ninguno cambia de sustancia.',
        pista: 'Detén el avance con el imán sobre la bandeja.' },
      { texto: 'Con el embudo de llave, junta justo 80 g de agua sin una gota de aceite.',
        logrado: val => val.caso === 'decantar' && m3(val).masas.pasa === 80,
        bien: 'El aceite es menos denso y flota: por eso el agua sale primero.',
        pista: 'La mezcla pesa 100 g: ¿cuánto aceite debe tener?' },
      { texto: 'Quema papel hasta formar más de 50 g de CO₂.',
        logrado: val => val.caso === 'papel' && m3(val).masas.CO2 > 50,
        bien: 'Hay más CO₂ que papel quemado: el oxígeno del frasco también puso masa.',
        pista: 'Con más papel se forma más CO₂.' },
    ],
  };
  // Mesa 1: 10 g de hielo desde la temperatura que se elija, al nivel del mar, hasta pasar los 100 °C: aparece la meseta
  // de hervir junto a la de fundir. En calorías, con valores de libro: hielo y vapor 0,5 cal/(g·°C), agua 1; fusión 80 y
  // ebullición 540 cal/g.
  const M_LAB = 10, CE_VAPOR = 0.5, QMAX = 8;
  function tramos(t0) {
    const a = M_LAB * CE_HIELO * -t0 / 1000, b = a + M_LAB * LF4 / 1000, c = b + M_LAB * CE_AGUA * 100 / 1000, d = c + M_LAB * LV4 / 1000;
    return { a, b, c, d };
  }
  function estadoLab(t0, q) {
    const k = tramos(t0);
    if (q <= k.a) return { T: t0 + q * 1000 / (M_LAB * CE_HIELO), lee: 'hielo' };
    if (q <= k.b) return { T: 0, lee: `fundido ${f(100 * (q - k.a) / (k.b - k.a), 0)} %` };
    if (q <= k.c) return { T: (q - k.b) * 1000 / (M_LAB * CE_AGUA), lee: 'agua líquida' };
    if (q <= k.d) return { T: 100, lee: `hervido ${f(100 * (q - k.c) / (k.d - k.c), 0)} %` };
    return { T: 100 + (q - k.d) * 1000 / (M_LAB * CE_VAPOR), lee: 'vapor' };
  }
  const dibLab = val => {
    const k = tramos(val.t0), e = estadoLab(val.t0, val.q);
    const curva = [[0, val.t0], [k.a, 0], [k.b, 0], [k.c, 100], [k.d, 100], [QMAX, estadoLab(val.t0, QMAX).T]];
    return coc([{ tipo: 'curva', puntos: curva, hasta: val.q, xmax: QMAX, ymin: -40, ymax: 250, xMarcas: [0, 2, 4, 6], yMarcas: [0, 100, 200],
      x: 'Q (kcal)', y: 'T (°C)', colorX: 'f', colorY: 'd', punto: `${f(e.T, 0)} °C`, titulo: '10 g de agua, al nivel del mar' }],
      { alt: `Curva de calentamiento de 10 g de agua desde ${f(val.t0, 0)} °C: meseta corta a 0 °C (fundir) y meseta larga a 100 °C (hervir). Con ${f(val.q, 1)} kcal está a ${f(e.T, 0)} °C.` });
  };
  // Mesa 2: hasta un gramo que desaparece, contado en balones de gas (cada ícono, 10 000 balones; lo dice el título).
  const dibGramo = val => coc([
    { tipo: 'balanza', titulo: 'Masa que desaparece', carga: 'pizca', pantalla: `${f(val.mg, 0)} mg`, color: 'o' },
    { tipo: 'balones', fila: 1, titulo: 'Cada balón dibujado vale 10 000; la caja punteada, 100 000', valor: balones5(val.mg), por: 10000, total: 20, meta: 100000, color: 'h', rotulos: [{ texto: `unos ${f(redondo(balones5(val.mg)), 0)} balones`, color: 'h' }] },
  ]);
  return {
    unidad: 'quimica.materia-y-energia',
    version: '0.2.0',
    calidad: 2,
    colores: COLORES,
    estado: 'completa',
    // En orden: la paleta de elementos antes que quim-particulas (define las variables --el-*), el motor de la escena
    // antes que la unidad, y quim-particulas antes que quim-vasos (que dibuja sus especies).
    requiere: ['/nucleo/elementos.js', '/plantillas/materia-energia/motor.js', '/nucleo/kit/piezas/quim-particulas.js', '/nucleo/kit/piezas/quim-vasos.js', '/nucleo/kit/piezas/quim-cocina.js',
      '/nucleo/materia3d.js', '/nucleo/kit/piezas/quim-materia-3d.js', '/contenido/escenas/quimica/materia-y-energia.js'],
    historia: {
      texto: 'En el siglo XVIII, para entender una combustión había que decidir qué pesar: solo el sólido o también el aire. Las mediciones de Lavoisier y de otros mostraron que una muestra puede ganar masa al tomar un gas, y por eso importa dónde termina el sistema que se estudia. La relación entre masa y energía llegó mucho después, con la física del siglo XX.',
      pregunta: '¿Qué pesarías para saber si algo pierde masa al quemarse?',
      fuente: { titulo: 'OpenStax, Chemistry 2e, §1.2', url: 'https://openstax.org/books/chemistry-2e/pages/1-2-phases-and-classification-of-matter' },
    },
    // Glosario (docs/teoria.md §4d): las palabras que la unidad estrena en el curso de química.
    glosario: [
      // Idea 1 (17 nov): los cuatro con `simple` son los que el Resumen muestra como «Palabras de esta idea»; ningún
      // ejemplo usa el hielo, que es la predicción de la idea.
      { termino: 'sustancia', formas: ['sustancia pura', 'sustancias puras', 'sustancia', 'sustancias'],
        def: 'Materia formada por una sola clase de partícula, con propiedades fijas: el agua, el oxígeno, la sal.',
        simple: 'Una sola cosa, sin nada mezclado: el azúcar de la azucarera, el oro puro.',
        ejemplos: ['El agua destilada: todas sus partículas son H₂O.', 'El oxígeno de un balón medicinal: solo moléculas O₂.',
          'La sal de mesa: solo NaCl, aunque esté molida en granitos.'],
        ver: ['elemento', 'compuesto', 'mezcla'] },
      { termino: 'elemento', def: 'Sustancia con átomos de una sola clase. No se descompone en otras más simples por medios químicos.',
        simple: 'Átomos de un solo tipo: el oxígeno que respiras o el oro puro.',
        ejemplos: ['El oxígeno O₂: moléculas de dos átomos, los dos de oxígeno.', 'El ozono O₃: tres átomos, todos de oxígeno.',
          'El diamante: solo átomos de carbono.'], ver: ['compuesto'] },
      { termino: 'compuesto', def: 'Sustancia con dos o más clases de átomos unidos en proporción fija.',
        ejemplos: ['El agua H₂O: siempre 2 átomos de hidrógeno por 1 de oxígeno.', 'El dióxido de carbono CO₂: 1 carbono y 2 oxígenos unidos.',
          'La sal de mesa NaCl: un sodio por cada cloro.'], ver: ['elemento', 'molécula'] },
      { termino: 'molécula', def: 'Grupo de átomos unidos que viaja junto: la partícula más pequeña de muchas sustancias.',
        ejemplos: ['Una molécula de CO₂ lleva 1 carbono y 2 oxígenos: 3 átomos.', 'Una molécula de agua: 1 oxígeno y 2 hidrógenos.',
          'Una molécula de O₂: dos átomos de oxígeno unidos.'], ver: ['compuesto'] },
      { termino: 'mezcla', formas: ['mezcla', 'mezclas'], def: 'Dos o más sustancias juntas que no se unen químicamente y se pueden separar por medios físicos.',
        simple: 'Varias cosas juntas que se pueden volver a separar: la limonada, el aire.',
        ejemplos: ['Agua con azúcar: moléculas de agua y de azúcar sueltas, en una fase.', 'El aire: nitrógeno, oxígeno y otros gases repartidos parejo.',
          'Agua con aceite: dos sustancias en dos capas.'],
        ver: ['mezcla homogénea', 'mezcla heterogénea'] },
      { termino: 'mezcla homogénea', formas: ['mezcla homogénea', 'mezclas homogéneas'],
        def: 'Mezcla que se ve igual en todas sus partes: tiene una sola fase.',
        ejemplos: ['Agua con azúcar bien disuelta.', 'El aire limpio y seco.', 'El bronce: cobre y estaño fundidos juntos.'], ver: ['fase'] },
      { termino: 'mezcla heterogénea', formas: ['mezcla heterogénea', 'mezclas heterogéneas'],
        def: 'Mezcla en la que se distinguen partes distintas: tiene dos o más fases.',
        ejemplos: ['Agua con aceite: dos capas.', 'Agua con arena: la arena se asienta en el fondo.', 'El granito: se ven granos de distintos colores.'], ver: ['fase'] },
      { termino: 'fase', formas: ['fase', 'fases'], def: 'Parte de un sistema con las mismas propiedades en todos sus puntos, separada de las otras por un borde.',
        simple: 'Una zona pareja con borde: el aceite sobre el agua forma una aparte.',
        ejemplos: ['Agua con aceite: dos fases, una sobre otra.', 'Agua con azúcar disuelto: una sola fase.',
          'Agua con arena en el fondo: dos fases, la del agua y la de la arena.'], ver: ['componente'] },
      { termino: 'destilar', formas: ['destilar', 'destila', 'destilación'], def: 'Separar un líquido hirviéndolo y enfriando su vapor hasta que vuelva a ser líquido.',
        ejemplos: ['Sacar agua pura del agua con sal.', 'Obtener pisco a partir de vino.', 'Preparar el agua destilada de una batería de auto.'], ver: ['mezcla homogénea'] },
      { termino: 'decantar', formas: ['decantar', 'decanta', 'decantación'], def: 'Separar dos partes de una mezcla que se acomodan una sobre otra, dejando salir solo una.',
        ejemplos: ['Dejar salir el agua que queda debajo del aceite.', 'Verter el agua clara cuando la arena ya se asentó.', 'Retirar la grasa que flota en un caldo.'], ver: ['mezcla heterogénea', 'densidad'] },
      { termino: 'componente', formas: ['componente', 'componentes'], def: 'Cada sustancia distinta de un sistema o de una mezcla.',
        ejemplos: ['Agua con azúcar: dos componentes, el agua y el azúcar.', 'Agua con aceite y arena: tres componentes.',
          'El agua destilada: un solo componente.'], ver: ['fase', 'mezcla'] },
      // Vuelven «especie» y «energía» (Gerson, 17 nov: el tope del glosario sube a 30 términos).
      { termino: 'especie', formas: ['especie', 'especies', 'clase de partícula', 'clases de partícula'], def: 'Cada tipo distinto de partícula que hay en una muestra: las partículas de un mismo tipo son iguales entre sí.',
        ejemplos: ['Agua con azúcar: dos especies, las moléculas de agua y las de azúcar.', 'El agua destilada: una sola especie, la molécula de agua.',
          'El aire seco: varias especies, como las moléculas de nitrógeno y las de oxígeno.'], ver: ['sustancia', 'mezcla'] },
      // Idea 3 (17 nov): los tres cambios, con su `simple`; lo nuclear con el carbono-14 (el hueso y la madera) y el Sol,
      // marcado «idea 5»; sin el uranio que se parte (auditoría, B8) ni radiactividad ni vida media (las estrena la idea 6).
      // El ejemplo de «intensiva» es la dureza y no la temperatura: con dos tazas a 70 °C casi daba la respuesta del
      // Predice de las ollas (auditoría, M10).
      { termino: 'cambio físico', formas: ['cambio físico', 'cambios físicos'],
        def: 'Transformación en la que las partículas siguen siendo las mismas: cambian de orden, de lugar o de estado.',
        simple: 'Cambia la forma o el estado, no la cosa: el hielo derretido es agua.',
        ejemplos: ['Fundir hielo: antes y después hay moléculas de H₂O.', 'Secar la ropa: el agua pasa a vapor y sigue siendo agua.',
          'Romper un vidrio: los pedazos son del mismo vidrio.'], ver: ['cambio químico'] },
      { termino: 'cambio químico', formas: ['cambio químico', 'cambios químicos'],
        def: 'Transformación en la que aparecen sustancias nuevas, armadas con los mismos átomos reordenados.',
        simple: 'Aparece algo nuevo: el clavo que se oxida, la leche que se agria.',
        ejemplos: ['El hierro que se oxida forma óxido de hierro.', 'El gas de la hornilla arde y forma dióxido de carbono y agua.',
          'La chicha fermenta: el azúcar pasa a alcohol y CO₂.'], ver: ['cambio físico', 'cambio nuclear'] },
      { termino: 'cambio nuclear', formas: ['cambio nuclear', 'cambios nucleares', 'proceso nuclear', 'procesos nucleares'],
        def: 'Transformación del núcleo de los átomos: el elemento pasa a ser otro y se libera mucha energía.',
        simple: 'Un átomo se vuelve de otro elemento, como en un hueso muy antiguo.',
        ejemplos: ['En un hueso antiguo, algunos átomos de carbono-14 pasan a nitrógeno-14.',
          'En la madera de un tronco muy viejo, el carbono-14 también pasa a nitrógeno-14.',
          'En el Sol, núcleos de hidrógeno se unen y forman helio (lo verás en la idea 5).'], ver: ['cambio químico'] },
      { termino: 'estado de agregación', simple: 'Si algo es sólido, líquido o gas: hielo, agua y vapor.', formas: ['estado de agregación', 'estados de agregación'],
        def: 'Forma en que se juntan las partículas: sólido (en su sitio), líquido (se deslizan) o gas (vuelan separadas).',
        ejemplos: ['El hielo es agua en estado sólido.', 'El agua de la olla está en estado líquido.', 'El vapor que sale de la olla es agua en estado gaseoso.'],
        ver: ['cambio físico', 'fase'] },
      // Idea 4 (17 nov): en calorías, con cₑ para el calor específico (la c es la de la luz, idea 5). El `simple` del
      // calor latente no dice qué hace el termómetro (es la predicción).
      { termino: 'energía', simbolo: 'E', def: 'Lo que permite calentar, mover o transformar algo. Se mide en joules (J) o en calorías (cal).',
        ejemplos: ['La hornilla le da energía al agua de la olla y la calienta.', 'Al quemarse, el gas de un balón libera energía como calor y luz.',
          'Al caminar, una persona gasta energía; al comer, la recupera.'], ver: ['calor sensible', 'calor latente'] },
      { termino: 'calor sensible', def: 'Calor que sube o baja la temperatura de un cuerpo sin cambiarle el estado.',
        simple: 'El calor que calienta algo sin fundirlo ni hervirlo, como al entibiar el mate.',
        ejemplos: ['Calentar 500 g de agua de 20 °C a 30 °C: 5000 cal.', 'Entibiar el agua del mate antes de que hierva.', 'Calentar una olla de aluminio vacía.'],
        ver: ['calor específico', 'calor latente'] },
      { termino: 'calor latente', simbolo: 'L', medida: 'cal/g', def: 'Calor que cambia el estado de un gramo de una sustancia, a temperatura fija.',
        simple: 'El calor que se gasta en fundir un hielo o en hervir agua.',
        ejemplos: ['Fundir 1 g de hielo pide 80 cal.', 'Hervir 1 g de agua pide 540 cal.', 'Fundir 200 g de hielo: 200 · 80 = 16 000 cal.'],
        ver: ['calor sensible', 'estado de agregación'] },
      { termino: 'calor específico', simbolo: 'cₑ', medida: 'cal/(g·°C)', def: 'Calor que necesita un gramo de una sustancia para subir 1 °C.',
        simple: 'Cuánto calor pide un gramo para subir un grado: el agua pide mucho.',
        ejemplos: ['Agua líquida: 1 cal/(g·°C).', 'Hielo: unos 0,5 cal/(g·°C).', 'Hierro: unos 0,11 cal/(g·°C); por eso se calienta rápido.'],
        ver: ['calor sensible'] },
      { termino: 'caloría', formas: ['caloría', 'calorías', 'kilocaloría', 'kilocalorías'], simbolo: 'cal', medida: 'cal',
        def: 'Unidad de calor: lo que sube 1 °C a 1 g de agua. Equivale a unos 4,18 joules.',
        simple: 'Una medida chica de calor: unos 4 joules.',
        ejemplos: ['1 kcal = 1000 cal.', '1000 cal son unos 4180 J.', 'Subir 1 L de agua de 10 °C a 87 °C pide 77 000 cal.'],
        ver: ['calor específico'] },
      // Idea 5 (17 nov): la masa que falta y la fusión del Sol, con su `simple` (ninguno dice que el helio pesa menos:
      // es la predicción).
      { termino: 'defecto de masa', formas: ['defecto de masa', 'masa que falta', 'masa que desaparece'], simbolo: 'Δm', medida: 'kg',
        def: 'Diferencia entre la masa de un sistema antes y después de soltar energía; solo se nota en un proceso nuclear.',
        simple: 'La poquita masa que se pierde al soltar mucha energía, como en un reactor.',
        ejemplos: ['A cada kilogramo de hidrógeno que forma helio en el Sol le faltan unos 7 g.', 'Al combustible de un reactor nuclear, por cada kilogramo, le faltan unos 0,9 g.',
          'Al quemar un balón de gas faltan unos 5 × 10⁻⁹ kg: no se mide.'], ver: ['fusión nuclear', 'cambio nuclear'] },
      { termino: 'fusión nuclear', formas: ['fusión nuclear'],
        def: 'Proceso en que núcleos livianos se unen y forman uno más pesado, liberando muchísima energía.',
        simple: 'Núcleos chicos que se juntan en uno más grande, como en el Sol.',
        ejemplos: ['En el Sol, cuatro núcleos de hidrógeno forman uno de helio.', 'La luz y el calor del Sol salen de la fusión.',
          'Un kilogramo de hidrógeno fusionado da unos 6,4 × 10¹⁴ J.'], ver: ['defecto de masa'] },
      // Idea 6 (17 nov): la vida media (local: en cinética química, la vida media de una reacción tiene su propia
      // definición) y la desintegración, con su `simple` («radiactiva» lo dice la tarjeta 2 de «Lee») (ninguno dice qué queda tras dos vidas medias: es
      // la predicción).
      { termino: 'vida media', formas: ['vida media', 'vidas medias'], simbolo: 't₁/₂', medida: 'años, días u h', local: true,
        def: 'Tiempo en que se desintegra la mitad de los átomos radiactivos que tiene una muestra.',
        simple: 'Lo que tarda una muestra en quedarse con la mitad de sus átomos radiactivos.',
        ejemplos: ['Carbono-14: unos 5730 años.', 'Yodo-131, que se usa en hospitales: unos 8 días.', 'Cobalto-60, que se usa para irradiar alimentos: unos 5,3 años.'],
        ver: ['desintegración'] },
      { termino: 'desintegración', formas: ['desintegración', 'desintegraciones', 'se desintegra', 'se desintegran', 'desintegrarse', 'desintegrado', 'desintegrada', 'desintegra', 'desintegran'],
        def: 'Cambio nuclear en que un átomo inestable pasa, por sí solo, a ser de otro elemento.',
        simple: 'Un átomo que cambia solo de elemento, sin que nadie lo toque.',
        ejemplos: ['El carbono-14 de un hueso se desintegra y deja nitrógeno-14.', 'El yodo-131 de un tratamiento casi se acaba en unas semanas.',
          'El uranio de una roca se desintegra muy despacio: tarda miles de millones de años.'], ver: ['cambio nuclear', 'vida media'] },
      // Idea 2 (17 nov): densidad, intensiva, extensiva y propiedad física, con su `simple` (ninguno nombra la
      // temperatura de ebullición, que es la predicción de la idea).
      { termino: 'densidad', simbolo: 'ρ', medida: 'g/cm³', def: 'Masa de cada unidad de volumen de un material: su masa entre su volumen, ρ = m/V.',
        simple: 'Gramos en cada cm³: por eso el corcho flota y la piedra se hunde.',
        ejemplos: ['Oro: unos 19,3 g en cada cm³.', 'Agua: 1 g en cada cm³, o sea 1 g/mL.', 'Aceite: unos 0,92 g/mL; por eso flota sobre el agua.'],
        ver: ['propiedad intensiva'] },
      { termino: 'propiedad intensiva', formas: ['propiedad intensiva', 'propiedades intensivas', 'intensiva', 'intensivas'],
        def: 'Rasgo de una muestra que no depende de cuánta muestra hay.',
        simple: 'No cambia con la cantidad: un vaso de chicha sabe como la jarra entera.',
        ejemplos: ['La densidad: un anillo de oro y un lingote de oro tienen la misma.', 'El color del cobre: igual en un alambre que en una olla.',
          'La dureza: un clavo y una varilla del mismo hierro son igual de duros.'],
        ver: ['propiedad extensiva', 'densidad'] },
      { termino: 'propiedad extensiva', formas: ['propiedad extensiva', 'propiedades extensivas', 'extensiva', 'extensivas'],
        def: 'Rasgo de una muestra que depende de cuánta muestra hay: crece si hay más.',
        simple: 'Lo que crece con la cantidad: medio saco de papa pesa la mitad.',
        ejemplos: ['La masa: dos sacos de papa pesan el doble que uno.', 'El volumen: 3 L de agua ocupan el triple que 1 L.',
          'El calor para hervir: más agua pide más calor.'],
        ver: ['propiedad intensiva'] },
      { termino: 'propiedad física', formas: ['propiedad física', 'propiedades físicas'],
        def: 'Rasgo de una sustancia que se observa o se mide sin transformarla en otra.',
        simple: 'Lo que mides sin convertir la sustancia en otra: el color del cobre.',
        ejemplos: ['La densidad del cobre: unos 8,9 g/cm³.', 'El color amarillo del azufre.', 'La temperatura a la que se funde el hielo: 0 °C.'],
        ver: ['propiedad química'] },
      { termino: 'propiedad química', formas: ['propiedad química', 'propiedades químicas'],
        def: 'Rasgo de una sustancia que solo se ve cuando se transforma en otra.',
        ejemplos: ['Que el gas de un balón arda.', 'Que el hierro se oxide con el aire húmedo.', 'Que el cobre se cubra de una capa verde con los años.'],
        ver: ['propiedad física', 'cambio químico'] },
    ],
    // Laboratorio (docs/teoria.md §4b): mesas sin preguntas. La primera lleva el hielo hasta vapor, con las dos mesetas
    // (fundir y hervir); la segunda llega a un gramo y lo traduce a balones de gas. Las lecturas dicen
    // entradas y resultado, para que un caso guardado se lea solo.
    laboratorio: [
      mesaMateria3d,
      {
        id: 'hielo-a-vapor', titulo: 'Del hielo al vapor', pieza: 'quim-cocina',
        consigna: 'El calor entra solo y el punto recorre la curva. Compara el largo de las dos mesetas y elige a qué temperatura empieza el hielo.',
        controles: [
          { id: 't0', etiqueta: 'T inicial del hielo', min: -40, max: 0, paso: 5, inicio: -20, unidad: '°C', decimales: 0 },
          { id: 'q', etiqueta: 'Calor entregado, Q', color: 'c-f', min: 0, max: QMAX, paso: 0.1, inicio: 0.5, unidad: 'kcal', decimales: 1, auto: { velocidad: 0.6 } },
        ],
        dibujo: val => dibLab(val),
        lectura: val => { const e = estadoLab(val.t0, val.q); return [vD(`${f(val.t0, 0)} °C`), ' + ', dR(`${f(val.q, 1)} kcal`), ' → ', vD(`${f(e.T, 0)} °C`), `, ${e.lee}`]; },
        arrastres: [{ id: 'calor', etiqueta: 'punto de la curva: calor entregado', color: 'c-f',
          donde: val => { const g = Kit.piezas['quim-cocina'].geoCurva(dibLab(val).datos, 0); return { x: g.X(val.q), y: g.Y(estadoLab(val.t0, val.q).T) }; },
          mover: (pt, val) => { const g = Kit.piezas['quim-cocina'].geoCurva(dibLab(val).datos, 0); return { q: (pt.x - g.x0) / (g.x1 - g.x0) * QMAX }; } }],
        // Retos comprobados (docs/teoria.md §4d): los mira estadoLab, el mismo cálculo que pone el punto en la curva.
        invitaciones: [
          { texto: 'Busca el menor calor con el que todo el hielo ya es agua líquida.',
            logrado: val => estadoLab(val.t0, val.q).lee === 'agua líquida' && estadoLab(val.t0, val.q - 0.1).lee !== 'agua líquida',
            bien: 'Ahí terminó la meseta de fundir. ¿Y si el hielo empieza más frío?' },
          { texto: 'Guarda dos casos con distinto calor y la misma temperatura.',
            logrado: (val, guardados) => guardados.some(a => guardados.some(b => a.q !== b.q
              && Math.abs(estadoLab(a.t0, a.q).T - estadoLab(b.t0, b.q).T) < 1e-9)),
            bien: 'Más calor y el mismo termómetro: ese calor cambió el estado, no la temperatura.' },
          { texto: 'Deja la mitad del agua hervida y la otra mitad líquida, a 100 °C.',
            logrado: val => { const k = tramos(val.t0), x = (val.q - k.c) / (k.d - k.c); return x >= 0.45 && x <= 0.55; },
            bien: 'Vas por la mitad de la meseta larga: hervir pide mucho más calor que fundir.' },
          { texto: 'Calienta el vapor por encima de 120 °C.',
            logrado: val => estadoLab(val.t0, val.q).lee === 'vapor' && estadoLab(val.t0, val.q).T > 120,
            bien: 'Sin cambio de estado, el calor específico manda otra vez: la curva vuelve a subir.' },
        ],
      },
      {
        id: 'gramo-carbon', titulo: 'Un gramo contra el gas', pieza: 'quim-cocina',
        consigna: 'Sube la masa que desaparece hasta un gramo. Cada balón dibujado vale por diez mil balones de gas de cocina.',
        controles: [{ id: 'mg', etiqueta: 'Masa que desaparece, Δm', color: 'c-o', min: 10, max: 1000, paso: 10, inicio: 100, unidad: 'mg', decimales: 0 }],
        dibujo: val => dibGramo(val),
        lectura: val => potCorto([vO(`${f(val.mg, 0)} mg`), ' → ', dR(`${cien(Motor.energia(val.mg * 1e-6).E)} J`), ': ', vH(`unos ${f(redondo(balones5(val.mg)), 0)} balones`)]),
        // Retos: balones con la misma cuenta de la lectura (E = Δm·c² entre la energía de un balón).
        invitaciones: [
          { texto: 'Busca la menor masa que ya equivale a cien mil balones de gas.',
            logrado: val => balones5(val.mg) >= 1e5 && balones5(val.mg - 10) < 1e5,
            bien: 'Medio gramo basta. ¿Cuántos balones valdría un gramo entero?' },
          { texto: 'Guarda dos casos: uno que libere el triple de energía que el otro.',
            logrado: (val, guardados) => guardados.some(a => guardados.some(b => Math.abs(balones5(a.mg) - 3 * balones5(b.mg)) < 1e-6 * balones5(a.mg))),
            bien: 'Con el triple de masa perdida sale el triple de energía.' },
          { texto: 'Haz que desaparezca un gramo entero de masa.',
            logrado: val => val.mg === 1000,
            bien: 'Un solo gramo vale unos 200 000 balones de gas: c² es enorme.' },
        ],
      },
    ],
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'separar-3d': ['sustancia-mezcla', 'fisico-quimico-nuclear'],
      'hielo-a-vapor': ['calor-sensible-latente'],
      'gramo-carbon': ['masa-energia'],
    },
    ideas: [sustancia, propiedades, cambios, calor, energia, vida],
  };
});
