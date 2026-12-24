// Etapa 18 (23 dic 2026): las ocho unidades rehechas cuyo «Juega» conserva el id y cambió de controles. Mismo esquema que
// juegos-cambiados.test.js: todo caso guardado con los controles de antes se abre bien en el juego de hoy.
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./avance.js');
const T = require('./teoria.js');

const rango = (a, b, p = 1) => Array.from({ length: Math.round((b - a) / p) + 1 }, (_, k) => Math.round((a + k * p) * 1e6) / 1e6);
// Todos los valores que daban los controles de antes (main v340, antes de la etapa 18), de cada idea con regla.
const VIEJOS = {
  'algebra.numeros-reales': { orden: { a: rango(-3, 1), b: rango(2, 3), c: rango(-3, 3) }, acotados: { b: rango(1, 4), cb: ['no', 'si'] } },
  'aritmetica.conjuntos': { pertenencia: { c: ['x es par', 'x < 5', 'x es primo'] },
    operaciones: { o: ['A ∪ B', 'A ∩ B', 'A − B', 'B − A', 'A′', 'A Δ B'], z: ['a', 'ab', 'b', 'u'] },
    conteo: { a: rango(6, 20), b: rango(6, 20), x: rango(0, 6) }, potencia: { k: rango(0, 3) }, cartesiano: { a: rango(1, 4), b: rango(1, 4) } },
  'razonamiento-matematico.trazos-y-perimetros': { 'un-solo-trazo': { fig: ['cuadrado', 'diagonal', 'sobre', 'separados'] },
    'recorrido-minimo': { rep: ['nada', 'tc', 'tcu', 'lcr'] }, 'deslizar-lados': { n: rango(1, 6) }, 'arcos-que-suman': { n: rango(1, 6) } },
  'trigonometria.triangulos-oblicuangulos': { 'ley-de-senos': { A: rango(20, 100, 10), B: rango(20, 60, 10), R: rango(1, 2, 0.5) },
    'caso-ambiguo': { a: rango(1.5, 7, 0.5) }, 'proyecciones-tangentes': { A: rango(30, 60, 10), B: rango(30, 60, 10) } },
  'fisica.ondas-mecanicas': { 'la-cresta-avanza': { t: rango(0, 1, 0.125) }, 'funcion-de-onda': { f: rango(0.5, 4, 0.5), t: rango(0, 2, 0.05) },
    'rapidez-cuerda': { T: rango(10, 90, 10), mu: [0.01, 0.04], t: rango(0, 1, 0.05) }, 'ondas-estacionarias': { n: rango(1, 4), t: rango(0, 20, 0.25) } },
  'razonamiento-verbal.texto-y-contexto': { deicticos: { k: ['a', 'b', 'c'], w: ['n', 'm', 'q'] },
    'emisor-destinatario': { k: ['directora', 'amiga', 'grupo'], p: ['s', 'p', 'x', 'f'] }, 'misma-frase': { k: ['clase', 'llamada', 'viaje'] } },
  'razonamiento-verbal.textos-argumentativos-y-dialecticos': { 'cuestion-y-posturas': { k: ['cuestion', 'a', 'b', 'comun'] }, 'tesis-antitesis-sintesis': { k: ['integra', 'repite', 'junta'] } },
  'trigonometria.areas-y-lineas-notables': { 'area-y-radios': { tri: ['t1', 't2', 't3'], rad: ['r', 'R', 'ra'] }, cevianas: { m: rango(1, 7) } },
};
// Juegos que cambiaron sin dejar fuera ningún valor de antes, con el mismo significado: no llevan regla.
const SIN_REGLA = {
  'algebra.numeros-reales': { intervalos: { m: rango(-3, 4), op: ['∩', '∪'] } },   // se sumó A − B
  'trigonometria.triangulos-oblicuangulos': { 'ley-de-cosenos': { A: rango(30, 130, 10) } },   // A llega hoy a 150°
};
// Mesas propias del laboratorio que conservan su id y redujeron sus controles (las únicas dos de las ocho unidades,
// comparadas mesa por mesa con main v340 el 23 dic). Todos los valores que daban antes.
const PUNTAS_ANTES = ['a', 'b', 'c', 'd', 'e'];
const MESAS = {
  'razonamiento-matematico.trazos-y-perimetros': { 'lineas-sueltas': { a1: PUNTAS_ANTES, b1: PUNTAS_ANTES, a2: PUNTAS_ANTES, b2: PUNTAS_ANTES } },
  'trigonometria.triangulos-oblicuangulos': { 'cosenos-libre': { A: rango(10, 150, 5), b: rango(2, 8, 0.5), c: rango(2, 8, 0.5) } },
};
const OTRAS = ['razonamiento-matematico.ruedas-poleas-engranajes', 'razonamiento-matematico.rutas-y-visualizacion-espacial',   // etapa 20 (juegos-cambiados en sus pruebas de unidad)
  'aritmetica.estadistica', 'algebra.exponenciales-y-logaritmos', 'aritmetica.analisis-combinatorio', 'geometria.geometria-analitica', 'quimica.ambiente-y-quimica-aplicada', 'quimica.recursos-naturales', 'razonamiento-matematico.traslados-y-puntos-cardinales'];   // juegos-cambiados.test.js
const E19 = ['fisica.optica-geometrica', 'geometria.prisma-y-piramide', 'fisica.induccion-electromagnetica', 'geometria.solidos-de-revolucion'];   // juegos-cambiados-e19.test.js
const E19B = ['razonamiento-verbal.textos-filosoficos-y-cientificos', 'razonamiento-verbal.lectura-en-ingles', 'algebra.sucesiones-y-series'];   // juegos-cambiados-e19b.test.js
const combinar = o => Object.entries(o).reduce((l, [k, vs]) => l.flatMap(x => vs.map(v => Object.assign({}, x, { [k]: v }))), [{}]);
const unidad = u => require(`../contenido/teoria/${u.replace('.', '/')}.js`);
const plano = x => (typeof x === 'string' ? x : Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? plano(x.t !== undefined ? x.t : Object.values(x)) : x === undefined || x === null ? '' : String(x));
const enControles = (ctr, v, donde) => {
  for (const k of ctr) {
    const w = v[k.id];
    if (k.opciones) assert.ok(k.opciones.some(o => o.valor === w), `${donde}.${k.id} = ${w}`);
    else assert.ok(w >= k.min && w <= k.max && Math.abs((w - k.min) / k.paso - Math.round((w - k.min) / k.paso)) < 1e-6, `${donde}.${k.id} = ${w}`);
  }
};
const migrado = (u, mesa, valores) => { const est = { coleccion: [{ id: 'x', unidad: u, mesa, nombre: 'mío', valores: Object.assign({}, valores) }] }; A.migrar(est); return est; };

test('las reglas son las de la etapa 18 más las de antes, una por idea de VIEJOS', () => {
  assert.deepEqual(Object.keys(A.JUEGOS_CAMBIADOS).sort(), OTRAS.concat(Object.keys(VIEJOS), E19, E19B, ['razonamiento-matematico.transformaciones-de-figuras', 'trigonometria.conicas', 'aritmetica.probabilidades']).sort());
  for (const [u, ideas] of Object.entries(VIEJOS)) {
    assert.deepEqual(Object.keys(A.JUEGOS_CAMBIADOS[u]).sort(), Object.keys(ideas).concat(Object.keys(MESAS[u] || {})).sort(), u);
    for (const id of Object.keys(ideas)) assert.ok(unidad(u).ideas.find(i => i.id === id).juega, `${u}/${id}: la idea sigue con su juego`);
  }
});

test('todo caso viejo queda dentro de los controles del juego nuevo, se dibuja, y sus valores de antes no se borran', () => {
  let n = 0, cambiados = 0;
  for (const [u, ideas] of Object.entries(VIEJOS)) {
    const def = unidad(u);
    for (const [id, ctl] of Object.entries(ideas)) {
      // Si el id de la idea es el de una mesa propia, el juego solo pudo guardarse como `juego-<idea>`.
      const propia = def.laboratorio.find(m => m.id === id), idea = def.ideas.find(i => i.id === id);
      assert.ok(!def.laboratorio.some(m => m.id === `juego-${id}`), `${u}/${id}`);
      for (const v of combinar(ctl)) for (const mesa of propia ? [`juego-${id}`] : [id, `juego-${id}`]) {
        const est = migrado(u, mesa, v), c = est.coleccion[0];
        const libre = c.mesaAntes && def.laboratorio.find(m => m.id === c.mesa), destino = libre || idea.juega;
        if (c.mesaAntes) { assert.ok(libre, `${u}/${id} → ${c.mesa}`); assert.equal(c.mesaAntes, mesa); } else { assert.equal(c.mesa, mesa); assert.ok(A.esCasoDeJuego(c, idea), `${u}/${id} ${JSON.stringify(v)}`); }
        assert.ok(!propia || libre === propia, `${u}/${id}: el juego de antes es hoy la mesa del mismo id`);
        enControles(destino.controles, c.valores, `${u}/${id}`);
        // Nada sobra: el caso trae solo los controles de hoy (salvo el que no se tocó, que conserva lo suyo).
        if (c.valoresAntes) assert.deepEqual(Object.keys(c.valores).sort(), destino.controles.map(k => k.id).sort(), `${u}/${id}`);
        destino.dibujo(c.valores); destino.lectura(c.valores);
        if (c.valoresAntes) { assert.deepEqual(c.valoresAntes, v); cambiados++; } else assert.deepEqual(c.valores, v);
        assert.equal(c.nombre, 'mío');
        const una = JSON.stringify(est.coleccion);
        assert.equal(A.migrar(est), false, `${u}/${id}: la segunda vez no hay cambio`);
        assert.equal(JSON.stringify(est.coleccion), una, 'la segunda vez no cambia nada');
        n++;
      }
    }
  }
  assert.ok(n > 5000 && cambiados > 3000, `${n} casos, ${cambiados} cambiados`);
});

test('un caso guardado con el juego nuevo no se toca: ninguno de toda su grilla', () => {
  let n = 0;
  for (const [u, ideas] of Object.entries(VIEJOS)) for (const id of Object.keys(ideas)) {
    const i = unidad(u).ideas.find(x => x.id === id);
    for (const valores of [T.inicio(i.juega)].concat(T.grilla(i.juega.controles))) for (const mesa of [id, `juego-${id}`]) {
      const est = { coleccion: [{ id: 'x', unidad: u, mesa, valores: Object.assign({}, valores) }] };
      A.migrar(est);
      assert.deepEqual(est.coleccion[0], { id: 'x', unidad: u, mesa, valores }, `${u}/${id}`);
      n++;
    }
  }
  assert.ok(n > 5000, `${n}`);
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
});

test('un caso de la mesa propia que lleva el id de la idea no es del juego: no se toca', () => {
  const U = 'razonamiento-verbal.texto-y-contexto', def = unidad(U);
  for (const id of ['deicticos', 'emisor-destinatario']) {
    const m = def.laboratorio.find(x => x.id === id);
    for (const v of combinar(VIEJOS[U][id])) {
      const est = { coleccion: [{ id: 'x', unidad: U, mesa: id, valores: Object.assign({}, v) }] };
      A.migrar(est); assert.deepEqual(est.coleccion[0], { id: 'x', unidad: U, mesa: id, valores: v });
      enControles(m.controles, v, id);   // la mesa conserva los controles del juego de antes
    }
  }
  // Y un caso del juego nuevo de deícticos, si llegara como `juego-deicticos`, tampoco.
  const nuevo = T.inicio(def.ideas.find(i => i.id === 'deicticos').juega), est = { coleccion: [{ id: 'x', unidad: U, mesa: 'juego-deicticos', valores: Object.assign({}, nuevo) }] };
  A.migrar(est); assert.deepEqual(est.coleccion[0], { id: 'x', unidad: U, mesa: 'juego-deicticos', valores: nuevo });
});

test('el juego que salió con su idea no lleva regla: su caso queda guardado como «caso sin mesa»', () => {
  const U = 'algebra.numeros-reales', def = unidad(U), lab = A.labDeUnidad(def);
  assert.equal(def.ideas.some(i => i.id === 'tabla-operacion'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(A.JUEGOS_CAMBIADOS[U], 'tabla-operacion'), false);
  for (const mesa of ['tabla-operacion', 'juego-tabla-operacion']) {
    const v = { regla: 'a − 2b', a: 3, b: 1 }, est = { coleccion: [{ id: 'x', unidad: U, mesa, nombre: 'mío', valores: Object.assign({}, v) }] };
    A.migrar(est);
    assert.deepEqual(est.coleccion[0], { id: 'x', unidad: U, mesa, nombre: 'mío', valores: v }, 'ni se toca ni se borra');
    assert.equal(A.casoConMesa(est.coleccion[0], lab), false, 'la app no ofrece abrirlo');
    assert.deepEqual(A.juegosGuardados(est, def, def.laboratorio).vuelven.includes('tabla-operacion'), false);
  }
});

test('en Conjuntos, el caso mudado de «pares-orden» pasa por la regla de cartesiano sin cambiar', () => {
  const U = 'aritmetica.conjuntos';
  const est = { coleccion: [{ id: 'a', unidad: U, mesa: 'pares-orden', valores: { a: 3, b: 2, orden: 'BA' } }, { id: 'b', unidad: U, mesa: 'juego-cartesiano', valores: { a: 4, b: 1 } }] };
  A.migrar(est);
  assert.deepEqual(est.coleccion[0], { id: 'a', unidad: U, mesa: 'juego-cartesiano', valores: { p: 3, b: 2 } });
  assert.deepEqual(est.coleccion[1], { id: 'b', unidad: U, mesa: 'juego-cartesiano', valores: { p: 4, b: 1 }, valoresAntes: { a: 4, b: 1 } });
});

test('cada regla conserva lo que dice: se lee lo mismo que antes, o lo más cercano', () => {
  const lee = (u, id, valores, mesa = `juego-${id}`) => {
    const c = migrado(u, mesa, valores).coleccion[0], def = unidad(u);
    const d = (c.mesaAntes && def.laboratorio.find(m => m.id === c.mesa)) || def.ideas.find(i => i.id === id).juega;
    return `${c.mesa} ${JSON.stringify(c.valores)}: ${plano(d.lectura(c.valores))}`;
  };
  const NR = 'algebra.numeros-reales', CJ = 'aritmetica.conjuntos', TP = 'razonamiento-matematico.trazos-y-perimetros', OB = 'trigonometria.triangulos-oblicuangulos';
  const OM = 'fisica.ondas-mecanicas', TC = 'razonamiento-verbal.texto-y-contexto', AD = 'razonamiento-verbal.textos-argumentativos-y-dialecticos', AL = 'trigonometria.areas-y-lineas-notables';
  // Números reales: (−1)(−3) = 3 y 2(−3) = −6, el orden invertido; con c = 0 las cotas siguen desde b.
  assert.match(lee(NR, 'orden', { a: -1, b: 2, c: -3 }), /"k":-2,"m":0.*2 > −4/);
  assert.match(lee(NR, 'orden', { a: -3, b: 3, c: 2 }), /−6 < 6/);
  assert.match(lee(NR, 'acotados', { b: 4, cb: 'no' }), /\[4; \+∞⟩.*la menor es 4/);
  // Conjuntos.
  assert.match(lee(CJ, 'operaciones', { o: 'B − A', z: 'u' }), /^juego-operaciones \{"o":"B − A"\}/);
  assert.match(lee(CJ, 'operaciones', { o: 'A Δ B', z: 'a' }), /\{"o":"A ∩ B"\}/);
  assert.match(lee(CJ, 'conteo', { a: 12, b: 9, x: 6 }), /"a":12,"b":9,"x":4/);
  assert.match(lee(CJ, 'conteo', { a: 6, b: 20, x: 4 }), /"a":6,"b":20,"x":4.*2 \+ 4 \+ 16/);
  assert.match(lee(CJ, 'potencia', { k: 3 }), /∅ ⊂ .*3 frutas hay 8 loncheras/);
  assert.match(lee(CJ, 'potencia', { k: 0 }), /"k":1,"i":1/);
  assert.match(lee(CJ, 'cartesiano', { a: 4, b: 3 }), /4 · 3 = 12 pedidos/);
  assert.match(lee(CJ, 'pertenencia', { c: 'x es primo' }), /\{"c":"par","x":7\}/);
  // Trazos: los mismos impares, el mismo tramo repetido, las mismas gradas y arcos.
  const impares = v => { const c = migrado(TP, 'juego-un-solo-trazo', v).coleccion[0], t = plano(unidad(TP).ideas.find(i => i.id === 'un-solo-trazo').juega.lectura(c.valores)); return `${c.valores.dis}: ${t}`; };
  assert.match(impares({ fig: 'cuadrado' }), /^marco: Desde A pinta 6 de 6/);
  assert.match(impares({ fig: 'diagonal' }), /^diagonal: Desde A pinta 7 de 7 varillas y termina en C/);
  assert.match(impares({ fig: 'sobre' }), /^cruz: /);
  assert.match(lee(TP, 'recorrido-minimo', { rep: 'tc' }), /"rep":"medio".*2 cm: quedan 4 impares/);
  assert.match(lee(TP, 'recorrido-minimo', { rep: 'lcr' }), /"rep":"horizontal".*6 cm: quedan 2 impares.*36 cm/);
  assert.match(lee(TP, 'recorrido-minimo', { rep: 'tcu' }), /"rep":"vertical".*4 cm: quedan 2 impares.*34 cm/);
  assert.match(lee(TP, 'deslizar-lados', { n: 5 }), /"n":5,"ver":"no".*5 gradas.*32 m/);
  assert.match(lee(TP, 'arcos-que-suman', { n: 5 }), /"n":6.*6π cm/);
  // Oblicuángulos.
  assert.match(lee(OB, 'ley-de-senos', { A: 100, B: 60, R: 2 }), /^juego-ley-de-senos \{"A":100,"B":60\}/);
  assert.match(lee(OB, 'caso-ambiguo', { a: 1.5 }), /\{"a":2\}/);
  assert.equal(lee(OB, 'caso-ambiguo', { a: 1.5 }).split(': ')[1].split(' · ')[2], lee(OB, 'caso-ambiguo', { a: 2.5 }).split(': ')[1].split(' · ')[2], 'sigue sin alcanzar la base');
  assert.match(lee(OB, 'proyecciones-tangentes', { A: 60, B: 30 }), /\{"A":50,"B":35\}.*suma = 6/);
  // Ondas: la misma cresta, la misma rapidez, el mismo modo.
  assert.match(lee(OM, 'la-cresta-avanza', { t: 0.5 }), /\{"t":0.5\}.*1,5/);
  assert.match(lee(OM, 'funcion-de-onda', { f: 2, t: 0.1 }), /\{"k":2,"w":4,"s":"−","t":0.1\}.*= 2\u00a0m\/s/);
  assert.match(lee(OM, 'funcion-de-onda', { f: 3.5, t: 1.9 }), /\{"k":4,"w":8,"s":"−","t":0\}.*= 2\u00a0m\/s/);
  assert.match(lee(OM, 'rapidez-cuerda', { T: 40, mu: 0.01, t: 0.3 }), /\{"F":40,"g":"suave"\}/);
  assert.match(lee(OM, 'rapidez-cuerda', { T: 80, mu: 0.04, t: 0 }), /\{"F":20,"g":"suave"\}/);   // √(80/0,04) = √(20/0,01)
  assert.match(lee(OM, 'ondas-estacionarias', { n: 3, t: 7.25 }), /\{"f":300\}: n = 3/);
  // Texto y contexto: el juego de antes es la mesa de hoy; la otra frase hace lo mismo.
  assert.match(lee(TC, 'deicticos', { k: 'b', w: 'q' }), /^deicticos \{"k":"b","w":"q"\}/);
  assert.match(lee(TC, 'emisor-destinatario', { k: 'amiga', p: 'f' }), /^emisor-destinatario \{"k":"amiga","p":"f"\}: Firma con apodo/);
  const hace = k => unidad(TC).ideas.find(i => i.id === 'misma-frase').juega.lectura(migrado(TC, 'juego-misma-frase', { k }).coleccion[0].valores);
  assert.match(plano(hace('clase')), /pide/i); assert.match(plano(hace('llamada')), /informa/i); assert.match(plano(hace('viaje')), /avisa/i);
  // Argumentativos.
  assert.match(lee(AD, 'cuestion-y-posturas', { k: 'cuestion' }), /\{"k":"c"\}.*esa es la cuestión/);
  assert.match(lee(AD, 'cuestion-y-posturas', { k: 'comun' }), /\{"k":"comun"\}.*coinciden/);
  assert.match(lee(AD, 'tesis-antitesis-sintesis', { k: 'junta' }), /\{"k":"pega"\}.*Pega los dos lados/);
  assert.match(lee(AD, 'tesis-antitesis-sintesis', { k: 'integra' }), /\{"k":"integra"\}.*es una síntesis/);
  // Áreas: el pie D en la misma proporción de la base.
  assert.match(lee(AL, 'cevianas', { m: 4 }), /\{"d":3.5\}/);
  assert.match(lee(AL, 'cevianas', { m: 7 }), /\{"d":6\}/);
  assert.match(lee(AL, 'area-y-radios', { tri: 't2', rad: 'R' }), /\{"a":7,"b":8,"c":9\}/);
});

test('las dos mesas propias que redujeron sus controles: todo caso viejo queda dentro, se dibuja y conserva lo de antes', () => {
  let n = 0, cambiados = 0;
  for (const [u, mesas] of Object.entries(MESAS)) {
    const def = unidad(u);
    for (const [id, ctl] of Object.entries(mesas)) {
      // Solo para estos dos ids la regla es de una mesa propia; no es el id de ninguna idea ni hay un juego con ese nombre.
      const m = def.laboratorio.find(x => x.id === id);
      assert.ok(m, `${u}/${id}`); assert.ok(!def.ideas.some(i => i.id === id || `juego-${i.id}` === id));
      assert.deepEqual(Object.keys(ctl), m.controles.map(k => k.id));
      for (const v of combinar(ctl)) {
        const est = migrado(u, id, v), c = est.coleccion[0];
        assert.equal(c.mesa, id); assert.equal(c.mesaAntes, undefined);
        enControles(m.controles, c.valores, `${u}/${id}`);
        assert.deepEqual(Object.keys(c.valores).sort(), m.controles.map(k => k.id).sort());
        m.dibujo(c.valores); m.lectura(c.valores);
        if (c.valoresAntes) { assert.deepEqual(c.valoresAntes, v); cambiados++; } else assert.deepEqual(c.valores, v);
        assert.equal(c.nombre, 'mío');
        const una = JSON.stringify(est.coleccion);
        assert.equal(A.migrar(est), false, 'la segunda vez no hay cambio'); assert.equal(JSON.stringify(est.coleccion), una);
        n++;
      }
      // Un caso de la mesa de hoy (toda su grilla) no se toca.
      for (const valores of [T.inicio(m)].concat(T.grilla(m.controles))) {
        const est = { coleccion: [{ id: 'x', unidad: u, mesa: id, valores: Object.assign({}, valores) }] }; A.migrar(est);
        assert.deepEqual(est.coleccion[0], { id: 'x', unidad: u, mesa: id, valores }, `${u}/${id}`);
      }
    }
  }
  assert.equal(n, 625 + 29 * 13 * 13); assert.equal(cambiados, (625 - 256) + 29 * (169 - 81));
});

test('en esas mesas se conserva lo que se puede: la forma del triángulo, y la línea que llegaba a C', () => {
  const OB = 'trigonometria.triangulos-oblicuangulos', TP = 'razonamiento-matematico.trazos-y-perimetros';
  const de = (u, id, v) => migrado(u, id, v).coleccion[0].valores;
  assert.deepEqual(de(OB, 'cosenos-libre', { A: 100, b: 2, c: 3 }), { A: 100, b: 4, c: 6 }, 'el doble: misma forma');
  assert.deepEqual(de(OB, 'cosenos-libre', { A: 35, b: 4, c: 2.5 }), { A: 35, b: 8, c: 5 });
  assert.deepEqual(de(OB, 'cosenos-libre', { A: 60, b: 3, c: 7 }), { A: 60, b: 4, c: 7 }, 'el doble no cabe: el lado corto queda en 4');
  assert.deepEqual(de(OB, 'cosenos-libre', { A: 60, b: 4.5, c: 3.5 }), { A: 60, b: 4.5, c: 4 });
  assert.deepEqual(de(TP, 'lineas-sueltas', { a1: 'c', b1: 'e', a2: 'a', b2: 'c' }), { a1: 'b', b1: 'e', a2: 'a', b2: 'b' }, 'C pasa a B, su vecino más cercano');
  assert.deepEqual(de(TP, 'lineas-sueltas', { a1: 'b', b1: 'c', a2: 'c', b2: 'c' }), { a1: 'b', b1: 'd', a2: 'b', b2: 'b' }, 'B–C pasa a B–D; la línea que no existía sigue sin existir');
  // Ninguna línea aparece ni desaparece.
  const lineas = v => [[v.a1, v.b1], [v.a2, v.b2]].filter(([a, b]) => a !== b).length;
  for (const v of combinar(MESAS[TP]['lineas-sueltas'])) assert.equal(lineas(de(TP, 'lineas-sueltas', v)), lineas(v), JSON.stringify(v));
});
