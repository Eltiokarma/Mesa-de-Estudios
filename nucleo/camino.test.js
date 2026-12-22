const test = require('node:test');
const assert = require('node:assert/strict');
const Azar = require('./azar.js');
const K = require('./camino.js');
const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const x = 0.7;

test('evaluar lee la expresión como está escrita', () => {
  cerca(K.evaluar([{ sup: ['sen', '2'] }, ' x + ', { sup: ['cos', '2'] }, ' x'], { x }), 1);
  cerca(K.evaluar(['2 sen x · cos x'], { x }), Math.sin(1.4));
  cerca(K.evaluar(['2 sen x cos x'], { x }), Math.sin(1.4));
  cerca(K.evaluar(['sen 2x'], { x }), Math.sin(1.4));
  cerca(K.evaluar(['sen(x + 30°)'], { x }), Math.sin(x + Math.PI / 6));
  cerca(K.evaluar([{ frac: ['1', '1 + x'] }, ' − 3x²'], { x }), 1 / 1.7 - 3 * 0.49);
  cerca(K.evaluar(['(x + 2)(x − 2)'], { x }), 0.49 - 4);
  cerca(K.evaluar(['−2x', { raiz: ['x'] }], { x }), -1.4 * Math.sqrt(0.7));
  cerca(K.evaluar(['10 000 − 0,5'], {}), 9999.5);
  cerca(K.evaluar(['a − b − c'], { a: 5, b: 2, c: 1 }), 2);
});
test('evaluar ve el paréntesis que falta y lo que no sabe leer', () => {
  assert.notEqual(K.evaluar(['2 · 1 − x'], { x }), 2 * (1 - x));
  assert.throws(() => K.evaluar(['2 ', '1 − x'], { x }), /dos números/);
  assert.throws(() => K.evaluar(['(x + 1'], { x }), /cerrar/);
  assert.throws(() => K.evaluar(['x = 1'], { x }), /no sé leer/);
});

const fam = (id, extra = {}) => ({ id, nombre: 'Prueba', senal: 'Hay una señal que se ve.', generar: rng => { const n = rng.entero(1, 30);
  return { pide: 'Halla x.', clave: String(n), figura: { puntos: { A: [0, 0], B: [3, 0], C: [0, 4] }, dibujo: [{ seg: ['A', 'B'], largo: '3' }, { seg: ['A', 'C'], largo: '4' }, { seg: ['B', 'C'] }, { recto: ['B', 'A', 'C'] }] },
    pasos: [{ pregunta: '¿Qué usas?', opciones: [{ texto: 'Pitágoras', bien: true }, { texto: 'La suma de los catetos', porque: 'El camino recto es más corto.' }, { texto: 'La resta de los catetos', porque: 'No llega a cubrir el lado.' }] }],
    cierre: { texto: 'La hipotenusa mide 5.' }, comprobar: () => true, ...extra }; } });
test('el validador acepta un caso bueno y ve una figura que miente', () => {
  assert.deepEqual(K.revisar({ familias: [fam('buena')] }), []);
  const mala = fam('mala', { figura: { puntos: { A: [0, 0], B: [3, 0], C: [1, 4] }, dibujo: [{ seg: ['A', 'B'], largo: '3' }, { seg: ['A', 'C'], largo: '9' }, { recto: ['B', 'A', 'C'] }] } });
  const m = K.revisar({ familias: [mala] }).join('\n');
  assert.match(m, /no guarda la escala/); assert.match(m, /ángulo recto/);
});

test('el valor con que empieza una opción: un número solo sí, una cuenta o un intervalo no', () => {
  for (const [t, v] of [['120°, el doble de A', '120°'], ['60°: a 120° le quitas 60°', '60°'], ['12,5°, la mitad', '12,5°'], ['3√2, igual que DB', '3√2'], ['2x: es exterior', '2x'], ['x, igual que KH', 'x'],
    ['α, porque ADB suma DAC y C', 'α'], ['20 los dos: la mitad de AC', '20'], ['45', '45']]) assert.equal(K.valorInicial(t), v, t);
  for (const t of ['4 · 9 − 2 · 10 = 16', '21 − x', '4 de 8', 'Entre 4 y 38, sin llegar a ninguno', '5 · 4 = 20, sin dividir', '3 y 4, los catetos', 'La mitad', 'AB y BE']) assert.equal(K.valorInicial(t), null, t);
});
test('el validador ve una opción falsa que empieza con el mismo valor que la correcta', () => {
  const paso = falsa => [{ pregunta: '¿Cuánto mide el ángulo BOC?', opciones: [{ texto: '120°, el doble de A', bien: true }, { texto: falsa, porque: 'Esa relación es la del ortocentro.' }, { texto: '90°, porque es recto', porque: 'Nada dice que sea recto.' }] }];
  assert.match(K.revisar({ familias: [fam('choca', { pasos: paso('120°: lo que le falta a A para 180°') })] }).join('\n'), /empieza con el mismo valor que la correcta/);
  assert.deepEqual(K.revisar({ familias: [fam('no-choca', { pasos: paso('60°: lo mismo que A') })] }), []);
  assert.deepEqual(K.revisar({ familias: [fam('cuenta', { pasos: paso('120° − 60° = 60°') })] }), []);
});

test('sesión: tres nuevas como mucho, cada una con su «Mira», y nunca dos iguales seguidas', () => {
  const lista = ['a', 'b', 'c', 'd', 'e'].map(i => ({ unidad: 'u', fam: fam(i) })), est = {};
  const s = K.sesion(lista, est, Azar.crear('s'), '2026-12-22');
  assert.equal(s.length, K.SESION); assert.equal(s.filter(y => y.mira).length, 3);
  s.slice(1).forEach((y, i) => assert.notEqual(y.fam.id, s[i].fam.id));
  for (const y of s) K.ficha(est, 'u', y.fam.id).mirada = true;
  assert.equal(K.sesion(lista, est, Azar.crear('s'), '2026-12-22').filter(y => y.mira).length, 2);
});
test('una familia se domina con dos casos limpios y un fallo la devuelve', () => {
  const est = {}, hoy = '2026-12-22';
  K.anotar(est, 'u', 'f', true, hoy); assert.equal(K.dominada(K.leer(est, 'u', 'f')), false);
  K.anotar(est, 'u', 'f', true, hoy); assert.equal(K.dominada(K.leer(est, 'u', 'f')), true); assert.equal(K.leer(est, 'u', 'f').toca, '2026-12-23');
  K.anotar(est, 'u', 'f', true, hoy); assert.equal(K.leer(est, 'u', 'f').toca, '2026-12-23', 'más casos el mismo día no alargan el plazo');
  K.anotar(est, 'u', 'f', false, hoy); assert.equal(K.dominada(K.leer(est, 'u', 'f')), false); assert.equal(K.leer(est, 'u', 'f').toca, hoy);
});
test('el caso pegado al «Mira» suma vistos y bien, pero no racha', () => {
  const est = {}, hoy = '2026-12-22';
  K.anotar(est, 'u', 'f', true, hoy, false); assert.deepEqual([K.leer(est, 'u', 'f').vistos, K.leer(est, 'u', 'f').bien, K.leer(est, 'u', 'f').racha], [1, 1, 0]);
  K.anotar(est, 'u', 'f', true, hoy); assert.equal(K.dominada(K.leer(est, 'u', 'f')), false, 'tras el Mira hacen falta dos más');
  K.anotar(est, 'u', 'f', true, hoy); assert.equal(K.dominada(K.leer(est, 'u', 'f')), true);
  K.anotar(est, 'u', 'g', false, hoy, false); assert.equal(K.leer(est, 'u', 'g').toca, hoy, 'un fallo pegado al Mira sí cuenta como fallo');
});
test('una ficha rota se endereza y un estado raro no rompe', () => {
  for (const camino of [null, 'x', [], { u: null }, { u: 'x' }, { u: { f: null } }, { u: { f: {} } }, { u: { f: { mirada: 1, vistos: 'a', racha: -2, toca: 7 } } }]) {
    const est = { camino }; assert.equal(K.dominada(K.leer(est, 'u', 'f')), false);
    K.anotar(est, 'u', 'f', true, '2026-12-22'); const x = K.anotar(est, 'u', 'f', true, '2026-12-22');
    assert.deepEqual([x.vistos, x.bien, x.racha, x.plazo, x.toca], [2, 2, 2, 1, '2026-12-23'], JSON.stringify(camino));
  }
  assert.equal(K.sesion([{ unidad: 'u', fam: fam('f') }], { camino: { u: { f: 'x' } } }, Azar.crear('s'), '2026-12-22').length, K.SESION);
});
test('la familia fallada vuelve dos casos después y nunca pegada a sí misma si hay otra', () => {
  const it = id => ({ fam: { id } }), ids = s => s.split('').map(it);
  assert.equal(K.lugarDeVuelta(ids('abcabcab'), 0, 'a'), 5, 'i + 3 caería junto a la «a» del cuarto lugar');
  assert.equal(K.lugarDeVuelta(ids('abcdeabc'), 0, 'a'), 3);
  assert.equal(K.lugarDeVuelta(ids('abcabcab'), 7, 'b'), 8, 'en el último caso no hay otro lugar');
  assert.equal(K.lugarDeVuelta(ids('abababab'), 6, 'a'), 8);
  assert.equal(K.lugarDeVuelta(ids('aaaaaaaa'), 2, 'a'), 5, 'una sola familia: dos casos después');
  for (let i = 0; i < 8; i++) for (const s of ['abcabcab', 'abcdeabc', 'ababcabc']) { const l = ids(s), id = l[i].fam.id, p = K.lugarDeVuelta(l, i, id); l.splice(p, 0, it(id));
    if (i < 7) assert.ok(l[p - 1].fam.id !== id && (!l[p + 1] || l[p + 1].fam.id !== id), `${s} ${i}`); assert.ok(p > i); }
});
