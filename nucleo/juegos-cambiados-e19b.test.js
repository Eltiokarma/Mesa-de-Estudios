// Etapa 19, tanda 1 (23 dic 2026): las otras cuatro unidades rehechas (dos de verbal y dos de álgebra) cuyo «Juega»
// conserva el id y cambió de controles. Mismo esquema que juegos-cambiados-e19.test.js: todo caso guardado con los
// controles de antes se abre bien en el juego de hoy.
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./avance.js');
const T = require('./teoria.js');

const rango = (a, b, p = 1) => Array.from({ length: Math.round((b - a) / p) + 1 }, (_, k) => Math.round((a + k * p) * 1e6) / 1e6);
const TFC = 'razonamiento-verbal.textos-filosoficos-y-cientificos', LEI = 'razonamiento-verbal.lectura-en-ingles', SS = 'algebra.sucesiones-y-series', TFI = 'algebra.tipos-de-funciones-e-inversa';
// La versión de cada unidad antes de la etapa 19 (main v340): la app la guarda en cada caso.
const VERSION_ANTES = { [TFC]: '0.2.0', [LEI]: '0.2.0', [SS]: '0.2.0', [TFI]: '0.3.0' };
// Todos los valores que daban los controles de antes, de cada idea con regla.
const VIEJOS = {
  [TFC]: { 'texto-cientifico': { k: rango(1, 4) }, 'texto-filosofico': { k: rango(1, 5) } },
  [LEI]: { 'palabras-que-enganan': { k: ['a', 'b', 'c', 'f'] }, 'main-idea': { k: ['main', 'detalle', 'general', 'primera'], f: ['o1', 'o2', 'o3'] } },
  [SS]: { progresiones: { tipo: ['suma', 'multiplica'], a1: rango(1, 3), k: rango(2, 3) }, recurrencia: { a1: rango(0, 5), a2: rango(0, 5) } },
};
// Las dos de Textos filosóficos y científicos conservan el control (k) con otras oraciones: se reconocen por la versión.
const POR_VERSION = ['texto-cientifico', 'texto-filosofico'];
// Juegos que no dejaron fuera ningún valor de antes, con el mismo significado: no llevan regla.
const SIN_REGLA = {
  [LEI]: { 'stated-or-not': { k: ['stated', 'false', 'notstated'], f: ['o1', 'o2', 'o3'] } },   // los mismos tres statements y las mismas tres oraciones
  [SS]: { telescopica: { n: rango(2, 7) },   // la misma suma: hoy n llega a 8
    limite: { s: ['3 − 2/n', '1/n', '(−1)ⁿ', 'n/2', '2 + (−1)ⁿ/n'] }, 'serie-geometrica': { r: ['1/2', '1/3', '2/3', '−1/2', '1'] } },   // los mismos controles
  [TFI]: { inversa: { m: rango(1, 3), b: rango(-2, 2) },   // la misma recta f(x) = mx + b: hoy m se elige entre seis pendientes (1, 2 y 3 siguen) y b va de −3 a 3
    modelacion: { v0: rango(200, 600, 100), r: rango(20, 80, 20) } },   // el mismo tanque: solo cambió cómo abre
};
// El juego de la idea que salió (Sucesiones y series): la suma 1 + 2 + … + n escrita dos veces.
const GAUSS = { n: rango(3, 8) };
// Las reglas de las etapas anteriores (juegos-cambiados.test.js, juegos-cambiados-e18.test.js y juegos-cambiados-e19.test.js).
const OTRAS = ['razonamiento-matematico.ruedas-poleas-engranajes', 'razonamiento-matematico.rutas-y-visualizacion-espacial',   // etapa 20 (juegos-cambiados en sus pruebas de unidad)
  'aritmetica.estadistica', 'algebra.exponenciales-y-logaritmos', 'aritmetica.analisis-combinatorio', 'geometria.geometria-analitica', 'quimica.ambiente-y-quimica-aplicada', 'quimica.recursos-naturales', 'razonamiento-matematico.traslados-y-puntos-cardinales',
  'algebra.numeros-reales', 'aritmetica.conjuntos', 'razonamiento-matematico.trazos-y-perimetros', 'trigonometria.triangulos-oblicuangulos',
  'fisica.ondas-mecanicas', 'razonamiento-verbal.texto-y-contexto', 'razonamiento-verbal.textos-argumentativos-y-dialecticos', 'trigonometria.areas-y-lineas-notables',
  'fisica.optica-geometrica', 'geometria.prisma-y-piramide', 'fisica.induccion-electromagnetica', 'geometria.solidos-de-revolucion'];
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
// A dónde va a parar un caso: una mesa propia, o el juego de una idea.
const destinoDe = (def, c) => def.laboratorio.find(m => m.id === c.mesa) || (def.ideas.find(i => i.id === c.mesa.replace(/^juego-/, '')) || {}).juega;
// Los ids con que pudo guardarse el juego de una idea.
const ids = id => [id, `juego-${id}`];

test('las reglas son las de la tanda 1 de la etapa 19 más las de antes, una por idea de VIEJOS', () => {
  assert.deepEqual(Object.keys(A.JUEGOS_CAMBIADOS).sort(), OTRAS.concat(Object.keys(VIEJOS), ['razonamiento-matematico.transformaciones-de-figuras', 'trigonometria.conicas', 'aritmetica.probabilidades']).sort());
  for (const [u, ideas] of Object.entries(VIEJOS)) {
    assert.deepEqual(Object.keys(A.JUEGOS_CAMBIADOS[u]).sort(), Object.keys(ideas).sort(), u);
    for (const id of Object.keys(ideas)) assert.ok(unidad(u).ideas.find(i => i.id === id).juega, `${u}/${id}: la idea sigue con su juego`);
  }
  // La versión de hoy es posterior a la de antes en las cuatro unidades.
  for (const u of Object.keys(VERSION_ANTES)) assert.notEqual(unidad(u).version, VERSION_ANTES[u], u);
  assert.equal(unidad(TFC).version, '0.3.0', 'las dos reglas de esta unidad comparan con esta versión: si la unidad sube, las reglas no cambian');
  assert.equal(Object.prototype.hasOwnProperty.call(A.JUEGOS_CAMBIADOS, TFI), false, 'Tipos de funciones e inversa no necesita reglas');
});

test('todo caso viejo queda dentro de los controles de hoy, se dibuja y se lee, y sus valores de antes no se borran', () => {
  let n = 0, cambiados = 0;
  for (const [u, ideas] of Object.entries(VIEJOS)) {
    const def = unidad(u), lab = A.labDeUnidad(def);
    for (const [id, ctl] of Object.entries(ideas)) {
      const idea = def.ideas.find(i => i.id === id), propia = def.laboratorio.find(m => m.id === id);
      for (const v of combinar(ctl)) for (const mesa of ids(id)) {
        const est = migrado(u, mesa, v), c = est.coleccion[0], destino = destinoDe(def, c);
        assert.ok(destino, `${u}/${id} → ${c.mesa}`);
        // En Lectura en inglés la idea tiene mesa propia con su id: el caso termina en ella, se haya guardado con un id o con el otro.
        if (propia) { assert.equal(c.mesa, id); assert.equal(destino, propia); assert.equal(c.mesaAntes, mesa === id ? undefined : mesa); }
        else { assert.equal(c.mesa, mesa); assert.equal(c.mesaAntes, undefined); assert.equal(destino, idea.juega); }
        assert.ok(A.esCasoDeJuego(c, idea), `${u}/${id} ${JSON.stringify(v)}`);
        assert.ok(A.casoConMesa(c, lab), `${u}/${id}: el caso se puede abrir`);
        // Un juego que no está en el laboratorio de hoy vuelve para quien lo guardó; el que está con su otro id lo recoge («también»).
        if (!propia) { const g = A.juegosGuardados(est, def, mesasHoy(def)), esta = ids(id).some(x => lab.mesas.split(' ').includes(x));
          assert.deepEqual(g.vuelven, esta ? [] : [id], `${u}/${id}`); assert.ok(g.tambien[id].includes(c.mesa), `${u}/${id}`); }
        enControles(destino.controles, c.valores, `${u}/${id}`);
        // Nada sobra: el caso trae solo los controles de hoy.
        assert.deepEqual(Object.keys(c.valores).sort(), destino.controles.map(k => k.id).sort(), `${u}/${id}`);
        assert.ok(destino.dibujo(c.valores)); assert.ok(limpio(destino.lectura(c.valores)).length > 3 && !/NaN|undefined/.test(limpio(destino.lectura(c.valores))), `${u}/${id}`);
        assert.deepEqual(c.valoresAntes, v, `${u}/${id}: todos cambian`); cambiados++;
        assert.equal(c.nombre, 'mío'); assert.equal(c.version, VERSION_ANTES[u]);
        const una = JSON.stringify(est.coleccion);
        assert.equal(A.migrar(est), false, `${u}/${id}: la segunda vez no hay cambio`);
        assert.equal(JSON.stringify(est.coleccion), una, 'la segunda vez no cambia nada');
        n++;
      }
    }
  }
  assert.equal(n, 2 * (4 + 5 + 4 + 12 + 12 + 36)); assert.equal(cambiados, n);
});

test('un caso guardado con el juego nuevo no se toca: ninguno de toda su grilla', () => {
  let n = 0;
  for (const [u, ideas] of Object.entries(VIEJOS)) for (const id of Object.keys(ideas)) {
    const def = unidad(u), i = def.ideas.find(x => x.id === id);
    for (const valores of [T.inicio(i.juega)].concat(T.grilla(i.juega.controles))) for (const mesa of ids(id)) {
      // Como lo guarda la app: con la versión de hoy.
      const est = { coleccion: [{ id: 'x', unidad: u, mesa, valores: Object.assign({}, valores), version: def.version }] };
      A.migrar(est);
      assert.deepEqual(est.coleccion[0], { id: 'x', unidad: u, mesa, valores, version: def.version }, `${u}/${id}`);
      n++;
    }
  }
  assert.ok(n > 8000, `${n}`);
});

test('salvo en Textos filosóficos y científicos, la regla reconoce el caso por sus valores: con o sin versión guardada da lo mismo', () => {
  for (const [u, ideas] of Object.entries(VIEJOS)) for (const [id, ctl] of Object.entries(ideas)) {
    if (POR_VERSION.includes(id)) { assert.equal(u, TFC); continue; }
    const def = unidad(u), i = def.ideas.find(x => x.id === id);
    for (const v of combinar(ctl)) for (const version of [undefined, def.version, '9.0.0'])
      assert.deepEqual(migrado(u, `juego-${id}`, v, version).coleccion[0].valores, migrado(u, `juego-${id}`, v).coleccion[0].valores, `${u}/${id}`);
    for (const valores of T.grilla(i.juega.controles).filter((_, k) => k % 7 === 0)) {
      const est = { coleccion: [{ id: 'x', unidad: u, mesa: id, valores: Object.assign({}, valores) }] }; A.migrar(est);
      assert.deepEqual(est.coleccion[0], { id: 'x', unidad: u, mesa: id, valores }, `${u}/${id}: un caso de hoy sin versión tampoco se toca`);
    }
  }
});

test('Textos filosóficos y científicos: el mismo control con otras oraciones; el caso de antes se reconoce por su versión', () => {
  const def = unidad(TFC), lee = (id, k) => limpio(def.ideas.find(i => i.id === id).juega.lectura({ k }));
  const de = (id, k, version, mesa = `juego-${id}`) => migrado(TFC, mesa, { k }, version).coleccion[0];
  // Científico: la oración que solo propone era la 3 y hoy es la 4; las demás quedan en la 1, que es un dato observado.
  assert.match(lee('texto-cientifico', 4), /^Propuesto/); assert.match(lee('texto-cientifico', 1), /^Observado/);
  for (const version of ['0.2.0', undefined, '0.1.0', '0.2.9']) {
    assert.deepEqual(rango(1, 4).map(k => de('texto-cientifico', k, version).valores.k), [1, 1, 4, 1], String(version));
    // Filosófico: las marcas del texto no tienen par en los casos de hoy; abre como empieza el juego.
    for (const k of rango(1, 5)) assert.deepEqual(de('texto-filosofico', k, version).valores, T.inicio(def.ideas.find(i => i.id === 'texto-filosofico').juega), String(version));
  }
  // Es lo mismo que hacen las mudanzas de las mesas «informe» y «amistad», que mostraban esos dos textos.
  for (const k of rango(1, 4)) {
    const est = { coleccion: [caso(TFC, 'informe', { k }), caso(TFC, 'texto-cientifico', { k }), caso(TFC, 'amistad', { k }), caso(TFC, 'texto-filosofico', { k })] };
    assert.equal(A.migrar(est), true);
    assert.deepEqual(est.coleccion.map(c => c.mesa), ['cuaderno', 'texto-cientifico', 'amigo', 'texto-filosofico']);
    assert.deepEqual(est.coleccion[0].valores, est.coleccion[1].valores); assert.deepEqual(est.coleccion[2].valores, est.coleccion[3].valores);
    assert.equal(A.migrar(est), false);
  }
  // Un caso guardado con la unidad de hoy (o una posterior) no se toca, aunque su valor exista en la grilla de antes.
  for (const id of POR_VERSION) for (const version of ['0.3.0', '0.3.1', '1.0.0']) for (const k of rango(1, 4)) {
    const c = de(id, k, version); assert.deepEqual(c.valores, { k }); assert.equal(c.valoresAntes, undefined);
  }
  // Ya migrado, no se vuelve a mover (la 3 pasó a la 4; una 4 de antes pasaría a la 1): lo dice `valoresAntes`.
  const est = migrado(TFC, 'texto-cientifico', { k: 3 }); assert.equal(A.migrar(est), false); assert.deepEqual(est.coleccion[0].valores, { k: 4 });
  // Y los casos de las mesas de hoy, que comparten ese control, no pasan por estas reglas: ni con versión vieja.
  for (const mesa of ['cuaderno', 'amigo', 'contraejemplo']) for (const k of rango(1, 4)) {
    const e2 = { coleccion: [caso(TFC, mesa, { k })] }; A.migrar(e2); assert.deepEqual(e2.coleccion[0], caso(TFC, mesa, { k }));
  }
});

test('los juegos que no dejaron fuera ningún valor no llevan regla: todo caso viejo vale igual', () => {
  for (const [u, ideas] of Object.entries(SIN_REGLA)) for (const [id, ctl] of Object.entries(ideas)) {
    assert.equal(Object.prototype.hasOwnProperty.call(A.JUEGOS_CAMBIADOS[u] || {}, id), false, `${u}/${id}`);
    const def = unidad(u), lab = A.labDeUnidad(def), idea = def.ideas.find(i => i.id === id);
    for (const v of combinar(ctl)) for (const mesa of ids(id)) {
      const est = migrado(u, mesa, v), c = est.coleccion[0], destino = destinoDe(def, c);
      assert.deepEqual(c, caso(u, mesa, v));
      assert.ok(A.esCasoDeJuego(c, idea)); assert.ok(A.casoConMesa(c, lab), `${u}/${id} (${mesa})`);
      enControles(destino.controles, c.valores, `${u}/${id}`);
      destino.dibujo(c.valores); assert.ok(!/NaN|undefined/.test(limpio(destino.lectura(c.valores))));
    }
  }
  // Los valores de m son números, como antes: 1, 2 y 3 siguen entre las opciones.
  const inversa = unidad(TFI).ideas.find(i => i.id === 'inversa').juega;
  assert.deepEqual(inversa.controles[0].opciones.map(o => o.valor), [-2, -1, 0.5, 1, 2, 3]);
  assert.deepEqual(inversa.controles.slice(1).map(k => [k.id, k.min, k.max, k.paso]), [['b', -3, 3, 1]]);
  // Y lo que mostraban es lo mismo: la misma recta, el mismo tanque, la misma suma, los mismos statements.
  const lee = (u, id, v) => limpio(unidad(u).ideas.find(i => i.id === id).juega.lectura(v));
  assert.match(lee(TFI, 'inversa', { m: 3, b: -2 }), /f\(1\) = 1 y f⁻¹\(1\) = 1/);   // f(x) = 3x − 2
  assert.match(lee(TFI, 'inversa', { m: 1, b: -2 }), /f\(1\) = −1/);
  assert.match(lee(TFI, 'modelacion', { v0: 200, r: 20 }), /Se vacía en t = 10 min/);
  assert.match(lee(LEI, 'stated-or-not', { k: 'stated', f: 'o2' }), /La 2 lo decide: True/);
  assert.match(lee(LEI, 'stated-or-not', { k: 'false', f: 'o1' }), /La 1 lo decide: False/);
  // «Stated or not» guardado como juego (`juego-stated-or-not`) vuelve para quien lo guardó; con el id de la idea ya está en su mesa propia.
  const def = unidad(LEI), est = migrado(LEI, 'juego-stated-or-not', { k: 'false', f: 'o1' });
  assert.ok(def.laboratorio.some(m => m.id === 'stated-or-not'));
  assert.deepEqual(A.juegosGuardados(est, def, mesasHoy(def)).vuelven, ['stated-or-not']);
});

test('Lectura en inglés: los casos del juego de antes quedan en la mesa propia de su idea, y las mesas retiradas siguen mudándose igual', () => {
  const def = unidad(LEI), lab = A.labDeUnidad(def);
  for (const id of ['palabras-que-enganan', 'main-idea']) assert.ok(lab.mesas.split(' ').includes(id) && !lab.mesas.split(' ').includes(`juego-${id}`), id);
  const val = (id, v, mesa = `juego-${id}`) => migrado(LEI, mesa, v).coleccion[0];
  // «Actually» era a y hoy es 2; «library» era b y hoy es 1; «used to» y «few» ya no están: quedan en «library».
  assert.deepEqual(['a', 'b', 'c', 'f'].map(k => val('palabras-que-enganan', { k }).valores), [{ k: 2, s: 'par' }, { k: 1, s: 'par' }, { k: 1, s: 'par' }, { k: 1, s: 'par' }]);
  const palabras = def.laboratorio.find(m => m.id === 'palabras-que-enganan');
  assert.deepEqual(palabras.controles[0].opciones.map(o => [o.valor, o.texto]).slice(0, 2), [[1, 'library'], [2, 'Actually']]);
  assert.match(limpio(palabras.lectura(val('palabras-que-enganan', { k: 'a' }).valores)), /^actualmente: no encaja/);
  // Main idea: la que cubre las tres oraciones, el detalle, la primera oración y la demasiado general.
  const main = def.laboratorio.find(m => m.id === 'main-idea'), lee = k => limpio(main.lectura(val('main-idea', { k, f: 'o2' }).valores));
  assert.deepEqual(['main', 'detalle', 'primera', 'general'].map(k => val('main-idea', { k, f: 'o1' }).valores.p), ['A', 'B', 'C', 'D']);
  assert.match(lee('main'), /A cubre 3 de 3/); assert.match(lee('detalle'), /B cubre 1 de 3/); assert.match(lee('primera'), /C cubre 1 de 3/); assert.match(lee('general'), /D cubre 0 de 3/);
  assert.ok(main.invitaciones[0].logrado({ p: 'C' }) && /primera oración/.test(plano(main.invitaciones[0].texto)), 'C es la que solo cubre la primera oración');
  for (const f of ['o1', 'o2', 'o3']) assert.deepEqual(val('main-idea', { k: 'detalle', f }).valores, { p: 'B' }, 'la oración que se miraba no pasa');
  // Con el id de la idea el caso no cambia de mesa; con `juego-<idea>`, sí, y lo dice `mesaAntes`.
  assert.equal(val('main-idea', { k: 'main', f: 'o1' }, 'main-idea').mesaAntes, undefined);
  assert.equal(val('main-idea', { k: 'main', f: 'o1' }).mesaAntes, 'juego-main-idea');
  // Las mudanzas de las mesas retiradas corren antes y dejan casos que ya son de hoy: estas reglas no los vuelven a tocar.
  for (const k of ['a', 'b', 'c', 'f']) for (const s of [{ k: 'stated', f: 'o1' }, { k: 'false', f: 'o3' }, { k: 'notstated', f: 'o2' }]) {
    const est = { coleccion: [caso(LEI, 'palabras', { k }), caso(LEI, 'stated', s), caso(LEI, 'juego-palabras-que-enganan', { k }), caso(LEI, 'juego-main-idea', { k: 'general', f: 'o3' })],
      teoria: { [LEI]: { lab: { mesa: 'stated', logradas: { stated: [0, 2], palabras: [1] } } } } };
    assert.equal(A.migrar(est), true);
    assert.deepEqual(est.coleccion.map(c => c.mesa), ['palabras-que-enganan', 'stated-or-not', 'palabras-que-enganan', 'main-idea']);
    assert.deepEqual(est.coleccion[0], caso(LEI, 'palabras-que-enganan', { k: k === 'a' ? 2 : 1, s: 'par' }), 'la mesa retirada: como la dejó su mudanza, sin valoresAntes');
    assert.deepEqual(est.coleccion[1], caso(LEI, 'stated-or-not', s));
    assert.deepEqual(est.coleccion[2].valores, est.coleccion[0].valores, 'el juego de antes y la mesa retirada, que mostraban lo mismo, quedan igual');
    assert.deepEqual(est.coleccion[3].valores, { p: 'D' });
    assert.equal(est.teoria[LEI].lab.mesa, 'stated-or-not'); assert.deepEqual(est.teoria[LEI].lab.logradas['stated-or-not'], [0, 2]);
    assert.equal(est.mesaPalabrasLEI, 1); assert.equal(est.mesaStatedLEI, 1);
    for (const c of est.coleccion) { assert.ok(A.casoConMesa(c, lab)); enControles(def.laboratorio.find(m => m.id === c.mesa).controles, c.valores, c.mesa); }
    const una = JSON.stringify(est); assert.equal(A.migrar(est), false); assert.equal(JSON.stringify(est), una);
  }
  // Un caso de hoy de las mesas propias (toda su grilla) no pasa por ninguna regla, tampoco con una versión vieja.
  for (const m of def.laboratorio) for (const v of T.grilla(m.controles)) for (const version of [def.version, VERSION_ANTES[LEI], undefined]) {
    const est = { coleccion: [caso(LEI, m.id, v, version)] }; A.migrar(est); assert.deepEqual(est.coleccion[0], caso(LEI, m.id, v, version));
  }
});

test('Sucesiones y series: la misma sucesión por sus tres primeros términos; la recurrencia abre como empieza', () => {
  const def = unidad(SS), val = (id, v) => migrado(SS, `juego-${id}`, v).coleccion[0].valores;
  const prog = def.ideas.find(i => i.id === 'progresiones').juega, lee = v => limpio(prog.lectura(val('progresiones', v)));
  for (const a1 of rango(1, 3)) for (const k of rango(2, 3)) {
    // Suma k: a₁, a₁ + k, a₁ + 2k. Los dos pasos que hoy se leen son la diferencia de antes.
    assert.deepEqual(val('progresiones', { tipo: 'suma', a1, k }), { a1, a2: a1 + k, a3: a1 + 2 * k });
    assert.match(lee({ tipo: 'suma', a1, k }), new RegExp(`a2 − a1 = ${k};\\s+a3 − a2 = ${k}$`));
    // Multiplica por k: a₁, a₁ · k, a₁ · k², salvo las dos que pasan de 16.
    const w = val('progresiones', { tipo: 'multiplica', a1, k });
    assert.deepEqual([w.a1, w.a2], [a1, a1 * k]); assert.equal(w.a3, Math.min(16, a1 * k * k));
  }
  // Solo dos terceros términos no caben (18 y 27): quedan en 16, el tope del juego.
  assert.deepEqual(combinar(VIEJOS[SS].progresiones).filter(v => v.tipo === 'multiplica' && v.a1 * v.k * v.k > 16).map(v => [v.a1, v.k, val('progresiones', v).a3]), [[2, 3, 16], [3, 3, 16]]);
  assert.deepEqual(val('progresiones', { tipo: 'multiplica', a1: 1, k: 3 }), { a1: 1, a2: 3, a3: 9 });
  assert.deepEqual(val('progresiones', { tipo: 'multiplica', a1: 3, k: 2 }), { a1: 3, a2: 6, a3: 12 });
  // Recurrencia: los dos términos que se sumaban no tienen par en el tanque con su bomba.
  const rec = def.ideas.find(i => i.id === 'recurrencia').juega;
  for (const v of combinar(VIEJOS[SS].recurrencia)) assert.deepEqual(val('recurrencia', v), T.inicio(rec));
  assert.deepEqual(T.inicio(rec), { a1: 1000, b: 400 });
  // El a₁ = 0 de antes también es un valor de hoy: el caso viejo se reconoce porque no trae la bomba.
  assert.deepEqual(val('recurrencia', { a1: 0, a2: 0 }), { a1: 1000, b: 400 });
  assert.deepEqual(val('recurrencia', { a1: 0, b: 200 }), { a1: 0, b: 200 });
});

test('Sucesiones y series: el juego de Gauss salió con su idea y no tiene a dónde ir: queda como «caso sin mesa»', () => {
  const def = unidad(SS), lab = A.labDeUnidad(def), parcial = def.ideas.find(i => i.id === 'suma-parcial').juega;
  assert.equal(def.ideas.some(i => i.id === 'gauss'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(A.JUEGOS_CAMBIADOS[SS], 'gauss'), false);
  // La idea nueva de la suma parcial tiene el mismo control (n), pero suma otra cosa: 5 + 7 + 9 + …, no 1 + 2 + … + n
  // (que daba n(n + 1)/2). Ningún n de antes mostraría allá su suma: por eso no se muda.
  for (const n of GAUSS.n) assert.doesNotMatch(limpio(parcial.lectura({ n })), new RegExp(`= ${n * (n + 1) / 2};`), `n = ${n}`);
  assert.match(limpio(parcial.lectura({ n: 3 })), /S3 = 21;\s+a3 = 9/);
  for (const v of combinar(GAUSS)) for (const mesa of ids('gauss')) {
    const est = { coleccion: [caso(SS, mesa, v)] }; A.migrar(est);
    assert.deepEqual(est.coleccion[0], caso(SS, mesa, v), 'ni se toca ni se borra');
    assert.equal(A.casoConMesa(est.coleccion[0], lab), false, 'la app no ofrece abrirlo');
    assert.deepEqual(A.juegosGuardados(est, def, mesasHoy(def)).vuelven, []);
  }
});

test('las mesas propias que conservan su id conservan sus controles: ninguna redujo su rango ni quitó opciones', () => {
  // Comparadas mesa por mesa con main v340 el 23 dic: los ids, las opciones y los rangos de entonces.
  const ANTES = {
    [TFC]: { 'cuanto-dice': 'metodo{compara|no} verbo{juntos|quiza|causa} alcance{diez|todos}' },
    [LEI]: { cuantificadores: 't{all|some|notall|no} a{all|some|notall|no}' },
    [SS]: { 'sumas-3d': 'caso{cubos|capas|mitades|reparto|adorno} n[2..5/1] s[0..1/0.02]', banda: 's{3 − 2/n|2 + (−1)ⁿ/n|1/n} e[0.05..1/0.05]',
      razon: 'a1[1..3/1] r[-1.2..1.2/0.1]', aritmetica: 'a1[0..5/1] d[-2..2/1]' },
    [TFI]: { 'lamina-3d': 'g[0..180/15] caso{rieles|puente|tobogan|termo|escalera} mov{eje-y|media|recta} a[-4..4/2]', espejo: 'fn{x³ / 4|x²|2ˣ||x| − 1|x/2 + 1} dom{ℝ|x ≥ 0} a[-2..2/0.5]',
      'recta-horizontal': 'fn{2x + 1|x²|x³||x| − 1|x³ − 3x} dom{ℝ|x ≥ 0} c[-3..5/0.5]', 'dos-tanques': 'v0[200..600/100] r[20..80/10] v0b[200..600/100] rb[20..80/10]' },
  };
  const forma = m => m.controles.map(c => c.id + (c.opciones ? `{${c.opciones.map(o => o.valor).join('|')}}` : `[${c.min}..${c.max}/${c.paso}]`)).join(' ');
  for (const [u, mesas] of Object.entries(ANTES)) for (const [id, antes] of Object.entries(mesas)) {
    const m = unidad(u).laboratorio.find(x => x.id === id); assert.ok(m, `${u}/${id}`);
    assert.equal(forma(m), antes, `${u}/${id}`);
    // Un caso de la mesa, con versión vieja o sin ella, no pasa por ninguna regla.
    for (const v of T.grilla(m.controles).filter((_, k) => k % 11 === 0)) { const est = { coleccion: [caso(u, id, v)] }; A.migrar(est); assert.deepEqual(est.coleccion[0], caso(u, id, v)); }
  }
});
