// Etapa 19, tanda 2 (23 dic 2026): las cuatro unidades rehechas cuyo «Juega» conserva el id y cambió de controles. Mismo
// esquema que juegos-cambiados-e18.test.js: todo caso guardado con los controles de antes se abre bien en el juego de hoy.
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./avance.js');
const T = require('./teoria.js');

const rango = (a, b, p = 1) => Array.from({ length: Math.round((b - a) / p) + 1 }, (_, k) => Math.round((a + k * p) * 1e6) / 1e6);
const OG = 'fisica.optica-geometrica', PP = 'geometria.prisma-y-piramide', IE = 'fisica.induccion-electromagnetica', SR = 'geometria.solidos-de-revolucion';
// La versión de cada unidad antes de la etapa 19 (main v340): la app la guarda en cada caso.
const VERSION_ANTES = { [OG]: '0.1.0', [PP]: '0.2.0', [IE]: '0.1.0', [SR]: '0.2.0' };
// Todos los valores que daban los controles de antes, de cada idea con regla.
const VIEJOS = {
  [OG]: { snell: { a: rango(0, 80, 10), m: ['agua', 'vidrio', 'diamante'] }, 'reflexion-total': { a: rango(0, 40, 5), m: ['vidrio', 'diamante'] },
    'espejo-concavo': { d: rango(12, 36, 6) }, 'lente-delgada': { d: rango(15, 40, 5) } },
  [PP]: { prisma: { th: rango(45, 90, 15) }, 'tronco-de-piramide': { b: rango(1, 3.5, 0.5) } },
  [IE]: { lenz: { polo: ['N', 'S'], mueve: ['acerca', 'aleja', 'quieto'], t: rango(0, 3, 0.5) },
    generador: { Vm: rango(100, 340, 20), fr: rango(1, 4), t: rango(0, 1, 0.01) }, transformador: { np: rango(100, 500, 100), ns: rango(100, 1000, 100) } },
  [SR]: { cilindro: { g1: rango(1, 3, 0.5), g2: rango(3, 4, 0.5) }, desarrollo: { r: rango(1, 4), g: rango(5, 8) }, esfera: { R: rango(1, 6) },
    'zona-y-casquete': { y: rango(-5, 3) }, pappus: { d: rango(1, 3.5, 0.5) } },
};
// Juegos que cambiaron sin dejar fuera ningún valor de antes, con el mismo significado: no llevan regla.
const SIN_REGLA = {
  [OG]: { 'espejo-plano': { d: rango(2, 10, 2) },   // la vela llega hoy a 14 cm, de 1 en 1
    fabricante: { R: rango(10, 40, 10), n: rango(1.4, 1.8, 0.1) } },   // el radio va hoy de 5 en 5
  [PP]: { piramide: { h: rango(2, 7) },   // la misma pirámide de base 6: hoy de 1 a 8
    'tronco-de-prisma': { h1: rango(1, 6), h2: rango(1, 6), h3: rango(1, 6) } },   // la misma base de 10: las aristas llegan a 7
  [SR]: { cono: { h: rango(2, 7) } },   // el mismo cono de radio 3: hoy de 1 a 8
};
// Juegos de ideas que salieron (Prisma y pirámide). Uno se muda a la mesa que hoy muestra lo mismo; el otro no tiene a dónde ir.
const SALIERON = { 'semejanza-de-solidos': { t: rango(0.25, 1, 0.25) }, paralelepipedo: { a: rango(1, 6), b: rango(1, 5), c: rango(1, 6) } };
// Las reglas de las etapas anteriores (juegos-cambiados.test.js y juegos-cambiados-e18.test.js).
const OTRAS = ['razonamiento-matematico.ruedas-poleas-engranajes', 'razonamiento-matematico.rutas-y-visualizacion-espacial',   // etapa 20 (juegos-cambiados en sus pruebas de unidad)
  'aritmetica.estadistica', 'algebra.exponenciales-y-logaritmos', 'aritmetica.analisis-combinatorio', 'geometria.geometria-analitica', 'quimica.ambiente-y-quimica-aplicada', 'quimica.recursos-naturales', 'razonamiento-matematico.traslados-y-puntos-cardinales',
  'algebra.numeros-reales', 'aritmetica.conjuntos', 'razonamiento-matematico.trazos-y-perimetros', 'trigonometria.triangulos-oblicuangulos',
  'fisica.ondas-mecanicas', 'razonamiento-verbal.texto-y-contexto', 'razonamiento-verbal.textos-argumentativos-y-dialecticos', 'trigonometria.areas-y-lineas-notables'];
// Las de la tanda 1 de la etapa 19 (juegos-cambiados-e19b.test.js).
const E19B = ['razonamiento-verbal.textos-filosoficos-y-cientificos', 'razonamiento-verbal.lectura-en-ingles', 'algebra.sucesiones-y-series'];
const combinar = o => Object.entries(o).reduce((l, [k, vs]) => l.flatMap(x => vs.map(v => Object.assign({}, x, { [k]: v }))), [{}]);
const unidad = u => require(`../contenido/teoria/${u.replace('.', '/')}.js`);
const plano = x => (typeof x === 'string' ? x : Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? plano(x.t !== undefined ? x.t : Object.values(x)) : x === undefined || x === null ? '' : String(x));
// El texto de una lectura sin sus marcas invisibles y con espacios corrientes, para compararlo.
const limpio = x => plano(x).replace(/\u2060/g, '').replace(/\s/g, ' ');
const enControles = (ctr, v, donde) => {
  for (const k of ctr) {
    const w = v[k.id];
    if (k.opciones) assert.ok(k.opciones.some(o => o.valor === w), `${donde}.${k.id} = ${w}`);
    else assert.ok(w >= k.min && w <= k.max && Math.abs((w - k.min) / k.paso - Math.round((w - k.min) / k.paso)) < 1e-6, `${donde}.${k.id} = ${w}`);
  }
};
// Un caso como lo guardaba la app antes de la etapa 19: con la versión de la unidad de entonces.
const caso = (u, mesa, valores, version = VERSION_ANTES[u]) => Object.assign({ id: 'x', unidad: u, mesa, nombre: 'mío', valores: Object.assign({}, valores) }, version ? { version } : {});
const migrado = (u, mesa, valores, version) => { const est = { coleccion: [caso(u, mesa, valores, version)] }; A.migrar(est); return est; };
// Las mesas que arma hoy el laboratorio de la unidad (las propias y los juegos sin mesa propia), como las ve la app.
const mesasHoy = def => A.labDeUnidad(def).mesas.split(' ').map(id => ({ id }));
// A dónde va a parar un caso: una mesa propia, o el juego de una idea (el de la suya, o el de otra si se mudó).
const destinoDe = (def, c) => def.laboratorio.find(m => m.id === c.mesa) || (def.ideas.find(i => i.id === c.mesa.replace(/^juego-/, '')) || {}).juega;

test('las reglas son las de la etapa 19 más las de antes, una por idea de VIEJOS (y la del juego que se muda a «escala»)', () => {
  assert.deepEqual(Object.keys(A.JUEGOS_CAMBIADOS).sort(), OTRAS.concat(Object.keys(VIEJOS), E19B, ['razonamiento-matematico.transformaciones-de-figuras', 'trigonometria.conicas', 'aritmetica.probabilidades']).sort());
  for (const [u, ideas] of Object.entries(VIEJOS)) {
    assert.deepEqual(Object.keys(A.JUEGOS_CAMBIADOS[u]).sort(), Object.keys(ideas).concat(u === PP ? ['semejanza-de-solidos'] : []).sort(), u);
    for (const id of Object.keys(ideas)) assert.ok(unidad(u).ideas.find(i => i.id === id).juega, `${u}/${id}: la idea sigue con su juego`);
    // La versión de hoy es posterior a la de antes: la regla que mira la versión (espejo cóncavo) distingue los casos.
    assert.notEqual(unidad(u).version, VERSION_ANTES[u], u);
  }
  assert.equal(unidad(OG).version, '0.2.0', 'la regla de espejo-concavo compara con esta versión: si la unidad sube, la regla no cambia');
});

test('todo caso viejo queda dentro de los controles del juego nuevo, se dibuja, y sus valores de antes no se borran', () => {
  let n = 0, cambiados = 0;
  for (const [u, ideas] of Object.entries(VIEJOS)) {
    const def = unidad(u), lab = A.labDeUnidad(def);
    for (const [id, ctl] of Object.entries(ideas)) {
      const idea = def.ideas.find(i => i.id === id);
      // Ninguna de estas ideas comparte su id con una mesa propia: el juego pudo guardarse con cualquiera de sus dos ids.
      assert.ok(!def.laboratorio.some(m => m.id === id || m.id === `juego-${id}`), `${u}/${id}`);
      for (const v of combinar(ctl)) for (const mesa of [id, `juego-${id}`]) {
        const est = migrado(u, mesa, v), c = est.coleccion[0], destino = destinoDe(def, c);
        assert.ok(destino, `${u}/${id} → ${c.mesa}`);
        if (c.mesaAntes) { assert.equal(c.mesaAntes, mesa); assert.notEqual(destino, idea.juega); } else { assert.equal(c.mesa, mesa); assert.equal(destino, idea.juega); assert.ok(A.esCasoDeJuego(c, idea), `${u}/${id} ${JSON.stringify(v)}`); }
        assert.ok(A.casoConMesa(c, lab), `${u}/${id}: el caso se puede abrir`);
        enControles(destino.controles, c.valores, `${u}/${id}`);
        // Nada sobra: el caso trae solo los controles de hoy (salvo el que no se tocó, que conserva lo suyo).
        if (c.valoresAntes) assert.deepEqual(Object.keys(c.valores).sort(), destino.controles.map(k => k.id).sort(), `${u}/${id}`);
        destino.dibujo(c.valores); destino.lectura(c.valores);
        if (c.valoresAntes) { assert.deepEqual(c.valoresAntes, v); cambiados++; } else assert.deepEqual(c.valores, v);
        assert.equal(c.nombre, 'mío'); assert.equal(c.version, VERSION_ANTES[u]);
        const una = JSON.stringify(est.coleccion);
        assert.equal(A.migrar(est), false, `${u}/${id}: la segunda vez no hay cambio`);
        assert.equal(JSON.stringify(est.coleccion), una, 'la segunda vez no cambia nada');
        n++;
      }
    }
  }
  assert.ok(n > 10000 && cambiados > 10000, `${n} casos, ${cambiados} cambiados`);
});

test('un caso guardado con el juego nuevo no se toca: ninguno de toda su grilla', () => {
  let n = 0;
  for (const [u, ideas] of Object.entries(VIEJOS)) for (const id of Object.keys(ideas)) {
    const def = unidad(u), i = def.ideas.find(x => x.id === id);
    for (const valores of [T.inicio(i.juega)].concat(T.grilla(i.juega.controles))) for (const mesa of [id, `juego-${id}`]) {
      // Como lo guarda la app: con la versión de hoy.
      const est = { coleccion: [{ id: 'x', unidad: u, mesa, valores: Object.assign({}, valores), version: def.version }] };
      A.migrar(est);
      assert.deepEqual(est.coleccion[0], { id: 'x', unidad: u, mesa, valores, version: def.version }, `${u}/${id}`);
      n++;
    }
  }
  assert.ok(n > 3000, `${n}`);
});

test('salvo en el espejo cóncavo, la regla reconoce el caso por sus valores: con o sin versión guardada da lo mismo', () => {
  for (const [u, ideas] of Object.entries(VIEJOS)) for (const [id, ctl] of Object.entries(ideas)) {
    if (id === 'espejo-concavo') continue;
    const def = unidad(u), i = def.ideas.find(x => x.id === id), todos = combinar(ctl);
    for (const v of todos.filter((_, k) => k % 7 === 0)) for (const version of [undefined, def.version, '9.0.0'])
      assert.deepEqual(migrado(u, `juego-${id}`, v, version).coleccion[0].valores, migrado(u, `juego-${id}`, v).coleccion[0].valores, `${u}/${id}`);
    for (const valores of T.grilla(i.juega.controles).filter((_, k) => k % 7 === 0)) {
      const est = { coleccion: [{ id: 'x', unidad: u, mesa: id, valores: Object.assign({}, valores) }] }; A.migrar(est);
      assert.deepEqual(est.coleccion[0], { id: 'x', unidad: u, mesa: id, valores }, `${u}/${id}: un caso de hoy sin versión tampoco se toca`);
    }
  }
});

test('espejo cóncavo: el mismo control con otro foco; el caso de antes se reconoce por su versión', () => {
  const idea = unidad(OG).ideas.find(i => i.id === 'espejo-concavo'), de = (d, version) => migrado(OG, 'juego-espejo-concavo', { d }, version).coleccion[0];
  // Antes f = 8 cm; hoy f = 10 cm. La vela queda a la misma distancia en focos: el mismo aumento (−f / (dₒ − f)).
  const m = (f, d) => -f / (d - f);
  for (const [antes, hoy] of [[12, 15], [18, 23], [24, 30], [30, 38], [36, 40]]) {
    for (const version of ['0.1.0', undefined, '0.1.9']) assert.deepEqual(de(antes, version).valores, { d: hoy }, `${antes} (${version})`);
    assert.equal(m(8, antes) < -1, m(10, hoy) < -1, 'ampliada o reducida, como antes');
    if (antes < 36) assert.ok(Math.abs(m(8, antes) - m(10, hoy)) < 0.04, `${antes}: mismo aumento`);
  }
  assert.match(limpio(idea.juega.lectura(de(24).valores)), /= 15 cm/, 'en 2f la imagen sigue en 2f... de la lente nueva: di = 15');
  // Un caso guardado con la unidad de hoy (o una posterior) no se toca, aunque su valor exista en la grilla de antes.
  for (const version of ['0.2.0', '0.2.1', '1.0.0']) for (const d of [18, 24, 30, 36]) {
    const c = de(d, version); assert.deepEqual(c.valores, { d }); assert.equal(c.valoresAntes, undefined);
  }
  // Ya migrado, no se vuelve a escalar (15 → 18,75 sería un error): lo dice `valoresAntes`.
  const est = migrado(OG, 'espejo-concavo', { d: 12 }); assert.equal(A.migrar(est), false); assert.deepEqual(est.coleccion[0].valores, { d: 15 });
});

test('los juegos que solo ampliaron sus controles no llevan regla: todo caso viejo vale igual', () => {
  for (const [u, ideas] of Object.entries(SIN_REGLA)) for (const [id, ctl] of Object.entries(ideas)) {
    assert.equal(Object.prototype.hasOwnProperty.call(A.JUEGOS_CAMBIADOS[u], id), false, `${u}/${id}`);
    const idea = unidad(u).ideas.find(i => i.id === id);
    for (const v of combinar(ctl)) {
      const c = migrado(u, `juego-${id}`, v).coleccion[0];
      assert.deepEqual(c.valores, v); assert.equal(c.valoresAntes, undefined);
      assert.ok(A.esCasoDeJuego(c, idea)); enControles(idea.juega.controles, c.valores, `${u}/${id}`);
      idea.juega.dibujo(c.valores); idea.juega.lectura(c.valores);
    }
  }
  // Y lo que mostraban es lo mismo: el mismo espejo plano, la misma lente (f = 10 cm), la misma pirámide, la misma base y el mismo cono.
  const lee = (u, id, v) => limpio(unidad(u).ideas.find(i => i.id === id).juega.lectura(v));
  assert.match(lee(OG, 'espejo-plano', { d: 10 }), /2 · 10 = 20 cm/);
  assert.match(lee(OG, 'fabricante', { R: 20, n: 1.5 }), /f = 20 cm.*P = 5 D/);
  assert.match(lee(PP, 'piramide', { h: 4 }), /√\(4² \+ 3²\)/);
  assert.match(lee(PP, 'tronco-de-prisma', { h1: 4, h2: 2, h3: 5 }), /B = 10/);
  assert.match(lee(SR, 'cono', { h: 4 }), /√\(3² \+ 4²\) = 5/);
});

test('Prisma y pirámide: el juego de la idea que salió se muda a «escala»; el de la caja queda como «caso sin mesa»', () => {
  const def = unidad(PP), lab = A.labDeUnidad(def), escala = def.laboratorio.find(m => m.id === 'escala');
  for (const id of Object.keys(SALIERON)) assert.equal(def.ideas.some(i => i.id === id), false, id);
  assert.equal(Object.prototype.hasOwnProperty.call(A.JUEGOS_CAMBIADOS[PP], 'paralelepipedo'), false);
  // «Escala al cubo» tiene el control del juego de antes, con el mismo rango, y lee lo mismo.
  assert.deepEqual(escala.controles.map(k => [k.id, k.min, k.max, k.paso]), [['t', 0.25, 1, 0.25]]);
  assert.match(limpio(escala.lectura({ t: 0.75 })), /alturas ×0,75.*áreas ×0,5625.*volúmenes ×0,4219/);
  for (const v of combinar(SALIERON['semejanza-de-solidos'])) for (const mesa of ['semejanza-de-solidos', 'juego-semejanza-de-solidos']) {
    const est = migrado(PP, mesa, v), c = est.coleccion[0];
    assert.deepEqual(c, Object.assign(caso(PP, 'escala', v), { valoresAntes: v, mesaAntes: mesa }));
    assert.ok(A.casoConMesa(c, lab)); escala.dibujo(c.valores);
    assert.equal(A.migrar(est), false, 'la segunda vez no hay cambio');
  }
  // Un caso de la mesa «escala» no pasa por ninguna regla.
  for (const v of T.grilla(escala.controles)) { const est = { coleccion: [caso(PP, 'escala', v)] }; A.migrar(est); assert.deepEqual(est.coleccion[0], caso(PP, 'escala', v)); }
  // La caja con su diagonal no tiene a dónde ir: ni se toca, ni se borra, ni «vuelve»; la app no ofrece abrirla.
  for (const v of combinar(SALIERON.paralelepipedo)) for (const mesa of ['paralelepipedo', 'juego-paralelepipedo']) {
    const est = { coleccion: [caso(PP, mesa, v)] }; A.migrar(est);
    assert.deepEqual(est.coleccion[0], caso(PP, mesa, v), 'ni se toca ni se borra');
    assert.equal(A.casoConMesa(est.coleccion[0], lab), false, 'la app no ofrece abrirlo');
    assert.deepEqual(A.juegosGuardados(est, def, mesasHoy(def)).vuelven, []);
  }
  // Tampoco «vuelve» un caso de la idea que salió si llegara sin su control (no pasa por la regla).
  const raro = { coleccion: [caso(PP, 'juego-semejanza-de-solidos', { k: 1 })] };
  A.migrar(raro); assert.deepEqual(raro.coleccion[0], caso(PP, 'juego-semejanza-de-solidos', { k: 1 })); assert.equal(A.casoConMesa(raro.coleccion[0], lab), false);
});

test('Prisma y pirámide: el prisma que se inclinaba se muda al juego de «prisma oblicuo», que vuelve para quien lo guardó', () => {
  const def = unidad(PP), lab = A.labDeUnidad(def), oblicuo = def.ideas.find(i => i.id === 'prisma-oblicuo');
  // Hoy ese juego no está en el laboratorio (su idea tiene mesa propia): reaparece solo para quien tiene el caso.
  assert.equal(lab.mesas.split(' ').includes('juego-prisma-oblicuo'), false);
  assert.ok(lab.mesas.split(' ').includes('juego-prisma'), 'el juego nuevo de la idea prisma sí está');
  for (const th of VIEJOS[PP].prisma.th) for (const mesa of ['prisma', 'juego-prisma']) {
    const est = migrado(PP, mesa, { th }), c = est.coleccion[0];
    assert.equal(c.mesa, 'juego-prisma-oblicuo'); assert.deepEqual(c.valores, { th }); assert.equal(c.mesaAntes, mesa);
    assert.ok(A.esCasoDeJuego(c, oblicuo)); assert.ok(A.casoConMesa(c, lab));
    assert.deepEqual(A.juegosGuardados(est, def, mesasHoy(def)).vuelven, ['prisma-oblicuo']);
    assert.match(limpio(oblicuo.juega.lectura(c.valores)), new RegExp(`sen ${th}°`));
  }
  // Un caso del juego de «prisma oblicuo» guardado hoy no pasa por ninguna regla.
  for (const v of T.grilla(oblicuo.juega.controles)) { const est = { coleccion: [caso(PP, 'juego-prisma-oblicuo', v, def.version)] }; A.migrar(est); assert.deepEqual(est.coleccion[0], caso(PP, 'juego-prisma-oblicuo', v, def.version)); }
});

test('cada regla conserva lo que dice: se lee lo mismo que antes, o lo más cercano', () => {
  const val = (u, id, valores, mesa = `juego-${id}`) => migrado(u, mesa, valores).coleccion[0].valores;
  const lee = (u, id, valores) => { const c = migrado(u, `juego-${id}`, valores).coleccion[0]; return `${c.mesa} ${JSON.stringify(c.valores)}: ${limpio(destinoDe(unidad(u), c).lectura(c.valores))}`; };
  // Óptica. Snell: solo el rayo por la normal cambia, con su material.
  assert.deepEqual(val(OG, 'snell', { a: 0, m: 'diamante' }), { a: 10, m: 'diamante' });
  assert.deepEqual(val(OG, 'snell', { a: 40, m: 'vidrio' }), { a: 40, m: 'vidrio' });
  assert.match(lee(OG, 'snell', { a: 40, m: 'vidrio' }), /sen 40° = 1,5 · sen 25,4°/);   // θ₂ = 25,4°, como antes
  // Reflexión total: el mismo rayo que sale al aire. Vidrio a 20° salía a 30,9°; diamante a 20°, a 55,9°.
  assert.match(lee(OG, 'reflexion-total', { a: 20, m: 'vidrio' }), /\{"a":22.5\}.*= 1 · sen 30,7°/);
  assert.match(lee(OG, 'reflexion-total', { a: 20, m: 'diamante' }), /\{"a":38.5\}.*= 1 · sen 56,1°/);
  assert.deepEqual(val(OG, 'reflexion-total', { a: 0, m: 'diamante' }), { a: 0 });
  assert.deepEqual(val(OG, 'reflexion-total', { a: 25, m: 'diamante' }), { a: 48 }, 'no salía: queda en el tope, casi rasante');
  assert.deepEqual(val(OG, 'reflexion-total', { a: 40, m: 'vidrio' }), { a: 46.5 });   // 74,6° afuera
  // Todo caso que salía sigue saliendo con el mismo ángulo, a menos de 2° (lo que da el medio grado cerca del tope).
  for (const v of combinar(VIEJOS[OG]['reflexion-total'])) {
    const s = (v.m === 'diamante' ? 2.42 : 1.5) * Math.sin(v.a * Math.PI / 180), a = val(OG, 'reflexion-total', v).a;
    if (s < 1) assert.ok(Math.abs(Math.asin(s) - Math.asin(4 / 3 * Math.sin(a * Math.PI / 180))) * 180 / Math.PI < 2, JSON.stringify(v)); else assert.equal(a, 48);
  }
  assert.deepEqual(val(OG, 'lente-delgada', { d: 40 }), { d: 35 });
  assert.match(lee(OG, 'lente-delgada', { d: 15 }), /\{"d":15\}.*= 30 cm/);   // di = 30 cm, como antes
  // Prisma y pirámide: el lado menor del tronco. b = 2 es el corte a 3 de la punta (lado 4 · 3/6 = 2: área 4).
  assert.match(lee(PP, 'tronco-de-piramide', { b: 2 }), /\{"h1":3\}.*corte 4, base 16/);
  assert.deepEqual(VIEJOS[PP]['tronco-de-piramide'].b.map(b => val(PP, 'tronco-de-piramide', { b }).h1), [2, 2, 3, 4, 5, 5]);
  // Inducción. Lenz: la espira se opone al imán que se acerca.
  assert.match(lee(IE, 'lenz', { polo: 'N', mueve: 'acerca', t: 2 }), /\{"campo":"entra","corr":"antihoraria"\}.*va contra el aumento/);
  assert.match(lee(IE, 'lenz', { polo: 'S', mueve: 'acerca', t: 0 }), /\{"campo":"sale","corr":"horaria"\}.*va contra el aumento/);
  for (const polo of ['N', 'S']) for (const mueve of ['aleja', 'quieto']) assert.deepEqual(val(IE, 'lenz', { polo, mueve, t: 1 }), T.inicio(unidad(IE).ideas.find(i => i.id === 'lenz').juega));
  assert.deepEqual(val(IE, 'generador', { Vm: 340, fr: 3, t: 0.37 }), { N: 200, fr: 3, t: 0.37 });
  // Transformador: la misma razón Ns/Np, así que el mismo voltaje de salida.
  assert.match(lee(IE, 'transformador', { np: 500, ns: 1000 }), /\{"np":400,"ns":800\}.*= 440 V/);
  assert.match(lee(IE, 'transformador', { np: 500, ns: 500 }), /\{"np":400,"ns":400\}.*= 220 V/);
  assert.deepEqual(val(IE, 'transformador', { np: 500, ns: 100 }), { np: 400, ns: 100 });
  assert.deepEqual(val(IE, 'transformador', { np: 100, ns: 1000 }), { np: 100, ns: 800 });
  assert.deepEqual(val(IE, 'transformador', { np: 400, ns: 800 }), { np: 400, ns: 800 });
  // Con Np = 500 el voltaje de salida queda a lo más a medio paso del secundario (o en el mínimo, 100 vueltas).
  for (const ns of rango(100, 1000, 100)) { const w = val(IE, 'transformador', { np: 500, ns }); assert.ok(Math.abs(w.ns / w.np - ns / 500) <= 0.125 + 1e-9, `${ns}`); }
  // Sólidos. El tronco de cilindro de generatrices 1,5 y 3,5 (media 2,5; radio 1,5) es la lata de 4 de radio y 7 de alto.
  assert.deepEqual(val(SR, 'cilindro', { g1: 1.5, g2: 3.5 }), { h: 7 });
  assert.deepEqual(val(SR, 'cilindro', { g1: 3, g2: 3 }), { h: 8 });   // ya era recto: 3 / 1,5 = 8 / 4
  assert.deepEqual(val(SR, 'desarrollo', { r: 3, g: 5 }), { th: 210 });   // 216°
  assert.deepEqual(val(SR, 'desarrollo', { r: 4, g: 8 }), { th: 180 });
  assert.deepEqual(val(SR, 'desarrollo', { r: 1, g: 8 }), { th: 60 });   // 45° queda entre 30° y 60°
  assert.deepEqual(val(SR, 'esfera', { R: 6 }), T.inicio(unidad(SR).ideas.find(i => i.id === 'esfera').juega));
  for (const y of VIEJOS[SR]['zona-y-casquete'].y) assert.match(lee(SR, 'zona-y-casquete', { y }), /\{"h":2\}.*= 20π/);   // la zona de antes: 20π
  assert.deepEqual(VIEJOS[SR].pappus.d.map(d => val(SR, 'pappus', { d }).d), [1, 2, 2, 3, 3, 4]);
});
