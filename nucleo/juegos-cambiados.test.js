// Un caso guardado con los controles viejos de un juego que se rehízo se abre en el juego nuevo (23 dic 2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./avance.js');
const T = require('./teoria.js');

// Todos los valores que daban los controles de antes de la tanda B1 y B2 (main v336).
const rango = (a, b, p = 1) => Array.from({ length: Math.round((b - a) / p) + 1 }, (_, k) => a + k * p);
const VIEJOS = {
  'aritmetica.estadistica': { graficos: { c: rango(2, 12, 2) }, centrales: { u: rango(1, 30) }, dispersion: { a: rango(2, 8, 2) } },
  'algebra.exponenciales-y-logaritmos': { logaritmica: { b: ['2', '3', '1/2'] }, inecuaciones: { b: [2, 3], c: rango(-1, 2) } },
  'aritmetica.analisis-combinatorio': { variaciones: { n: rango(2, 7), r: rango(1, 6) }, circular: { n: rango(3, 5) },
    repeticion: { p: ['SOL', 'ANA', 'OSO', 'PAPA', 'CASA', 'LOLA'] }, combinaciones: { n: rango(3, 5), r: rango(1, 3) } },
  'geometria.geometria-analitica': { 'distancia-y-division': { raz: ['1:1', '1:2', '2:1', '1:3', '3:1'] }, 'pendiente-y-recta': { bx: rango(-2, 5), by: rango(-4, 4) },
    'distancia-punto-recta': { x: rango(-5, 5), y: rango(-4, 4) }, parabola: { p: rango(0.5, 2, 0.5), t: rango(-4, 4) }, elipse: { t: rango(0, 330, 30) } },
  // Tanda B3 (main v336)
  'quimica.ambiente-y-quimica-aplicada': { 'filtrar-no-desinfecta': { e: rango(1, 3) }, 'polimeros-adicion': { n: rango(2, 4) } },
  // Etapa 20 (v0.2.0 de la unidad): la semejanza conserva su control k (1, 2 y 3 siguen en el de hoy) y no lleva regla.
  // Etapa 20 (v1.0.0 de la unidad): los juegos de «O, y, no» y «Saber algo achica el total» cambiaron sus controles.
  'aritmetica.probabilidades': { union: { b: ['la suma es 7', 'el 2.º es 6', 'la suma es 3'] }, condicional: { b: ['salió primo', 'salió impar', 'salió 2 o más'] } },
  'razonamiento-matematico.transformaciones-de-figuras': { 'mover-sin-deformar': { m: ['traslada', 'gira90', 'gira180', 'refleja'] },
    rodamiento: { n: rango(0.5, 2, 0.5) }, 'area-barrida': { a: rango(45, 360, 45) } },
  // Etapa 20 (v0.2.0 de la unidad): la tangente pasó del control k (recta y = x + k) al control n (regla junto a un aro).
  'trigonometria.conicas': { 'recta-tangente': { k: rango(-2.8, 2, 0.4) } },
  'razonamiento-matematico.traslados-y-puntos-cardinales': { 'torre-que-se-muda': { n: rango(1, 5) } },
  'quimica.recursos-naturales': { octanaje: { o: [80, 85, 90, 95, 100] } },
};
const combinar = o => Object.entries(o).reduce((l, [k, vs]) => l.flatMap(x => vs.map(v => Object.assign({}, x, { [k]: v }))), [{}]);

test('todo caso viejo queda dentro de los controles del juego nuevo, se dibuja, y sus valores de antes no se borran', () => {
  let n = 0;
  for (const [u, ideas] of Object.entries(VIEJOS)) {
    const def = require(`../contenido/teoria/${u.replace('.', '/')}.js`);
    for (const r of def.requiere || []) require('..' + r);   // las piezas que cuentan en la lectura
    assert.deepEqual(Object.keys(A.JUEGOS_CAMBIADOS[u]).sort(), Object.keys(ideas).sort());
    for (const [id, ctl] of Object.entries(ideas)) {
      assert.ok(!def.laboratorio.some(m => m.id === id || m.id === `juego-${id}`), `${u}/${id}: ese id es de una mesa propia`);
      const idea = def.ideas.find(i => i.id === id);
      for (const v of combinar(ctl)) for (const mesa of [id, `juego-${id}`]) {
        const est = { coleccion: [{ id: 'x', unidad: u, mesa, nombre: 'mío', valores: Object.assign({}, v) }] };
        A.migrar(est);
        const c = est.coleccion[0];
        // Mudado a una mesa libre, el caso se juzga con los controles de esa mesa.
        const libre = c.mesaAntes && def.laboratorio.find(m => m.id === c.mesa), destino = libre || idea.juega;
        if (c.mesaAntes) { assert.ok(libre, `${u}/${id} → ${c.mesa}`); assert.equal(c.mesaAntes, mesa); } else assert.ok(A.esCasoDeJuego(c, idea), `${u}/${id} ${JSON.stringify(v)}`);
        for (const k of destino.controles) {
          const w = c.valores[k.id];
          if (k.opciones) assert.ok(k.opciones.some(o => o.valor === w), `${u}/${id}.${k.id} = ${w}`);
          else assert.ok(w >= k.min && w <= k.max && Math.abs((w - k.min) / k.paso - Math.round((w - k.min) / k.paso)) < 1e-9, `${u}/${id}.${k.id} = ${w}`);
        }
        destino.dibujo(c.valores); destino.lectura(c.valores);
        if (c.valoresAntes) assert.deepEqual(c.valoresAntes, v); else assert.deepEqual(c.valores, v);
        assert.equal(c.nombre, 'mío');
        const una = JSON.stringify(est.coleccion); A.migrar(est);
        assert.equal(JSON.stringify(est.coleccion), una, 'la segunda vez no cambia nada');
        n++;
      }
    }
  }
  assert.ok(n > 500);
});

test('un caso ya guardado con el juego nuevo no se toca', () => {
  for (const [u, ideas] of Object.entries(VIEJOS)) for (const id of Object.keys(ideas)) {
    const i = require(`../contenido/teoria/${u.replace('.', '/')}.js`).ideas.find(x => x.id === id), valores = T.inicio(i.juega);
    const est = { coleccion: [{ id: 'x', unidad: u, mesa: id, valores: Object.assign({}, valores) }] };
    A.migrar(est);
    assert.deepEqual(est.coleccion[0].valores, valores, `${u}/${id}`); assert.equal(est.coleccion[0].valoresAntes, undefined);
  }
});

test('lo que el juego nuevo no puede mostrar se muda a una mesa libre que sí: mismo punto, misma razón, misma elipse', () => {
  const plano = x => (typeof x === 'string' ? x : Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? plano(x.t !== undefined ? x.t : Object.values(x)) : '');
  const lee = (unidad, mesa, valores) => {
    const est = { coleccion: [{ id: 'x', unidad, mesa, valores }] }; A.migrar(est);
    const c = est.coleccion[0], m = require(`../contenido/teoria/${unidad.replace('.', '/')}.js`).laboratorio.find(z => z.id === c.mesa);
    return `${c.mesa}: ${plano(m.lectura(c.valores))}`;
  };
  const G = 'geometria.geometria-analitica';
  assert.match(lee(G, 'distancia-punto-recta', { x: 5, y: 4 }), /^recta-y-punto: .*3,8/);
  assert.match(lee(G, 'juego-pendiente-y-recta', { bx: -2, by: 3 }), /^recta-y-punto: vertical/);
  assert.match(lee(G, 'distancia-y-division', { raz: '1:2' }), /^reparto-libre: AP : PB = 1 : 2/);
  assert.match(lee(G, 'elipse', { t: 60 }), /^elipse-libre: .*4/);
  assert.match(lee('aritmetica.analisis-combinatorio', 'variaciones', { n: 7, r: 6 }), /^casilleros-libres: .*040/);
  assert.match(lee('aritmetica.analisis-combinatorio', 'combinaciones', { n: 3, r: 2 }), /^grupos-ordenes: .*3 grupos/);
  assert.match(lee('aritmetica.estadistica', 'graficos', { c: 12 }), /^cuatro-barras: n = 24/);
  assert.match(lee('aritmetica.estadistica', 'centrales', { u: 30 }), /^cinco-datos: .*9,8/);
});
