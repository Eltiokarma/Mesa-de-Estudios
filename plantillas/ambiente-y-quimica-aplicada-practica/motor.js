/*
 * Motor de la práctica «Ambiente y química aplicada» (ambiente-y-quimica-aplicada-practica): arma cada caso de los 20
 * tipos de quimica.ambiente-y-quimica-aplicada. Lo usan el generador (generador.js) y la teoría
 * (contenido/teoria/quimica/ambiente-y-quimica-aplicada.js: «Ahora tú» y «Así se resuelve»). Sin DOM.
 *
 * construir(tipo, rng, banco) → { correcta, clave, errores (3 o 4), enunciado, pregunta, datos, solucion, pasos,
 *   respuesta, _datos }. La última línea de `solucion` es la ecuación o la cadena. banco 'ahoraTu' (práctica y «Ahora
 *   tú») o 'resuelve' (otros casos, para que «Así se resuelve» no repita ninguno).
 * Errores: QA (docs/investigacion/quimica-ambiente-ideas-erroneas.md) y BMH6, documentados; los QM- son hipótesis.
 * Datos del mundo en los enunciados: solo relaciones químicas (masas molares, qué forma cada gas). Las cantidades son
 * del problema, no de un lugar.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MotorAmbientePractica = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const ID = 'ambiente-y-quimica-aplicada-practica', UNIDAD = 'quimica.ambiente-y-quimica-aplicada';
  const VARS = {};
  function hash(texto) { let h = 0x811c9dc5; for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function crear(semilla) {
    let a = typeof semilla === 'number' ? semilla >>> 0 : hash(semilla);
    const sig = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { sig, entero: (min, max) => min + Math.floor(sig() * (max - min + 1)), elegir: lista => lista[Math.floor(sig() * lista.length)],
      barajar: lista => { const l = lista.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sig() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, moneda: () => sig() < 0.5 };
  }
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const dist = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function* combinaciones(l, k, i = 0, acc = []) { if (acc.length === k) { yield acc; return; } for (let j = i; j < l.length; j++) yield* combinaciones(l, k, j + 1, [...acc, l[j]]); }
  // De los errores posibles, los que no dejan a la correcta como la más parecida a todas (se adivinaría sin resolver).
  function elegirSinFuga(correcta, pool) {
    for (const k of [4, 3]) for (const subc of combinaciones(pool, Math.min(k, pool.length))) {
      if (subc.length < 3) continue;
      const lista = [correcta, ...subc.map(e => e.texto)], sc = lista.map(a => lista.reduce((t, x) => t + dist(a, x), 0)), min = Math.min(...sc);
      if (!(sc[0] === min && sc.filter(x => x === min).length === 1)) return subc;
    }
    return null;
  }

  // ---------- Números ----------
  const limpio = x => +(+x).toFixed(6);
  // Coma decimal y miles con espacio desde cinco cifras, como en toda la app.
  const n = (x, d = 3) => { const s = String(+limpio(x).toFixed(d)), [e, dec] = s.split('.'); return (e.replace('-', '').length > 4 ? e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : e) + (dec ? ',' + dec : ''); };
  const cabe = (x, d = 1) => Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-7;
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const pot = k => `10${String(k).split('').map(c => SUP[c]).join('')}`;
  const pl = (k, uno, varios) => `${n(k)} ${k === 1 ? uno : varios}`;

  const DOC = ['QA1', 'QA2', 'QA3', 'QA4', 'QA11', 'QA15', 'QA16', 'QA17', 'QA18', 'BMH6'];
  const err = (id, texto, explicacion) => (texto ? { id, clave: texto, texto, explicacion, respaldo: DOC.includes(id) ? 'documentado' : 'hipotesis', fuente: DOC.includes(id) ? (id === 'BMH6' ? 'docs/investigacion/biomoleculas-ideas-erroneas.md' : 'docs/investigacion/quimica-ambiente-ideas-erroneas.md') : null } : null);
  const paso = (tipo, texto, ecuacion) => (ecuacion ? { tipo, texto, ecuacion: [ecuacion] } : { tipo, texto });
  const caso = (o, tipo) => Object.assign({ clave: o.correcta, respuesta: o.correcta }, o, { _datos: Object.assign({ tipo }, o._datos) });

  // ---------- Líneas de Datos ----------
  const D = {
    inv: 'Efecto invernadero: gases que absorben el infrarrojo que emite la Tierra',
    oz: 'Capa de ozono: O₃ de la estratosfera, que filtra el ultravioleta',
    llu: 'Lluvia ácida: agua con ácidos formados en el aire, con pH menor que 5,6',
    smog: 'Smog fotoquímico: O₃ y otros irritantes formados junto al suelo con luz solar',
    grupos: 'En el agua puede haber partículas sueltas, microbios y sustancias disueltas',
    dis: 'Disuelto: repartido como iones o moléculas sueltas entre las de agua',
    mgl: '1 mg/L quiere decir 1 mg de sustancia en cada litro de agua',
    gm3: '1 m³ son 1000 L, y 1 g son 1000 mg: 1 mg/L es lo mismo que 1 g/m³',
    nut: 'Nutrientes de las algas: compuestos con nitrógeno o con fósforo',
    rec: 'Recolectado: parte de lo desechado que llega a la planta',
    recu: 'Recuperado: parte de lo que llegó a la planta que sale como material nuevo',
    adi: 'Adición: los monómeros abren su doble enlace y se unen sin soltar nada',
    cond: 'Condensación: cada unión entre dos piezas suelta una molécula de H₂O, de 18 g/mol',
    cubo: 'Área de un cubo de arista a: 6a²',
    nm: '1 cm = 10⁷ nm; 1 mm = 10⁶ nm; 1 µm = 10³ nm',
    herr: 'El hierro se herrumbra donde lo tocan a la vez el agua y el oxígeno',
  };

  // =====================================================================================================================
  // Idea 1: cada problema del aire, su cadena
  const AIRE = { invernadero: 'Efecto invernadero', ozono: 'Pérdida de ozono arriba', lluvia: 'Lluvia ácida', smog: 'Smog fotoquímico' };
  const ESL = { invernadero: 'absorbe el infrarrojo que emite la Tierra', ozono: 'suelta cloro en la estratosfera, y ese cloro rompe el O₃', lluvia: 'forma ácidos con el agua y el oxígeno del aire', smog: 'reacciona con la luz del sol y forma O₃ junto al suelo' };
  const FIN = { invernadero: 'sube la temperatura media de la Tierra', ozono: 'llega más ultravioleta al suelo', lluvia: 'el agua de lluvia cae con pH menor que 5,6', smog: 'el aire de la ciudad irrita ojos y pulmones' };
  const AIRE_CASOS = {
    ahoraTu: [['El SO₂ de una fundición de cobre se junta con la humedad de las nubes', 'lluvia', 'SO₂'], ['El CO₂ de los motores se acumula en el aire', 'invernadero', 'CO₂'], ['Los CFC de una refrigeradora antigua suben hasta la estratosfera', 'ozono', 'CFC'],
      ['En una tarde soleada, los NOₓ de los autos se juntan con vapores de gasolina', 'smog', 'NOₓ'], ['El metano que sale de un relleno sanitario se acumula en el aire', 'invernadero', 'CH₄'], ['El NO₂ se une con agua en las nubes y queda HNO₃', 'lluvia', 'NO₂'], ['La luz UV rompe un CFC a 25 km de altura', 'ozono', 'CFC']],
    resuelve: [['El metano que sale de los arrozales se acumula en el aire', 'invernadero', 'CH₄'], ['El SO₃ que se forma en el humo se une con el agua de las nubes', 'lluvia', 'SO₃'], ['Un espray antiguo con CFC libera su gas, que sube muy alto', 'ozono', 'CFC'], ['Los NOₓ de una avenida reciben el sol del mediodía', 'smog', 'NOₓ']],
  };
  function aireCadena(rng, banco) {
    const [frase, k, gas] = rng.elegir(AIRE_CASOS[banco]);
    const si = { invernadero: 'Sería el efecto invernadero si el enunciado hablara de un gas que retiene infrarrojo.', ozono: 'Sería la pérdida de ozono si algo soltara cloro en la estratosfera.', lluvia: 'Sería lluvia ácida si se formaran ácidos con el agua de las nubes.', smog: 'Sería smog si la luz del sol formara O₃ junto al suelo.' };
    const errores = Object.keys(AIRE).filter(j => j !== k).map(j => err((k === 'ozono' && j === 'invernadero') || (k === 'invernadero' && j === 'ozono') ? 'QA1' : k === 'invernadero' && j === 'lluvia' ? 'QA4' : 'QM-CADENA-CRUZADA', AIRE[j], `${si[j]} Aquí el ${gas} ${ESL[k]}.`));
    return caso({ correcta: AIRE[k], errores, enunciado: [`${frase}.`], pregunta: ['¿A qué problema del aire lleva sobre todo?'], datos: [D.inv, D.oz, D.llu, D.smog],
      solucion: [`El ${gas} ${ESL[k]}. Al final de esa cadena, ${FIN[k]}.`, `${gas} → ${AIRE[k].toLowerCase()}`],
      pasos: [paso('pide', 'Piden en cuál de los cuatro problemas del aire termina esa sustancia.'), paso('datos', `La sustancia es ${gas === 'CFC' ? 'un CFC' : gas}, y el enunciado dice dónde está y con qué se encuentra.`),
        paso('regla', 'Cada problema es un cambio distinto. Pregunto qué le pasa a la sustancia en el aire: retiene infrarrojo, suelta cloro muy arriba, forma ácidos o reacciona con la luz del sol.', 'fuente → gas → cambio → daño'),
        paso('aplica', `En este caso, el ${gas} ${ESL[k]}.`), paso('sentido', `Llego al último eslabón de esa cadena: ${FIN[k]}. Es el efecto de «${AIRE[k].toLowerCase()}» y de ningún otro.`)],
      _datos: { k, gas } }, 'aire-cadena');
  }
  // Qué emisión reducir para cortar un problema.
  const REDUCE = {
    ahoraTu: [['En una zona, la lluvia cae con pH 4,3 y daña las hojas de los cultivos', 'lluvia'], ['Una ciudad entre cerros amanece limpia, pero en las tardes de sol su aire irrita los ojos', 'smog'], ['Una estación de la Antártida mide que cada primavera llega más ultravioleta al suelo', 'ozono'], ['La temperatura media de la Tierra sube década tras década', 'invernadero'], ['Las estatuas de mármol de una plaza se gastan por la lluvia, que cae ácida', 'lluvia']],
    resuelve: [['Los árboles de un bosque se debilitan porque la lluvia cae con pH 4,5', 'lluvia'], ['A las tres de la tarde de un día de sol, el O₃ junto al suelo de una ciudad llega a su máximo', 'smog'], ['Sobre la Antártida, cada primavera el ozono de la estratosfera baja', 'ozono']],
  };
  const EMI = { lluvia: ['SO₂ y NOₓ', 'forman ácidos con el agua del aire'], smog: ['NOₓ y vapores orgánicos', 'forman O₃ junto al suelo con la luz del sol'], ozono: ['CFC', 'sueltan en la estratosfera el cloro que rompe el O₃'], invernadero: ['CO₂ y CH₄', 'absorben el infrarrojo de la Tierra'] };
  function aireReduce(rng, banco) {
    const [frase, k] = rng.elegir(REDUCE[banco]);
    const errores = [k !== 'invernadero' && err(k === 'lluvia' ? 'QA4' : k === 'ozono' ? 'QA1' : 'QM-CADENA-CRUZADA', EMI.invernadero[0], k === 'lluvia' ? 'El CO₂ sí vuelve un poco ácida la lluvia, pero la deja en 5,6. Para bajar de ahí hacen falta ácidos más fuertes.' : `Esos gases ${EMI.invernadero[1]}: calientan la Tierra, que es otro problema.`),
      k !== 'ozono' && err(k === 'invernadero' ? 'QA1' : 'QM-CADENA-CRUZADA', 'CFC', k === 'invernadero' ? 'Los CFC también absorben infrarrojo, pero su efecto principal es romper el O₃ de arriba. El gas que más calienta es el CO₂, por la cantidad que se emite.' : 'Los CFC casi no reaccionan cerca del suelo: actúan mucho más arriba, sobre el O₃ de la estratosfera.'),
      k !== 'lluvia' && err('QM-CADENA-CRUZADA', 'SO₂', 'El SO₂ forma ácidos con el agua del aire: con él se corta la lluvia ácida.'),
      err(k === 'lluvia' ? 'QA3' : 'QM-CO-CULPABLE', 'CO', k === 'lluvia' ? 'El CO es tóxico al respirarlo, pero no forma un ácido con el agua de lluvia.' : 'El CO es tóxico al respirarlo de cerca, pero no es la sustancia que mueve esta cadena.'),
      k !== 'smog' && k !== 'lluvia' && err('QM-CADENA-CRUZADA', 'NOₓ y vapores orgánicos', 'Esos gases, con la luz del sol, forman smog junto al suelo.'),
      k === 'lluvia' && err('QM-CADENA-CRUZADA', 'O₃', 'El O₃ irrita junto al suelo y protege arriba, pero no es lo que forma los ácidos de la lluvia.')];
    return caso({ correcta: EMI[k][0], errores, enunciado: [`${frase}.`], pregunta: ['¿Qué emisión hay que reducir para cortar la causa?'], datos: [D.inv, D.oz, D.llu, D.smog],
      solucion: [`El problema es ${{ lluvia: 'la lluvia ácida', smog: 'el smog fotoquímico', ozono: 'la pérdida de ozono de la estratosfera', invernadero: 'el efecto invernadero reforzado' }[k]}. Lo causan sustancias que ${EMI[k][1]}.`, `${EMI[k][0]} → ${AIRE[k].toLowerCase()}`],
      pasos: [paso('pide', 'Piden la sustancia que hay que dejar de emitir, es decir, la que está al comienzo de la cadena.'), paso('datos', `El enunciado describe un efecto: ${{ lluvia: 'una lluvia más ácida que la normal', smog: 'ozono e irritación junto al suelo, con sol', ozono: 'menos ozono en la estratosfera', invernadero: 'una Tierra cada vez más caliente' }[k]}.`),
        paso('regla', 'Recorro la cadena al revés: del daño paso al cambio que lo produjo, y de ahí al gas que lo inició.', 'daño → cambio → gas → fuente'), paso('aplica', `Ese efecto aparece cuando hay gases que ${EMI[k][1]}. Son ${EMI[k][0]}.`),
        paso('sentido', `Recorro la cadena hacia adelante para comprobar: con menos ${EMI[k][0]}, el efecto baja. Reducir otro gas no la cortaría.`)],
      _datos: { k } }, 'aire-reduce');
  }
  // Masa de ácido que sale del SO₂ que se captura o que se emite. S se conserva: 1 mol de SO₂ da 1 mol de H₂SO₄.
  function aireAcido(rng, banco) {
    const m = rng.elegir(banco === 'resuelve' ? [96, 192, 480] : [16, 32, 48, 80, 128, 160, 240, 320, 400]), v = m * 98 / 64, u = rng.elegir(['kg', 't']), t = x => `${n(x)} ${u}`;
    const errores = [err('QM-MASA-IGUAL', t(m), `${t(m)} es la masa del SO₂. El ácido pesa más, porque cada SO₂ suma un O y una molécula de agua.`), err('QM-RAZON-AL-REVES', t(+(m * 64 / 98).toFixed(1)), 'Eso multiplica por 64/98, la razón al revés. Con 98 g de ácido por cada 64 g de SO₂, el resultado tiene que subir.'),
      err('QM-SO3', t(m * 80 / 64), 'Esa es la masa de SO₃, el paso del medio. Todavía le falta unirse con el agua.'), err('QM-SOLO-S', t(m / 2), 'Esa es la masa del azufre que hay en el SO₂: 32 de cada 64. El ácido lleva además H y O.'), err('QM-DOS-MOLES', t(2 * v), 'Eso cuenta dos moléculas de ácido por cada SO₂. Hay un solo átomo de S en cada una: salen de una en una.')];
    return caso({ correcta: t(v), errores, enunciado: [`Una fundición atrapa ${t(m)} de SO₂ antes de que salga por la chimenea y lo convierte todo en ácido sulfúrico.`], pregunta: ['¿Qué masa de H₂SO₄ obtiene?'],
      datos: ['Reacción total: 2 SO₂ + O₂ + 2 H₂O → 2 H₂SO₄', 'Masas molares: SO₂, 64 g/mol; H₂SO₄, 98 g/mol'],
      solucion: ['Cada SO₂ da un H₂SO₄, porque los dos llevan un átomo de S. Por cada 64 de SO₂ salen 98 de ácido.', `${n(m)} · 98/64 = ${t(v)}`],
      pasos: [paso('pide', 'Piden la masa de H₂SO₄ que se obtiene con todo el SO₂ atrapado.'), paso('datos', `Hay ${t(m)} de SO₂, de 64 g/mol, y se busca ácido, de 98 g/mol.`), paso('regla', 'En la ecuación, 2 SO₂ dan 2 H₂SO₄: es uno por uno. En masa, 64 g de SO₂ dan 98 g de ácido, y la misma razón vale en kilogramos o en toneladas.', '64 g de SO₂ → 98 g de H₂SO₄'),
        paso('cuentas', 'Multiplico la masa de SO₂ por la razón entre las dos masas molares.', `${n(m)} · 98/64 = ${t(v)}`), paso('sentido', `El ácido pesa más que el SO₂ porque sumó oxígeno y agua. Compruebo: ${n(v)} entre ${n(m)} da ${n(v / m, 2)}, y 98 entre 64 también.`)],
      _datos: { m, u } }, 'aire-acido');
  }

  // =====================================================================================================================
  // Idea 2: agua clara no es agua segura
  const QUITA = { particula: 'Sedimentar y filtrar', microbio: 'Desinfectar con cloro', disuelto: 'Ninguna: está disuelto' };
  const AGUA = {
    ahoraTu: [['la arena que arrastra el río', 'particula'], ['las bacterias que atravesaron la arena del filtro', 'microbio'], ['el plomo disuelto que dejó una tubería vieja', 'disuelto'], ['los flóculos que se formaron al coagular', 'particula'], ['los virus de un desagüe', 'microbio'], ['la sal del agua de mar', 'disuelto'], ['las hojas trituradas que trae la corriente', 'particula']],
    resuelve: [['el arsénico disuelto de un pozo', 'disuelto'], ['los grumos de arcilla que ya se formaron', 'particula'], ['los parásitos microscópicos que pasaron el filtro y que el cloro sí inactiva', 'microbio'], ['los nitratos disueltos que bajan de una chacra', 'disuelto']],
  };
  const PORQ = { particula: 'es una partícula suelta: se va al fondo o queda atrapada en la arena', microbio: 'son seres vivos muy pequeños: el cloro reacciona con ellos y los inactiva', disuelto: 'está disuelto: atraviesa la arena junto con el agua y el cloro no lo saca' };
  function aguaEtapa(rng, banco) {
    const [cosa, k] = rng.elegir(AGUA[banco]), p = PORQ[k];
    const errores = [k !== 'particula' && err(k === 'microbio' ? 'QA16' : 'QM-FILTRA-DISUELTO', QUITA.particula, `La arena retiene partículas. Pero aquí lo que se quiere sacar ${p}.`), k !== 'microbio' && err('QM-CLORO-TODO', QUITA.microbio, `El cloro inactiva microbios; no saca otras cosas del agua. Y lo que se quiere sacar ${p}.`),
      k !== 'disuelto' && err('QM-DISUELTO-TODO', QUITA.disuelto, `Haría falta otro tratamiento si fueran iones o moléculas repartidos en el agua. Pero lo que se quiere sacar ${p}.`), err('QM-COAGULA-SOLO', 'Coagular, nada más', 'Coagular solo junta partículas en grumos, y los grumos siguen dentro del agua hasta que otra etapa los saca.')];
    return caso({ correcta: QUITA[k], errores, enunciado: [`Una planta de agua potable coagula, sedimenta, filtra y desinfecta. El objetivo es eliminar ${cosa}.`], pregunta: ['¿Qué etapa lo consigue?'], datos: [D.grupos, D.dis],
      solucion: [`Lo que se quiere sacar ${p}.`, `${{ particula: 'partícula → sedimentar y filtrar', microbio: 'microbio → desinfectar', disuelto: 'disuelto → otro tratamiento' }[k]}`],
      pasos: [paso('pide', `Piden la etapa que elimina ${cosa}.`), paso('datos', `Lo clasifico antes de elegir: ${{ particula: 'es una partícula suelta', microbio: 'son microbios', disuelto: 'es una sustancia disuelta' }[k]}.`), paso('regla', 'Cada barrera trabaja con una sola clase. La arena retiene partículas, el cloro inactiva microbios y lo disuelto pide otro tratamiento.'),
        paso('aplica', `Lo que se quiere sacar ${p}.`), paso('sentido', { particula: 'Lo compruebo con el resultado: al sacar las partículas, el agua deja de verse turbia.', microbio: 'Lo compruebo con la otra opción: si bastara la arena, no haría falta clorar el agua que ya salió clara.', disuelto: 'Lo compruebo con un caso de cocina: el agua con sal pasa entera por un colador, y sigue salada.' }[k])],
      _datos: { k } }, 'agua-etapa');
  }
  // Una planta que se salta una etapa: qué queda en el agua.
  const FALTA = {
    ahoraTu: [['coagula, sedimenta y filtra, pero no usa cloro', 'cloro'], ['sedimenta, filtra y clora, pero no agrega coagulante', 'coagulante'], ['coagula, sedimenta, filtra y clora un río que trae plomo disuelto', 'disuelto'], ['coagula, sedimenta y filtra dos veces, en dos lechos de arena, pero no desinfecta', 'cloro'], ['clora y filtra un agua muy turbia sin haber juntado antes la arcilla fina', 'coagulante']],
    resuelve: [['agrega coagulante, deja reposar el agua, la filtra y la envía al pueblo sin clorarla', 'cloro'], ['potabiliza con todas las etapas el agua de un pozo con cobre disuelto', 'disuelto'], ['filtra y clora, aunque se quedó sin sulfato de aluminio, su coagulante', 'coagulante']],
  };
  const RIESGO = { cloro: 'Microbios que no se ven', coagulante: 'Arcilla fina que la enturbia', disuelto: 'Un metal disuelto' };
  function aguaFalta(rng, banco) {
    const [frase, k] = rng.elegir(FALTA[banco]);
    const porque = { cloro: 'nadie inactivó los microbios, y la arena no los retiene a todos', coagulante: 'la arcilla fina no se juntó en flóculos, y suelta casi no se asienta ni queda en la arena', disuelto: 'ninguna de esas etapas saca lo que está disuelto' }[k];
    const otra = { cloro: 'La planta no pasó el agua por cloro: por ahí se escapan los microbios.', coagulante: 'Sin coagulante, la arcilla fina atraviesa la arena.', disuelto: 'El enunciado dice que esa agua trae un metal disuelto, y ninguna etapa lo saca.' };
    const errores = [...Object.keys(RIESGO).filter(j => j !== k).map(j => err(j === 'cloro' ? 'QM-CLORO-OLVIDADO' : j === 'coagulante' ? 'QM-SOLO-TURBIA' : 'QM-DISUELTO-TODO', RIESGO[j], j === 'cloro' ? `La planta sí usa cloro, que inactiva los microbios. El problema es otro: ${porque}.` : j === 'coagulante' ? `La arcilla ya se juntó en flóculos o quedó en la arena. El problema es otro: ${porque}.` : `Nada en el enunciado habla de metales. El problema es otro: ${porque}.`)),
      err('QA16', 'Ninguno: sale lista para beber', `Una planta ${k === 'disuelto' ? 'completa' : 'incompleta'} no asegura el agua. ${otra[k]}`), err('QM-CLORO-DANO', 'Flóculos en el caño', 'Los flóculos son grandes: se van al fondo del tanque o quedan en la arena del filtro.')];
    return caso({ correcta: RIESGO[k], errores, enunciado: [`Una planta ${frase}.`], pregunta: ['¿Qué riesgo principal queda en el agua que reparte?'], datos: [D.grupos, 'Coagulante: sustancia que junta la arcilla fina en grumos, los flóculos'],
      solucion: [`Reviso cada clase por separado. En esta planta, ${porque}.`, `${{ cloro: 'sin desinfección → quedan microbios', coagulante: 'sin coagulante → queda arcilla fina', disuelto: 'sin otro tratamiento → queda el metal' }[k]}`],
      pasos: [paso('pide', 'Piden lo que puede seguir en el agua después de esas etapas.'), paso('datos', `La planta ${frase}.`), paso('regla', 'En el agua puede haber partículas, microbios y sustancias disueltas. Las reviso una por una y busco qué etapa se ocupa de cada una.'),
        paso('aplica', `Hay una clase sin atender: ${porque}.`), paso('sentido', { cloro: 'El agua puede salir transparente y aun así llevar microbios, así que mirarla no basta.', coagulante: 'Es un riesgo que sí se ve: el agua sale turbia, y la turbiedad además protege a los microbios del cloro.', disuelto: 'Es un riesgo que no se ve ni se arregla con más cloro: solo un análisis del agua lo muestra.' }[k])],
      _datos: { k } }, 'agua-falta');
  }
  // Cloro que reaccionó en un tanque: (agregado − residual) · volumen.
  function aguaCloro(rng, banco) {
    const V = rng.elegir(banco === 'resuelve' ? [600, 1500, 3000] : [200, 400, 500, 800, 1000, 2000]), c = rng.elegir([1.5, 2, 2.5, 3]), r = rng.elegir([0.5, 0.6, 0.8, 1]), g = V >= 1000, v = (c - r) * V, t = x => (g ? `${n(x / 1000)} g` : `${n(x)} mg`);
    const errores = [err('QM-CLORO-TODO-REACCIONA', t(c * V), `Esa es toda la masa de cloro que se agregó. Parte sigue en el agua: ${n(r)} mg en cada litro.`), err('QM-CLORO-RESIDUAL', t(r * V), 'Esa es la masa que quedó en el agua, el cloro residual. Piden la que reaccionó.'), err('QM-CLORO-SUMA', t((c + r) * V), 'Eso suma las dos concentraciones. Lo que reaccionó es la diferencia entre lo agregado y lo que quedó.'), err('QM-SIN-VOLUMEN', `${n(c - r)} mg`, 'Esa es la diferencia en un solo litro. Falta multiplicarla por los litros del tanque.')];
    return caso({ correcta: t(v), errores, enunciado: [`A un tanque de ${n(V)} L de agua filtrada se le agregan ${n(c)} mg/L de cloro. Media hora después ${r === 1 ? 'queda' : 'quedan'} ${n(r)} mg/L de cloro libre.`], pregunta: ['¿Qué masa de cloro reaccionó?'], datos: [D.mgl, ...(g ? ['1 g = 1000 mg'] : [])],
      solucion: [`En cada litro reaccionó la diferencia: ${n(c)} − ${n(r)} = ${n(c - r)} mg. Se multiplica por los litros del tanque.`, `(${n(c)} − ${n(r)}) · ${n(V)} = ${n(v)} mg${g ? ` = ${t(v)}` : ''}`],
      pasos: [paso('pide', 'Piden la masa de cloro que se gastó al reaccionar, no la que se agregó.'), paso('datos', `En cada litro había ${n(c)} mg y ${r === 1 ? 'quedó' : 'quedaron'} ${n(r)} mg. El tanque tiene ${n(V)} L.`), paso('regla', 'Lo que reaccionó en un litro es lo agregado menos lo que quedó. En todo el tanque, eso se repite en cada litro.', 'masa que reaccionó = (agregado − residual) · volumen'),
        paso('cuentas', `Resto y multiplico por el volumen${g ? '; al final paso a gramos' : ''}.`, `(${n(c)} − ${n(r)}) · ${n(V)} = ${n(v)} mg${g ? ` = ${t(v)}` : ''}`), paso('sentido', `Se agregaron ${t(c * V)} y quedaron ${t(r * V)}. La diferencia es ${t(v)}. El cloro que queda sirve: sigue protegiendo el agua en las tuberías.`)],
      _datos: { V, c, r } }, 'agua-cloro');
  }

  // =====================================================================================================================
  // Idea 3: eutrofización
  const EUTRO = ['Llegan nitratos y fosfatos', 'Crecen muchas algas', 'Las algas mueren y se hunden', 'Las bacterias gastan el O₂', 'Los peces se asfixian'];
  const LIGA = ['las algas usan esos nutrientes para crecer', 'las algas tapadas por las otras se quedan sin luz y mueren', 'las algas muertas son alimento para las bacterias, que respiran al descomponerlas', 'los peces respiran el O₂ disuelto, y ya casi no hay'];
  function eutroOrden(rng, banco) {
    const lista = banco === 'resuelve' ? [[0, 1], [2, 0], [3, 1]] : [[0, 0], [1, 1], [1, 0], [2, 1], [3, 0]], [i, d] = rng.elegir(lista), ref = d ? EUTRO[i] : EUTRO[i + 1], bien = d ? EUTRO[i + 1] : EUTRO[i], ib = d ? i + 1 : i, ir = d ? i : i + 1;
    const errores = EUTRO.map((t, k) => (k === ir || k === ib ? null : err(k === 1 ? 'QA15' : 'QM-ORDEN-EUTRO', t, `Ese eslabón también está en la cadena, pero ${k < Math.min(ir, ib) ? 'antes' : 'después'}. Entre los dos falta algo: ${k < Math.min(ir, ib) ? LIGA[Math.min(ir, ib) - 1] : LIGA[Math.max(ir, ib)]}.`)));
    return caso({ correcta: bien, errores, enunciado: ['En la eutrofización de un lago, cada hecho causa el siguiente.'], pregunta: [`¿Qué ocurre justo ${d ? 'después' : 'antes'} de «${ref}»?`], datos: [D.nut, 'O₂ disuelto: el oxígeno repartido en el agua, que respiran peces y bacterias'],
      solucion: [`El enlace entre los dos hechos es este: ${LIGA[i]}.`, `${EUTRO[i]} → ${EUTRO[i + 1]}`],
      pasos: [paso('pide', `Piden el hecho vecino, el que va justo ${d ? 'después' : 'antes'}, y no cualquiera de la cadena.`), paso('datos', `El hecho conocido es «${ref}».`), paso('regla', d ? 'Para avanzar un eslabón, pregunto qué causa ese hecho.' : 'Para retroceder un eslabón, pregunto qué hizo falta para que ese hecho ocurriera.'),
        paso('aplica', `La respuesta es que ${LIGA[i]}.`, `${EUTRO[i]} → ${EUTRO[i + 1]}`), paso('sentido', 'Leo los dos en orden y pruebo a quitar el primero: sin él, el segundo no pasaría. Son causa y efecto.')],
      _datos: { i, d } }, 'eutro-orden');
  }
  const VERT = {
    si: { ahoraTu: [['Desagüe doméstico', 'materia con nitrógeno y fósforo'], ['Fertilizante con nitratos', 'nitrógeno'], ['Detergente con fosfatos', 'fósforo'], ['Estiércol de un establo', 'nitrógeno y fósforo'], ['Fertilizante con fosfatos', 'fósforo']], resuelve: [['Guano de isla', 'nitrógeno y fósforo'], ['Agua de una chacra abonada', 'nitratos y fosfatos'], ['Restos de un camal', 'nitrógeno y fósforo']] },
    no: [['Sal de mesa', 'La sal, NaCl, no lleva nitrógeno ni fósforo. Puede dañar por salada, pero no alimenta algas.'], ['Agua caliente', 'El agua caliente retiene menos O₂, y eso daña a los peces por otro camino. No trae nutrientes.'], ['Arena de una obra', 'La arena enturbia el agua y tapa la luz. No alimenta a las algas.'], ['Aceite de motor', 'El aceite flota y es tóxico, pero casi no lleva nitrógeno ni fósforo.'], ['Agua con plomo', 'El plomo es un tóxico, no un nutriente: no hace crecer algas.'], ['Vidrio molido', 'El vidrio casi no se disuelve ni lleva nitrógeno o fósforo.']],
  };
  function eutroVertido(rng, banco) {
    const [q, que] = rng.elegir(VERT.si[banco]), otros = rng.barajar(VERT.no).slice(0, 4);
    return caso({ correcta: q, errores: otros.map(([t, e]) => err('QM-CONTAMINA-IGUAL', t, e)), enunciado: ['A una laguna llegan varios vertidos, en poca cantidad, y el agua se pone verde de algas.'], pregunta: ['¿Cuál de ellos lo explica?'], datos: [D.nut],
      solucion: [`Hay que buscar un nutriente. ${q}: aporta ${que}. Los demás pueden dañar la laguna, pero por otro camino.`, `${que} → más algas`],
      pasos: [paso('pide', 'Piden el vertido que hace crecer algas, no el más sucio ni el más tóxico.'), paso('datos', 'El síntoma es agua verde: hay muchas más algas que antes.'), paso('regla', 'Las algas crecen cuando reciben lo que les faltaba, que suele ser nitrógeno o fósforo. Busco cuál de los vertidos lleva alguno de los dos.'),
        paso('aplica', `«${q}» aporta ${que}.`, `${que} → más algas`), paso('sentido', `Reviso los otros: ${otros.slice(0, 2).map(o => o[0].toLowerCase()).join(' y ')} pueden dañar el agua, pero no alimentan a un alga.`)],
      _datos: { q, lista: [q, ...otros.map(o => o[0])] }, lista: [q, ...otros.slice(0, 3).map(o => o[0])] }, 'eutro-vertido');
  }
  // O₂ que queda en una laguna: c0 − G/V, con g/m³ = mg/L.
  function eutroOxigeno(rng, banco) {
    const V = rng.elegir(banco === 'resuelve' ? [300, 700, 1200] : [200, 400, 500, 800, 1000]), c0 = rng.elegir([7.5, 8, 8.5, 9]), baja = rng.elegir([1.5, 2, 2.5, 3, 5, 6]), G = V * baja, v = c0 - baja, t = x => `${n(x)} mg/L`;
    const errores = [err('QM-O2-GASTADO', t(baja), `${t(baja)} es lo que se gastó en cada litro. Falta restarlo de lo que había.`), err('QM-O2-SUMA', t(c0 + baja), 'Eso suma el oxígeno gastado. Las bacterias lo quitan del agua: el resultado tiene que bajar.'), err('QM-O2-SIN-CAMBIO', t(c0), 'Eso sería si nadie gastara oxígeno. Las bacterias respiran mientras descomponen las algas.'),
      err('QM-O2-MITAD', t(c0 - baja / 2), 'Eso resta solo la mitad de lo gastado. Cada gramo repartido en un metro cúbico baja 1 mg/L.'), v !== 0 && err('QM-O2-CERO', '0 mg/L: se acabó todo', `Se gastaron ${n(G)} g, pero había ${n(c0 * V)} g. Todavía queda oxígeno.`)];
    return caso({ correcta: t(v), errores, enunciado: [`Una laguna de ${n(V)} m³ tiene ${n(c0)} mg/L de O₂ disuelto. Al descomponer algas muertas, sus bacterias gastan ${n(G)} g de O₂.`], pregunta: ['Si no entra oxígeno nuevo, ¿cuánto O₂ disuelto queda?'], datos: [D.gm3],
      solucion: [`Repartido en toda la laguna, el gasto es ${n(G)} / ${n(V)} = ${n(baja)} g/m³, que son ${n(baja)} mg/L.`, `${n(c0)} − ${n(baja)} = ${t(v)}`],
      pasos: [paso('pide', 'Piden la concentración de O₂ que queda, en mg/L.'), paso('datos', `Había ${n(c0)} mg/L en ${n(V)} m³ de agua, y se gastaron ${n(G)} g.`), paso('regla', 'No puedo restar gramos de una concentración. Primero reparto lo gastado entre el volumen, y así las dos cantidades quedan en mg/L.', '1 g/m³ = 1 mg/L'),
        paso('cuentas', 'Divido el gasto entre el volumen y lo resto de lo que había.', `${n(G)} / ${n(V)} = ${n(baja)}   →   ${n(c0)} − ${n(baja)} = ${t(v)}`), paso('sentido', `En gramos da lo mismo: había ${n(c0)} · ${n(V)} = ${n(c0 * V)} g y quedan ${n(v * V)} g, que entre ${n(V)} m³ son ${t(v)}.`)],
      _datos: { V, c0, G } }, 'eutro-oxigeno');
  }

  // =====================================================================================================================
  // Idea 4: reciclar se mide con flujos
  const MAT = { ahoraTu: ['botellas de plástico', 'latas de aluminio', 'papel', 'vidrio'], resuelve: ['cartón', 'chatarra de hierro', 'envases de vidrio'] };
  function flujoVuelve(rng, banco) {
    let T, a, b, v; do { T = 50 * rng.entero(2, 20); a = 5 * rng.entero(5, 18); b = 5 * rng.entero(12, 19); v = T * a * b / 1e4; } while (!cabe(v) || !cabe(T * a / 100) || a === b);
    const mat = rng.elegir(MAT[banco]), t = x => `${n(x, 1)} kg`;
    const errores = [err('QM-RECICLAJE-ULTIMO', t(T * b / 100), `Eso aplica el ${b} % a todo lo desechado. La planta solo recupera de lo que le llega.`), err('QM-RECICLAJE-LLEGA', t(T * a / 100), 'Esa es la masa que llega a la planta. Todavía falta descontar lo que ella no logra recuperar.'), a + b > 100 && err('QM-RESTA-PCT', t(T * (a + b - 100) / 100), `Eso resta los dos descartes del mismo total. El segundo se descuenta de lo que llegó, no de los ${n(T)} kg.`), err('QM-PROMEDIO', t(T * (a + b) / 200), 'Eso promedia los dos porcentajes. Son pasos seguidos: se multiplican.'), err('QM-DESCARTE', t(T - v), 'Esa es la masa que se pierde en los dos pasos, no la que vuelve.')];
    return caso({ correcta: t(v), errores, enunciado: [`Se desechan ${n(T)} kg de ${mat}. Se recolecta el ${a} %, y la planta recupera el ${b} % de lo que recibe.`], pregunta: ['¿Qué masa vuelve como material?'], datos: [D.rec, D.recu],
      solucion: [`A la planta llegan ${n(T * a / 100, 1)} kg. De ellos recupera el ${b} %.`, `${n(T)} · ${n(a / 100)} · ${n(b / 100)} = ${t(v)}`],
      pasos: [paso('pide', 'Piden los kilogramos que vuelven como material nuevo.'), paso('datos', `Se desechan ${n(T)} kg; llega el ${a} % y, de eso, se recupera el ${b} %.`), paso('regla', 'Cada porcentaje se aplica a lo que dejó el paso anterior. Por eso sigo los kilogramos en orden, de un paso al siguiente.', 'vuelve = desechado · recolectado · recuperado'),
        paso('cuentas', 'Saco primero lo que llega y, de esa masa, la parte que se recupera.', `${n(T)} · ${n(a / 100)} = ${n(T * a / 100, 1)}   →   ${n(T * a / 100, 1)} · ${n(b / 100)} = ${t(v)}`), paso('sentido', `La masa baja en cada paso: ${n(T)}, después ${n(T * a / 100, 1)} y al final ${t(v)}. No puede volver más de lo que llegó.`)],
      _datos: { T, a, b } }, 'flujo-vuelve');
  }
  function flujoPlanta(rng, banco) {
    let T, a, b, v; do { T = 100 * rng.entero(2, 12); a = 10 * rng.entero(3, 8); b = 5 * rng.entero(10, 19); v = T * a * b / 1e4; } while (!cabe(v, 0) || a === b || Math.abs(a * b / 100 - 100 + b) < 2);
    const mat = rng.elegir(MAT[banco]), t = x => `${n(x, 1)} %`;
    const errores = [err('QM-PCT-DEL-TOTAL', t(a * b / 100), `Eso compara lo que vuelve con los ${n(T)} kg desechados. La planta solo recibió ${n(T * a / 100)} kg.`), err('QM-PCT-RECOLECTA', t(a), 'Ese es el porcentaje recolectado, que ya venía dado.'), err('QM-PCT-DESCARTE', t(100 - b), 'Esa es la parte que la planta descarta. Piden la que recupera.'), a > a * b / 100 && err('QM-RESTA-PCT', t(a - a * b / 100), 'Eso resta dos porcentajes del total. Para comparar con lo que llegó hay que dividir.')];
    return caso({ correcta: t(b), errores, enunciado: [`De ${n(T)} kg de ${mat} desechados se recolecta el ${a} %. Al final vuelven ${n(v)} kg como material.`], pregunta: ['¿Qué porcentaje de lo que recibe recupera la planta?'], datos: [D.rec, D.recu],
      solucion: [`La planta recibe ${n(T)} · ${n(a / 100)} = ${n(T * a / 100)} kg. Se compara lo que vuelve con esa masa.`, `${n(v)} / ${n(T * a / 100)} = ${n(b / 100)} = ${t(b)}`],
      pasos: [paso('pide', 'Piden la parte que recupera la planta, medida sobre lo que recibe.'), paso('datos', `Se desechan ${n(T)} kg, llega el ${a} % y vuelven ${n(v)} kg.`), paso('regla', 'Un porcentaje siempre es «de algo». Aquí ese algo es la masa que entró a la planta, así que primero la calculo.', 'recuperado = vuelve / llega'),
        paso('cuentas', 'Hallo lo que llega y divido.', `${n(T)} · ${n(a / 100)} = ${n(T * a / 100)}   →   ${n(v)} / ${n(T * a / 100)} = ${n(b / 100)}`), paso('sentido', `De ida: el ${b} % de ${n(T * a / 100)} kg son ${n(v)} kg, como dice el enunciado.`)],
      _datos: { T, a, b } }, 'flujo-planta');
  }
  function flujoNecesita(rng, banco) {
    let T, a, b, v; do { T = 50 * rng.entero(4, 40); a = 10 * rng.entero(2, 8); b = 5 * rng.entero(10, 19); v = T * a * b / 1e4; } while (!cabe(v, 0) || a === b || !cabe(v * 100 / a, 0) || !cabe(v * 100 / b, 1) || a + b === 100);
    const mat = rng.elegir(MAT[banco]), t = x => `${n(x, 1)} kg`;
    const errores = [err('QM-SOLO-RECOLECTA', t(v * 100 / a), `Eso corrige solo la recolección. La planta también descarta: hay que dividir además entre ${n(b / 100)}.`), err('QM-SOLO-PLANTA', t(v * 100 / b), `Esa es la masa que debe llegar a la planta. Para que llegue, hay que desechar más: se divide además entre ${n(a / 100)}.`), err('QM-MULTIPLICA', t(v * a * b / 1e4), 'Eso multiplica otra vez por los porcentajes y achica la masa. Se va hacia atrás: hay que dividir.'), a + b > 100 && err('QM-RESTA-PCT', t(+(v * 100 / (a + b - 100)).toFixed(1)), 'Eso junta los dos porcentajes restando los descartes. Los pasos seguidos se multiplican.')];
    return caso({ correcta: t(T), errores, enunciado: [`Una fábrica necesita ${n(v)} kg de material reciclado, sacado de ${mat}. Se recolecta el ${a} % de lo que se desecha y la planta recupera el ${b} % de lo que recibe.`], pregunta: ['¿Cuánta masa debe desecharse para conseguirlo?'], datos: [D.rec, D.recu],
      solucion: [`De cada 100 kg desechados vuelven ${n(a * b / 100, 1)} kg. Se divide entre esa parte.`, `${n(v)} / (${n(a / 100)} · ${n(b / 100)}) = ${t(T)}`],
      pasos: [paso('pide', 'Piden la masa del comienzo; el enunciado da la del final.'), paso('datos', `Deben volver ${n(v)} kg. Se recolecta el ${a} % y se recupera el ${b} %.`), paso('regla', 'Hacia adelante se multiplica por cada fracción. Hacia atrás se divide entre cada una, en el orden contrario.', 'desechado = vuelve / (recolectado · recuperado)'),
        paso('cuentas', 'Divido primero entre lo recuperado y después entre lo recolectado.', `${n(v)} / ${n(b / 100)} = ${n(v * 100 / b)}   →   ${n(v * 100 / b)} / ${n(a / 100)} = ${t(T)}`), paso('sentido', `Hago el camino de ida: ${n(T)} · ${n(a / 100)} · ${n(b / 100)} = ${n(v)} kg. Es la masa que pedía la fábrica.`)],
      _datos: { v, a, b } }, 'flujo-necesita');
  }

  // =====================================================================================================================
  // Idea 5: polímeros
  const MONO = { etileno: ['CH₂=CH₂', '–CH₂–CH₂–', 28, 'polietileno'], propileno: ['CH₂=CH–CH₃', '–CH₂–CH(CH₃)–', 42, 'polipropileno'], 'cloruro de vinilo': ['CH₂=CHCl', '–CH₂–CHCl–', 62.5, 'PVC'], tetrafluoroetileno: ['CF₂=CF₂', '–CF₂–CF₂–', 100, 'teflón'], estireno: ['CH₂=CH–C₆H₅', '–CH₂–CH(C₆H₅)–', 104, 'poliestireno'] };
  const SAT = { etileno: ['CH₃–CH₃', 'CH≡CH'], propileno: ['CH₃–CH₂–CH₃', 'CH≡C–CH₃'], 'cloruro de vinilo': ['CH₃–CH₂Cl', 'CH≡CCl'], tetrafluoroetileno: ['CF₃–CF₃', 'CF≡CF'], estireno: ['CH₃–CH₂–C₆H₅', 'CH≡C–C₆H₅'] };
  function poliMonomero(rng, banco) {
    const k = rng.elegir(banco === 'resuelve' ? ['tetrafluoroetileno'] : ['etileno', 'propileno', 'cloruro de vinilo', 'estireno']), [m, u, , pol] = MONO[k], otro = rng.elegir(Object.keys(MONO).filter(x => x !== k && x !== 'tetrafluoroetileno'));
    const errores = [err('QM-MONO-SATURADO', SAT[k][0], 'Esa molécula solo tiene enlaces simples: no hay ninguno que se abra para engancharse a la siguiente.'), k !== 'tetrafluoroetileno' && err('QM-MONO-TRIPLE', SAT[k][1], 'Con un enlace triple, al abrirse uno queda todavía un doble en la cadena. La unidad que se repite tiene solo simples.'), k === 'tetrafluoroetileno' && err('QM-MONO-H', 'CH₂=CF₂', 'Esa molécula lleva H, y la unidad que se repite no tiene ninguno. En la adición no cambia ningún átomo.'), err('QM-MONO-OTRO', MONO[otro][0], `Ese es el monómero del ${MONO[otro][3]}: su unidad es ${MONO[otro][1]}. Los grupos que cuelgan tienen que ser los mismos.`),
      err('QM-MONO-CORTE', { etileno: 'CH₄', propileno: 'CH₃–CH=CH–CH₃', 'cloruro de vinilo': 'CHCl=CHCl', tetrafluoroetileno: 'CF₄', estireno: 'C₆H₆' }[k], 'Esa molécula no tiene los mismos átomos que la unidad. En la adición no entra ni sale ninguno.')];
    return caso({ correcta: m, errores, enunciado: [`Una cadena de ${pol} repite muchas veces la unidad ${u}, y se formó por adición.`], pregunta: ['¿Cuál es su monómero?'], datos: [D.adi, 'Monómero: la molécula pequeña que se repite en la cadena'],
      solucion: ['La unidad y el monómero tienen los mismos átomos. Solo cambia el enlace del medio, que antes era doble.', `${m} → ${u}`],
      pasos: [paso('pide', 'Piden la molécula suelta que había antes de formarse la cadena.'), paso('datos', 'Esta es la unidad que se repite, con sus dos líneas libres a los lados.', u), paso('regla', 'En la adición, el enlace doble del monómero se abre y sus dos carbonos se enganchan a los vecinos. Para volver atrás, cierro esas dos líneas y formo otra vez el doble.'),
        paso('aplica', 'Quito las líneas de los extremos y pongo un doble entre los dos carbonos.', `${u} → ${m}`), paso('sentido', 'Cuento los átomos de la unidad y del monómero: son los mismos. Y cada carbono vuelve a tener cuatro enlaces.')],
      _datos: { k } }, 'poli-monomero');
  }
  function poliAdicion(rng, banco) {
    const k = rng.elegir(banco === 'resuelve' ? ['tetrafluoroetileno'] : ['etileno', 'propileno', 'cloruro de vinilo', 'estireno']), M = MONO[k][2], N = rng.elegir(k === 'cloruro de vinilo' ? [4, 6, 8, 10, 12] : [3, 4, 5, 6, 7, 8, 9, 10, 12]), t = x => `${n(x)} g/mol`;
    const errores = [err('QM-AGUA-UNION', t(N * M - (N - 1) * 18), `Eso resta un agua por cada unión, ${n(N - 1)} en total. En la adición no sale agua ni ninguna otra molécula.`), err('QM-POLI-MONOMERO', t(M), 'Esa es la masa de un solo monómero. La cadena los lleva a todos.'), err('QM-POLI-CONTEO', t((N - 1) * M), `Eso cuenta las ${n(N - 1)} uniones. Las piezas son ${n(N)}.`), err('QM-POLI-H2', t(N * M - (N - 1) * 2), 'Eso resta un H₂ por cada unión. En la adición los hidrógenos se quedan en la cadena.')];
    return caso({ correcta: t(N * M), errores, enunciado: [`Por adición se unen ${n(N)} moléculas de ${k}, ${MONO[k][0]}, en una sola cadena.`], pregunta: ['¿Qué masa molar tiene la cadena?'], datos: [D.adi, `Masa molar del ${k}: ${t(M)}`],
      solucion: ['No se pierde ningún átomo, así que las masas se suman completas.', `${n(N)} · ${n(M)} = ${t(N * M)}`],
      pasos: [paso('pide', 'Piden la masa molar de la cadena que se formó.'), paso('datos', `Hay ${n(N)} monómeros de ${t(M)}.`), paso('regla', 'Lo primero es decidir si algo se suelta. En la adición, el doble enlace se abre y la pieza se engancha entera: no se resta nada.', 'cadena = número de piezas · masa de cada pieza'),
        paso('cuentas', 'Multiplico las piezas por su masa.', `${n(N)} · ${n(M)} = ${t(N * M)}`), paso('sentido', `Compruebo al revés: ${n(N * M)} entre ${n(M)} da ${n(N)} piezas, justo las que se unieron.`)],
      _datos: { M, N } }, 'poli-adicion');
  }
  const ACIDOS = { ahoraTu: [['ácido láctico', 90], ['glicina', 75], ['alanina', 89]], resuelve: [['ácido glicólico', 76]] };
  function poliCondensa(rng, banco) {
    const [k, M] = rng.elegir(ACIDOS[banco]), N = rng.elegir([4, 5, 6, 7, 8, 10, 11]), u = N - 1, v = N * M - u * 18, t = x => `${n(x)} g/mol`;
    const errores = [err('QM-SIN-AGUA', t(N * M), 'Eso suma las piezas sin restar nada, como en una adición. Aquí cada unión suelta un H₂O.'), err('BMH6', t(N * M - N * 18), `Eso resta ${n(N)} aguas, una por pieza. Entre ${n(N)} piezas en fila hay ${n(u)} uniones.`), err('QM-UNA-AGUA', t(N * M - 18), 'Eso resta una sola agua. Sale una por cada unión.'), err('QM-AGUA-SUMA', t(N * M + u * 18), 'Eso suma el agua a la cadena. El agua sale: la masa tiene que bajar.')];
    return caso({ correcta: t(v), errores, enunciado: [`Por condensación se unen ${n(N)} moléculas de ${k} en una sola cadena abierta.`], pregunta: ['¿Qué masa molar tiene la cadena?'], datos: [D.cond, `Masa molar ${k === 'glicina' || k === 'alanina' ? 'de la' : 'del'} ${k}: ${t(M)}`],
      solucion: [`Con ${n(N)} piezas en fila hay ${n(u)} uniones, y cada una suelta un H₂O.`, `${n(N)} · ${n(M)} − ${n(u)} · 18 = ${t(v)}`],
      pasos: [paso('pide', 'Piden la masa molar de la cadena, sin el agua que salió.'), paso('datos', `Hay ${n(N)} piezas de ${t(M)}, y cada unión suelta 18 g/mol de agua.`), paso('regla', `Cuento las uniones, no las piezas. En una fila siempre hay una unión menos: con ${n(N)} piezas son ${n(u)}.`, 'cadena = piezas · masa − uniones · 18'),
        paso('cuentas', 'Sumo las piezas y resto el agua de todas las uniones.', `${n(N * M)} − ${n(u * 18)} = ${t(v)}`), paso('sentido', `La cadena pesa ${n(u * 18)} g/mol menos que sus piezas sueltas. Es la masa de ${n(u)} moléculas de agua, así que no se perdió nada: está en el vaso, no en la cadena.`)],
      _datos: { M, N } }, 'poli-condensa');
  }
  function poliGrado(rng, banco) {
    const k = rng.elegir(banco === 'resuelve' ? ['tetrafluoroetileno'] : ['etileno', 'propileno', 'cloruro de vinilo', 'estireno']), [, u, M, pol] = MONO[k], N = rng.elegir([400, 500, 800, 1000, 1200, 1500, 2000]), C = N * M, t = x => n(x, 0);
    const errores = [err('QM-GRADO-CARBONOS', t(2 * N), 'Ese es el número de carbonos de la fila principal. Cada monómero aporta dos.'), err('QM-GRADO-DOBLE-MASA', t(N / 2), 'Eso divide entre el doble de la masa del monómero. Cada pieza cuenta una vez.'), err('QM-GRADO-AGUA', t(C / (M - 18)), 'Eso le quita un agua a cada pieza antes de dividir. En la adición no sale agua: cada pieza conserva toda su masa.'), err('QM-GRADO-SIN-DIVIDIR', t(C), 'Esa es la masa molar de la cadena, no el número de piezas.'), err('QM-GRADO-CERO', t(N * 10), 'Se coló un cero al dividir. Esa cantidad de monómeros pesaría diez veces más.')];
    return caso({ correcta: t(N), errores, enunciado: [`Una cadena de ${pol}, de unidad ${u}, tiene una masa molar de ${n(C)} g/mol. Se formó por adición.`], pregunta: ['¿Cuántos monómeros se unieron?'], datos: [D.adi, `Masa molar del ${k}: ${n(M)} g/mol`],
      solucion: ['Cada monómero conserva toda su masa en la cadena. Se divide la masa de la cadena entre la de una pieza.', `${n(C)} / ${n(M)} = ${t(N)}`],
      pasos: [paso('pide', 'Piden cuántas piezas se repiten en la cadena.'), paso('datos', `La cadena tiene ${n(C)} g/mol y cada monómero, ${n(M)} g/mol.`), paso('regla', 'En la adición no se suelta nada, así que la cadena pesa tantas veces una pieza como piezas tiene.', 'piezas = masa de la cadena / masa de una pieza'),
        paso('cuentas', 'Divido las dos masas molares.', `${n(C)} / ${n(M)} = ${t(N)}`), paso('sentido', `De vuelta: ${t(N)} · ${n(M)} = ${n(C)} g/mol. Es un número grande, como corresponde a un polímero.`)],
      _datos: { C, M } }, 'poli-grado');
  }

  // =====================================================================================================================
  // Idea 6: superficie, nanoescala y corrosión
  function areaCubo(rng, banco) {
    const a = rng.entero(1, 5), k = rng.elegir(banco === 'resuelve' ? [3, 7] : [2, 4, 5, 6, 8, 9, 10]), v = 6 * a * a * k, t = x => `${n(x)} cm²`;
    const errores = [err('QM-AREA-CONSTANTE', t(6 * a * a), 'Esa es el área del cubo entero. Cada corte deja caras nuevas al descubierto.'), err('QM-AREA-VOLUMEN', t(6 * a * a * k ** 3), `Eso multiplica por los ${n(k ** 3)} cubitos sin achicar sus caras. Cada arista ahora es ${n(k)} veces menor.`), err('QM-AREA-CUADRADO', t(6 * a * a * k * k), `Eso multiplica por ${n(k)}² = ${n(k * k)}. Hay ${n(k)}³ cubitos, pero cada uno tiene ${n(k)}² veces menos área: queda un solo ${n(k)}.`), err('QM-AREA-UNO', t(+(6 * a * a / (k * k)).toFixed(2)), 'Esa es el área de un solo cubito. Hay que juntar la de todos.')];
    return caso({ correcta: t(v), errores, enunciado: [`Un cubo de ${n(a)} cm de arista se corta en cubitos iguales, con ${n(k)} partes en cada arista.`], pregunta: ['¿Cuánto suma el área de todos los cubitos?'], datos: [D.cubo, `Con ${n(k)} partes por arista salen ${n(k)} · ${n(k)} · ${n(k)} cubitos`],
      solucion: [`Hay ${n(k ** 3)} cubitos y cada uno tiene ${n(k * k)} veces menos área que el entero. El área total queda multiplicada por ${n(k)}.`, `6 · ${n(a)}² · ${n(k)} = ${t(v)}`],
      pasos: [paso('pide', 'Piden el área de todas las caras de todos los cubitos, sumada.'), paso('datos', `La arista mide ${n(a)} cm y se parte en ${n(k)}: salen ${n(k ** 3)} cubitos.`), paso('regla', `Cada cubito tiene la arista ${n(k)} veces menor, así que su área es ${n(k)}² veces menor. Pero hay ${n(k)}³ cubitos.`, `${n(k)}³ / ${n(k)}² = ${n(k)}`),
        paso('cuentas', `Multiplico el área del cubo entero, ${t(6 * a * a)}, por ${n(k)}.`, `6 · ${n(a)}² · ${n(k)} = ${t(v)}`), paso('sentido', `El área creció ${n(k)} veces y el volumen sigue en ${n(a ** 3)} cm³: es el mismo material, repartido en más pedazos.`)],
      _datos: { a, k } }, 'area-cubo');
  }
  const CLAVOS = {
    si: { ahoraTu: ['Clavo mojado con agua salada, al aire', 'Clavo a medio sumergir en un vaso de agua', 'Clavo envuelto en algodón húmedo', 'Lana de acero húmeda, al aire'], resuelve: ['Clavo enterrado en arena húmeda', 'Reja sin pintar en una playa'] },
    no: [['Clavo en aire seco, en un frasco cerrado', 'Hay oxígeno, pero falta el agua.'], ['Clavo sumergido en aceite', 'El aceite no deja que lo toquen ni el agua ni el oxígeno.'], ['Clavo en agua hervida y tapada con aceite', 'Hay agua, pero al hervir se fue el oxígeno y el aceite no deja entrar más.'], ['Clavo pintado, al aire libre', 'La pintura separa el metal del agua y del aire.'], ['Clavo en un frasco con nitrógeno húmedo', 'Hay agua, pero en el frasco no hay oxígeno.']],
  };
  function corrosionCaso(rng, banco) {
    const q = rng.elegir(CLAVOS.si[banco]), otros = rng.barajar(CLAVOS.no).slice(0, 4), dia = rng.elegir(['una semana', 'diez días', 'quince días']);
    return caso({ correcta: q, errores: otros.map(([t, e]) => err(/agua|nitrógeno/.test(t) ? 'QA17' : 'QM-CORROSION-FALTA', t, `${e} Le falta algo a la reacción.`)), enunciado: [`Varios objetos de hierro pasan ${dia} en condiciones distintas.`], pregunta: ['¿Cuál tendrá más herrumbre?'], datos: [D.herr],
      solucion: ['La herrumbre necesita hierro descubierto, agua y oxígeno a la vez. Solo un caso junta los tres.', 'Fe + O₂ + H₂O → herrumbre'],
      pasos: [paso('pide', 'Piden el objeto que más se oxida en ese tiempo.'), paso('datos', 'Todos son de hierro. Lo que cambia es qué toca su superficie.'), paso('regla', 'La corrosión ocurre donde el metal, el agua y el oxígeno se encuentran. Reviso los tres en cada caso, y si falta uno, lo descarto.', 'Fe + O₂ + H₂O → herrumbre'),
        paso('aplica', `«${q}» tiene la superficie descubierta, agua y oxígeno del aire.`), paso('sentido', `Compruebo uno de los descartes, «${otros[0][0].toLowerCase()}». ${otros[0][1]}`)],
      _datos: { q, lista: [q, ...otros.map(o => o[0])] }, lista: [q, ...otros.slice(0, 2).map(o => o[0])] }, 'corrosion-caso');
  }
  // De una arista grande a una chica: el área total se multiplica por el cociente de las aristas.
  const TAMANO = { ahoraTu: [['1 cm', 7, '100 nm', 2], ['1 cm', 7, '10 nm', 1], ['1 mm', 6, '100 nm', 2], ['1 mm', 6, '10 nm', 1], ['1 cm', 7, '1 µm', 3], ['1 mm', 6, '1 µm', 3]], resuelve: [['1 cm', 7, '1 nm', 0], ['1 mm', 6, '1 nm', 0], ['1 µm', 3, '10 nm', 1]] };
  function areaVeces(rng, banco) {
    const [g, eg, c, ec] = rng.elegir(TAMANO[banco]), e = eg - ec, t = x => `${pot(x)} veces`;
    const errores = [err('QM-AREA-VOLUMEN', t(3 * e), `${pot(3 * e)} es el número de cubitos. Cada uno tiene una cara mucho más chica: el área crece menos.`), err('QM-AREA-CUADRADO', t(2 * e), `${pot(2 * e)} es lo que se achica el área de un cubito. Hay que combinarlo con el número de cubitos.`), err('QM-AREA-CONSTANTE', 'Queda igual', 'Lo que queda igual es el volumen. Los cortes dejan caras nuevas al descubierto.'), ec > 0 && err('QM-NM-SIN-CONVERTIR', t(eg), `Usaste cubitos de 1 nm. Los del enunciado miden ${c}: son más grandes y hay menos cortes.`), err('QM-POTENCIA-RESTA', t(e + 1), `Se coló un cero al pasar las unidades. Las dos aristas, en nanómetros, son ${pot(eg)} y ${ec === 0 ? '1' : ec === 1 ? '10' : pot(ec)}.`), err('QM-POTENCIA-RESTA', t(e - 1), 'Falta un cero en la división. Escribe las dos aristas en nanómetros antes de dividir.')];
    return caso({ correcta: t(e), errores, enunciado: [`Un cubo de ${g} de arista se muele hasta dejar cubitos de ${c}, sin perder material.`], pregunta: ['¿Por cuánto se multiplica el área total?'], datos: [D.cubo, D.nm],
      solucion: [`En nanómetros, la arista pasa de ${pot(eg)} a ${ec === 0 ? '1' : ec === 1 ? '10' : pot(ec)}. El área total crece tantas veces como partes hay en cada arista.`, `${pot(eg)} / ${ec === 0 ? '1' : ec === 1 ? '10' : pot(ec)} = ${pot(e)}`],
      pasos: [paso('pide', 'Piden cuántas veces crece el área total, no cuánto vale.'), paso('datos', `La arista pasa de ${g} a ${c}, y el volumen no cambia.`), paso('regla', 'Si cada arista se corta en k partes, el área total se multiplica por k. Aquí k es la arista grande entre la chica.', 'k = arista grande / arista chica'),
        paso('cuentas', 'Paso las dos aristas a nanómetros y divido.', `${pot(eg)} / ${ec === 0 ? '1' : ec === 1 ? '10' : pot(ec)} = ${pot(e)}`), paso('sentido', `Lo reviso con los cubitos: hay ${pot(3 * e)} y cada uno tiene ${pot(2 * e)} veces menos área que el entero. Queda ${pot(3 * e)} / ${pot(2 * e)} = ${pot(e)}.`)],
      _datos: { eg, ec } }, 'area-veces');
  }
  // Masa de óxido: el hierro gana la masa del oxígeno. 2 Fe (112) → Fe₂O₃ (160).
  function oxidoMasa(rng, banco) {
    const m = rng.elegir(banco === 'resuelve' ? [42, 70] : [5.6, 11.2, 14, 28, 56, 84, 112]), sub = rng.elegir(['oxido', 'oxigeno']), ox = m * 160 / 112, gana = ox - m, v = sub === 'oxido' ? ox : gana, t = x => `${n(x, 1)} g`;
    const errores = sub === 'oxido'
      ? [err('QA11', t(m - gana), 'Eso resta el oxígeno. El hierro no se gasta en el aire: se le une oxígeno, y la masa sube.'), err('QM-MASA-IGUAL', t(m), 'Esa es la masa del hierro solo. El óxido lleva además el oxígeno que se le unió.'), err('QM-OXIDO-UN-FE', t(m * 160 / 56), 'Eso cuenta un solo átomo de Fe en cada Fe₂O₃. Lleva dos: se divide entre 112, no entre 56.'), err('QM-SOLO-OXIGENO', t(gana), 'Esa es la masa del oxígeno que se unió. Falta sumarle el hierro.')]
      : [err('QM-MASA-TOTAL', t(ox), 'Esa es la masa de todo el óxido. Falta restarle el hierro que había.'), err('QA11', '0 g: el hierro se gasta', 'El hierro no desaparece: se une con oxígeno del aire y forma un sólido que pesa más.'), err('QM-OXIDO-UN-O', t(m * 16 / 112), 'Eso cuenta un solo átomo de O. La fórmula Fe₂O₃ lleva tres.'), err('QM-OXIDO-UN-FE', t(m * 48 / 56), 'Eso cuenta un solo átomo de Fe por cada tres O. En Fe₂O₃ hay dos.'), err('QM-MASA-IGUAL', t(m), 'Esa es la masa del hierro. El oxígeno que se le une pesa menos.')];
    return caso({ correcta: t(v), errores, enunciado: [`Un trozo de hierro de ${t(m)} se oxida por completo y todo queda como Fe₂O₃ seco.`], pregunta: [sub === 'oxido' ? '¿Qué masa de óxido se forma?' : '¿Qué masa de oxígeno se le unió?'], datos: ['Reacción: 4 Fe + 3 O₂ → 2 Fe₂O₃', 'Masas molares: Fe, 56 g/mol; O, 16 g/mol; Fe₂O₃, 160 g/mol'],
      solucion: [sub === 'oxido' ? 'En 160 g de Fe₂O₃ hay 2 · 56 = 112 g de hierro. Con esa razón se pasa de hierro a óxido.' : 'En Fe₂O₃, a cada 112 g de hierro le tocan 3 · 16 = 48 g de oxígeno.', sub === 'oxido' ? `${n(m)} · 160/112 = ${t(v)}` : `${n(m)} · 48/112 = ${t(v)}`],
      pasos: [paso('pide', sub === 'oxido' ? 'Piden la masa del óxido, con el hierro y el oxígeno juntos.' : 'Piden solo el oxígeno que se unió al hierro.'), paso('datos', `Todo el hierro, ${t(m)}, termina en Fe₂O₃.`), paso('regla', 'La masa se conserva: el óxido pesa lo que pesaban el hierro y el oxígeno que tomó del aire. La fórmula da la proporción entre los dos.', 'Fe₂O₃: 112 g de Fe y 48 g de O'),
        paso('cuentas', 'Multiplico la masa de hierro por la razón que corresponde.', sub === 'oxido' ? `${n(m)} · 160/112 = ${t(v)}` : `${n(m)} · 48/112 = ${t(v)}`), paso('sentido', `Sumo por separado: ${t(m)} de hierro más ${t(gana)} de oxígeno dan ${t(ox)} de óxido. La herrumbre pesa más que el hierro del que salió.`)],
      _datos: { m, sub } }, 'oxido-masa');
  }

  const CONSTRUIR = { 'aire-cadena': aireCadena, 'aire-reduce': aireReduce, 'aire-acido': aireAcido, 'agua-etapa': aguaEtapa, 'agua-falta': aguaFalta, 'agua-cloro': aguaCloro,
    'eutro-orden': eutroOrden, 'eutro-vertido': eutroVertido, 'eutro-oxigeno': eutroOxigeno, 'flujo-vuelve': flujoVuelve, 'flujo-planta': flujoPlanta, 'flujo-necesita': flujoNecesita,
    'poli-monomero': poliMonomero, 'poli-adicion': poliAdicion, 'poli-condensa': poliCondensa, 'poli-grado': poliGrado, 'area-cubo': areaCubo, 'corrosion-caso': corrosionCaso, 'area-veces': areaVeces, 'oxido-masa': oxidoMasa };
  const TIPOS_POR_IDEA = {
    'cadenas-del-aire': ['aire-cadena', 'aire-reduce', 'aire-acido'],
    'filtrar-no-desinfecta': ['agua-etapa', 'agua-falta', 'agua-cloro'],
    eutrofizacion: ['eutro-orden', 'eutro-vertido', 'eutro-oxigeno'],
    'reciclaje-flujos': ['flujo-vuelve', 'flujo-planta', 'flujo-necesita'],
    'polimeros-adicion': ['poli-monomero', 'poli-adicion', 'poli-condensa', 'poli-grado'],
    'superficie-nano-corrosion': ['area-cubo', 'corrosion-caso', 'area-veces', 'oxido-masa'],
  };
  const NIVEL = {}, IDEA_DE = {};
  for (const [idea, tipos] of Object.entries(TIPOS_POR_IDEA)) tipos.forEach((t, i) => { IDEA_DE[t] = idea; NIVEL[t] = Math.min(3, i + 1); });
  Object.assign(NIVEL, { 'poli-condensa': 2 });
  // Los tipos de concepto tienen alternativas de texto fijo: si todas las mezclas se parecen, valen las cuatro primeras.
  const CONCEPTO = new Set(['aire-cadena', 'aire-reduce', 'agua-etapa', 'agua-falta', 'eutro-orden', 'eutro-vertido', 'corrosion-caso', 'poli-monomero']);
  // Un distractor a menos del 2 % de la correcta (mismo formato y unidad) no se distingue al resolver con redondeo: se quita.
  const medida = t => { const m = /^(\d[\d ]*(?:,\d+)?) (\S.*)$/.exec(String(t)); return m ? [parseFloat(m[1].replace(/ /g, '').replace(',', '.')), m[2]] : null; };
  const pegado = (a, b) => { const x = medida(a), y = medida(b); return !!(x && y && x[1] === y[1] && Math.abs(x[0] - y[0]) <= 0.02 * Math.abs(x[0])); };
  function construir(tipo, rng, banco = 'ahoraTu') {
    for (let k = 0; k < 300; k++) {
      const o = CONSTRUIR[tipo](rng, banco), vistos = new Set([o.correcta]), pool = [];
      for (const e of rng.barajar(o.errores.filter(Boolean))) if (!vistos.has(e.texto) && !pegado(o.correcta, e.texto)) { vistos.add(e.texto); pool.push(e); }
      if (o.lista) o.lista = rng.barajar(o.lista);
      const sub = pool.length >= 3 ? elegirSinFuga(o.correcta, pool) : null;
      if (sub) { o.errores = sub; return o; }
      if (CONCEPTO.has(tipo) && pool.length >= 3) { o.errores = pool.slice(0, 4); return o; }
    }
    throw new Error(`${ID}: no se pudo construir ${tipo}`);
  }
  return { ID, UNIDAD, VARS, crear, n, pot, pl, D, CONSTRUIR, construir, pegado, TIPOS_POR_IDEA, NIVEL, IDEA_DE, AIRE_CASOS, AGUA, EUTRO, MONO };
});
