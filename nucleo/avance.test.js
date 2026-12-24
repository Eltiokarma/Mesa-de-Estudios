const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./avance.js');

const U = { id: 'fisica.mru', teoria: { ideas: 2 } };
const base = () => ({ alumno: 'a1', vistas: {}, marcadas: {}, teoria: {}, examenes: {}, repaso: {} });

test('avance: abrir una unidad es visita, no estudio', () => {
  const est = base(); est.vistas[U.id] = '2026-11-14';
  const r = A.nivel(est, U, A.indice([], 'a1'));
  assert.equal(r.nivel, 0); assert.equal(r.nombre, 'Visitada');
  assert.equal(A.estudiadas(est, [U], {}), 0);
});

test('avance: sin nada, «sin empezar»', () => {
  assert.equal(A.nivel(base(), U, {}).nivel, -1);
});

test('avance: la estudié con la teoría completa o marcándola', () => {
  const est = base();
  est.teoria[U.id] = { ideas: { a: { hecha: true } } };
  assert.equal(A.nivel(est, U, {}).nivel, 0, 'una de dos ideas no basta');
  est.teoria[U.id].ideas.b = { hecha: true };
  assert.equal(A.nivel(est, U, {}).nivel, 1);
  const e2 = base(); e2.marcadas[U.id] = '2026-11-14';
  assert.equal(A.nivel(e2, U, {}).nivel, 1);
});

test('avance: con ayuda cuenta aciertos con retroalimentación del mismo alumno', () => {
  const ev = [
    { alumno: 'a1', unidad: U.id, tipo: 'prediccion', correcta: true },
    { alumno: 'a1', unidad: U.id, tipo: 'teoria', momento: 'ahora-tu', correcta: true },
    { alumno: 'otro', unidad: U.id, tipo: 'prediccion', correcta: true },
    { alumno: 'a1', unidad: U.id, tipo: 'prediccion', correcta: false },
  ];
  assert.equal(A.nivel(base(), U, A.indice(ev, 'a1')).nivel, 0, 'dos aciertos propios no bastan');
  ev.push({ alumno: 'a1', unidad: U.id, tipo: 'previo', correcta: true });
  assert.equal(A.nivel(base(), U, A.indice(ev, 'a1')).nivel, 2);
});

test('avance: sin ayuda con 4 de 5 en el simulacro, y la recuerdo con el repaso otro día', () => {
  const est = base();
  est.examenes[U.id] = { ultimo: { aciertos: 3, total: 5 } };
  assert.equal(A.nivel(est, U, {}).nivel, 0);
  est.examenes[U.id].ultimo.aciertos = 4;
  assert.equal(A.nivel(est, U, {}).nivel, 3);
  est.repaso[U.id] = { desde: '2026-11-10', ultimo: '2026-11-10', aciertos: 1 };
  assert.equal(A.nivel(est, U, {}).nivel, 3, 'el mismo día no es recordar');
  est.repaso[U.id].ultimo = '2026-11-14';
  assert.equal(A.nivel(est, U, {}).nivel, 4);
  assert.equal(A.nivel(est, U, {}).falta, '');
});

test('avance: migrar deja las visitas, crea marcadas y se hace una sola vez', () => {
  const est = { vistas: { x: '2026-11-01' } };
  assert.equal(A.migrar(est), true);
  assert.deepEqual(est.vistas, { x: '2026-11-01' });
  assert.deepEqual(est.marcadas, {});
  assert.equal(A.migrar(est), false);
});

test('al partir «Magnitudes y vectores», el avance de los vectores pasa a fisica.vectores', () => {
  const est = { avanceV: 1, vistas: { 'fisica.magnitudes-y-vectores': '2026-11-10' }, marcadas: { 'fisica.magnitudes-y-vectores': '2026-11-11' },
    teoria: { 'fisica.magnitudes-y-vectores': { idea: 'resultante', ideas: { unidades: { hecha: true }, resultante: { hecha: true }, componentes: { casos: 2 } } } },
    coleccion: [{ id: 'c1', unidad: 'fisica.magnitudes-y-vectores', mesa: 'suma-libre' }, { id: 'c2', unidad: 'fisica.magnitudes-y-vectores', mesa: 'otra' }] };
  assert.equal(A.migrar(est), true);
  assert.deepEqual(Object.keys(est.teoria['fisica.magnitudes-y-vectores'].ideas), ['unidades']);
  assert.deepEqual(est.teoria['fisica.vectores'].ideas, { resultante: { hecha: true }, componentes: { casos: 2 } });
  assert.equal(est.teoria['fisica.vectores'].idea, 'resultante');
  assert.equal(est.coleccion[0].unidad, 'fisica.vectores');
  assert.equal(est.coleccion[1].unidad, 'fisica.magnitudes-y-vectores');
  assert.equal(est.vistas['fisica.vectores'], '2026-11-10');
  assert.equal(est.marcadas['fisica.vectores'], '2026-11-11', '«Ya la estudié» incluía los vectores');
  assert.equal(A.migrar(est), false, 'la segunda vez no cambia nada');
});

test('al partir «Exponentes, radicales y productos notables», el avance de los productos pasa a algebra.productos-notables', () => {
  const V = 'algebra.exponentes-y-productos-notables', N = 'algebra.productos-notables';
  const est = { avanceV: 1, partidoV: 1, vistas: { [V]: '2026-11-12' }, marcadas: { [V]: '2026-11-13' },
    teoria: { [V]: { idea: 'racionalizar', ideas: { 'leyes-exponentes': { hecha: true }, radicales: { casos: 3 }, 'cuadrado-suma': { hecha: true }, racionalizar: { casos: 1 } } } },
    coleccion: [{ id: 'c1', unidad: V, mesa: 'cubo-se-abre' }, { id: 'c2', unidad: V, mesa: 'rectangulo-x-p-q' }, { id: 'c3', unidad: V, mesa: 'exponentes-con-signo' }],
    glosario: { [V]: { potencia: 'sabe', conjugado: 'repasa', 'producto notable': 'sabe' } } };
  assert.equal(A.migrar(est), true);
  assert.deepEqual(Object.keys(est.teoria[V].ideas).sort(), ['leyes-exponentes', 'radicales']);
  assert.deepEqual(est.teoria[N].ideas, { 'cuadrado-suma': { hecha: true }, racionalizar: { casos: 1 } });
  assert.equal(est.teoria[N].idea, 'racionalizar', 'la idea en curso se va con su unidad');
  assert.equal(est.teoria[V].idea, undefined);
  assert.deepEqual(est.coleccion.map(c => c.unidad), [N, N, V], 'las mesas del cubo y del rectángulo se van; la de exponentes se queda');
  assert.deepEqual(est.glosario[V], { potencia: 'sabe' });
  assert.deepEqual(est.glosario[N], { conjugado: 'repasa', 'producto notable': 'sabe' });
  assert.equal(est.vistas[N], '2026-11-12');
  assert.equal(est.marcadas[N], '2026-11-13', '«Ya la estudié» incluía los productos notables');
  assert.equal(A.migrar(est), false, 'la segunda vez no cambia nada');
  // Quien nunca abrió la unidad: solo queda la marca.
  const nuevo = { avanceV: 1, partidoV: 1 };
  assert.equal(A.migrar(nuevo), true);
  assert.equal(nuevo.partidoExp, 1);
  assert.equal(nuevo.teoria, undefined);
});

test('al partir «MRU, MRUV y caída libre», el avance del MRUV y la caída libre pasa a fisica.mruv-y-caida-libre', () => {
  const V = 'fisica.movimiento-rectilineo', N = 'fisica.mruv-y-caida-libre';
  const est = { avanceV: 1, partidoV: 1, partidoExp: 1, vistas: { [V]: '2026-11-12' }, marcadas: { [V]: '2026-11-13' },
    teoria: { [V]: { idea: 'caida-libre', ideas: { mru: { hecha: true }, 'desplazamiento-distancia': { casos: 2 }, encuentro: { casos: 1 },
      'pendiente-aceleracion': { hecha: true, prediccion: 'c' }, 'caida-libre': { casos: 3 } } } },
    coleccion: [{ id: 'c1', unidad: V, mesa: 'pista-libre' }, { id: 'c2', unidad: V, mesa: 'ida-vuelta' }, { id: 'c3', unidad: V, mesa: 'recta-vt' },
      { id: 'c4', unidad: V, mesa: 'encuentro-libre' }],
    glosario: { [V]: { posicion: 'sabe', aceleracion: 'repasa', 'caida libre': 'sabe', gravedad: 'sabe', 'velocidad relativa': 'repasa' } } };
  assert.equal(A.migrar(est), true);
  assert.deepEqual(Object.keys(est.teoria[V].ideas).sort(), ['desplazamiento-distancia', 'encuentro', 'mru']);
  // La predicción vieja de pendiente-aceleracion (sin huella) se borra: la idea cambió de Predice (marca reinicioVT).
  assert.deepEqual(est.teoria[N].ideas, { 'pendiente-aceleracion': { hecha: true }, 'caida-libre': { casos: 3 } });
  assert.equal(est.teoria[N].idea, 'caida-libre', 'la idea en curso se va con su unidad');
  assert.equal(est.teoria[V].idea, undefined);
  assert.deepEqual(est.coleccion.map(c => c.unidad), [N, N, N, V], 'la pista, la ida y vuelta en v–t y la recta v–t se van; el encuentro se queda');
  assert.deepEqual(est.glosario[V], { posicion: 'sabe', 'velocidad relativa': 'repasa' });
  assert.deepEqual(est.glosario[N], { aceleracion: 'repasa', 'caida libre': 'sabe', gravedad: 'sabe' });
  assert.equal(est.vistas[N], '2026-11-12');
  assert.equal(est.marcadas[N], '2026-11-13', '«Ya la estudié» incluía el MRUV y la caída libre');
  assert.equal(A.migrar(est), false, 'la segunda vez no cambia nada');
  // Quien nunca abrió la unidad: solo queda la marca.
  const nuevo = { avanceV: 1, partidoV: 1, partidoExp: 1 };
  assert.equal(A.migrar(nuevo), true);
  assert.equal(nuevo.partidoMRU, 1);
  assert.equal(nuevo.teoria, undefined);
});

test('MRU: las predicciones guardadas sin huella de las ideas rehechas se borran una vez (marca prediccionMRU)', () => {
  const V = 'fisica.movimiento-rectilineo';
  // Quien entró ayer: partidoMRU ya corrió. Sus predicciones de mru y encuentro son de antes de la huella (sin
  // prediccionDe): pudo responder la pregunta vieja. La de desplazamiento-distancia ya trae huella: la revisa la app.
  const est = { avanceV: 1, partidoV: 1, partidoExp: 1, partidoMRU: 1, mudadoSum: 1,
    teoria: { [V]: { idea: 'encuentro', ideas: {
      mru: { hecha: true, prediccion: 'c', momento: 'regla' },
      'desplazamiento-distancia': { prediccion: 'promedio', prediccionDe: 'abc123', casos: 2 },
      encuentro: { prediccion: 'resta', casos: 1 },
      'grafica-xt': { prediccion: 'c' } } } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionMRU, 1);
  const ideas = est.teoria[V].ideas;
  assert.deepEqual(ideas.mru, { hecha: true, momento: 'regla' }, 'se borra aunque fuera la «c»: la pregunta cambió');
  assert.deepEqual(ideas.encuentro, { casos: 1 }, 'una opción que ya no existe, también');
  assert.deepEqual(ideas['desplazamiento-distancia'], { prediccion: 'promedio', prediccionDe: 'abc123', casos: 2 }, 'con huella: la app decide');
  assert.deepEqual(ideas['grafica-xt'], { prediccion: 'c' }, 'una idea nueva no se toca');
  assert.equal(est.teoria[V].idea, 'encuentro');
  // Una sola vez: lo que responda después, sin huella o con ella, se queda.
  ideas.mru.prediccion = 'c';
  assert.equal(A.migrar(est), false);
  assert.equal(ideas.mru.prediccion, 'c');
  // Quien nunca abrió la unidad: solo quedan las marcas. Quien llega de antes de la partición: las dos corren juntas.
  const nuevo = { avanceV: 1, partidoV: 1, partidoExp: 1, partidoMRU: 1, mudadoSum: 1 };
  assert.equal(A.migrar(nuevo), true);
  assert.equal(nuevo.prediccionMRU, 1);
  assert.equal(nuevo.teoria, undefined);
  const viejo = { avanceV: 1, partidoV: 1, partidoExp: 1, teoria: { [V]: { ideas: { mru: { prediccion: 'suma' }, 'caida-libre': { prediccion: 'c' } } } } };
  assert.equal(A.migrar(viejo), true);
  assert.deepEqual(viejo.teoria[V].ideas, { mru: {} });
  assert.deepEqual(viejo.teoria['fisica.mruv-y-caida-libre'].ideas, { 'caida-libre': { prediccion: 'c' } }, 'lo que se fue no se toca');
});

test('al mudar las sumatorias a «Sucesiones y series», su idea y su mesa pasan allá; la visita y «Ya la estudié» no', () => {
  const V = 'aritmetica.cuatro-operaciones', N = 'aritmetica.sucesiones-y-series';
  const est = { avanceV: 1, partidoV: 1, partidoExp: 1, partidoMRU: 1, vistas: { [V]: '2026-11-12' }, marcadas: { [V]: '2026-11-13' },
    teoria: { [V]: { idea: 'sumatorias', ideas: { 'otras-bases': { hecha: true, prediccion: 'c' }, complemento: { casos: 2, prediccion: 'nueves' }, 'defecto-exceso': { prediccion: 'igual' }, sumatorias: { hecha: true, prediccion: 'sin-mitad', momento: 'regla' } } } },
    coleccion: [{ id: 'c1', unidad: V, mesa: 'escaleras-a-z' }, { id: 'c2', unidad: V, mesa: 'restos-grandes' }],
    glosario: { [V]: { sumatoria: 'sabe', sumandos: 'repasa', llevada: 'sabe' } } };
  assert.equal(A.migrar(est), true);
  assert.deepEqual(Object.keys(est.teoria[V].ideas).sort(), ['complemento', 'defecto-exceso', 'otras-bases']);
  // El complemento se rehízo con otras opciones: una predicción con una opción que ya no existe se borra; una que existe
  // (la de la división, ya hecha con la versión nueva) y la de la llevada (la misma pregunta) se quedan.
  assert.deepEqual(est.teoria[V].ideas.complemento, { casos: 2 });
  assert.equal(est.teoria[V].ideas['defecto-exceso'].prediccion, 'igual');
  assert.equal(est.teoria[V].ideas['otras-bases'].prediccion, 'c');
  // La idea cambia de nombre y no lleva su predicción (era otra pregunta): las opciones de allá son otras.
  assert.deepEqual(est.teoria[N].ideas, { 'suma-rectangulo': { hecha: true, momento: 'regla' } });
  assert.equal(est.teoria[N].idea, 'suma-rectangulo', 'la idea en curso se va con su unidad');
  assert.equal(est.teoria[V].idea, undefined);
  assert.deepEqual(est.coleccion.map(c => c.unidad), [N, V], 'la mesa de las escaleras se va; la de los restos se queda');
  assert.deepEqual(est.glosario[V], { sumandos: 'repasa', llevada: 'sabe' });
  assert.deepEqual(est.glosario[N], { sumatoria: 'sabe' });
  assert.equal(est.vistas[N], undefined, 'abrir Las cuatro operaciones no es visitar Sucesiones');
  assert.equal(est.marcadas[N], undefined, '«Ya la estudié» de Las cuatro operaciones no vale para Sucesiones');
  assert.equal(A.migrar(est), false, 'la segunda vez no cambia nada');
  // Quien ya iba por Sucesiones: lo suyo se queda (la idea, su predicción y la idea en curso).
  // (prediccionSS: la migración de la Etapa 10, que borra las predicciones viejas de Sucesiones, ya corrió.)
  const ya = { avanceV: 1, partidoV: 1, partidoExp: 1, partidoMRU: 1, prediccionSS: 1, estudiadaSS: 1,
    teoria: { [V]: { idea: 'sumatorias', ideas: { sumatorias: { hecha: true, prediccion: 'c' } } }, [N]: { idea: 'progresion-geometrica', ideas: { 'suma-rectangulo': { casos: 1, prediccion: 'entero' } } } } };
  assert.equal(A.migrar(ya), true);
  assert.deepEqual(ya.teoria[N].ideas, { 'suma-rectangulo': { casos: 1, prediccion: 'entero' } });
  assert.equal(ya.teoria[N].idea, 'progresion-geometrica');
  assert.deepEqual(ya.teoria[V].ideas, {});
  // Quien nunca abrió la unidad: solo queda la marca.
  const nuevo = { avanceV: 1, partidoV: 1, partidoExp: 1, partidoMRU: 1 };
  assert.equal(A.migrar(nuevo), true);
  assert.equal(nuevo.mudadoSum, 1);
  assert.equal(nuevo.teoria, undefined);
});

// Auditoría de Las cuatro operaciones, B9: quien había terminado las 6 ideas de antes no pierde «La estudié» al pasar a
// 7 ideas (sumatorias se fue; prestamo y cifras-ocultas son nuevas), ni se le cierran las unidades que la piden.
test('mudanza de las sumatorias: quien terminó las 6 ideas viejas conserva la visita y «La estudié»; las nuevas quedan por hacer', () => {
  const V = 'aritmetica.cuatro-operaciones', N = 'aritmetica.sucesiones-y-series';
  const CO = { id: V, teoria: { ideas: 7 } };
  const VIEJAS = ['otras-bases', 'sumatorias', 'complemento', 'multiplicar-partes', 'defecto-exceso', 'cifras-producto'];
  const hechas = ids => Object.fromEntries(ids.map(id => [id, { hecha: true }]));
  const antes = () => ({ avanceV: 1, partidoV: 1, partidoExp: 1, partidoMRU: 1, prediccionMRU: 1, vistas: { [V]: '2026-11-10' }, marcadas: {},
    teoria: { [V]: { ideas: hechas(VIEJAS) } } });
  // Antes de la mudanza: la tenía estudiada (6 de 6).
  const e0 = antes();
  assert.ok(A.teoriaCompleta(e0, { id: V, teoria: { ideas: 6 } }));
  assert.equal(A.migrar(e0), true);
  assert.deepEqual(Object.keys(e0.teoria[V].ideas).sort(), ['cifras-producto', 'complemento', 'defecto-exceso', 'multiplicar-partes', 'otras-bases']);
  assert.equal(A.teoriaCompleta(e0, CO), false, 'las dos ideas nuevas quedan por hacer');
  assert.equal(e0.marcadas[V], '2026-11-10', '«La estudié», con la fecha de su visita');
  assert.equal(e0.vistas[V], '2026-11-10', 'la visita se queda');
  assert.equal(A.nivel(e0, CO, {}).nivel, 1, 'sigue en «La estudié»: lo que la pide no se cierra');
  assert.equal(e0.marcadas[N], undefined, 'no vale para Sucesiones');
  assert.equal(A.migrar(e0), false, 'una sola vez');
  // Quien ya había migrado con la versión de antes (mudadoSum sin estudiadaSum): la sumatoria está allá, con su nombre nuevo.
  const e1 = { avanceV: 1, partidoV: 1, partidoExp: 1, partidoMRU: 1, prediccionMRU: 1, mudadoSum: 1, vistas: {}, marcadas: {},
    teoria: { [V]: { ideas: hechas(VIEJAS.filter(x => x !== 'sumatorias')) }, [N]: { ideas: { 'suma-rectangulo': { hecha: true } } } } };
  assert.equal(A.migrar(e1), true);
  assert.equal(e1.marcadas[V], '2026-11-18');
  assert.equal(A.nivel(e1, CO, {}).nivel, 1);
  // A quien le faltaba una idea vieja no se le marca nada: no la tenía estudiada.
  const e2 = antes(); delete e2.teoria[V].ideas.complemento;
  A.migrar(e2);
  assert.equal(e2.marcadas[V], undefined);
  assert.equal(A.nivel(e2, CO, {}).nivel, 0, 'sigue visitada');
  // Si ya la había marcado él mismo, su fecha se queda.
  const e3 = antes(); e3.marcadas[V] = '2026-11-12';
  A.migrar(e3);
  assert.equal(e3.marcadas[V], '2026-11-12');
});

test('migrar: la predicción vieja de pendiente-aceleracion (sin huella) se borra una sola vez', () => {
  const U = 'fisica.mruv-y-caida-libre';
  const est = { avanceV: 1, partidoV: 1, partidoExp: 1, partidoMRU: 1, prediccionMRU: 1, mudadoSum: 1, estudiadaSum: 1,
    teoria: { [U]: { ideas: { 'pendiente-aceleracion': { prediccion: 'c', hecha: true }, 'caida-libre': { prediccion: 'c' } } } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.teoria[U].ideas['pendiente-aceleracion'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas['pendiente-aceleracion'].hecha, true);
  assert.equal(est.teoria[U].ideas['caida-libre'].prediccion, 'c', 'caida-libre no cambió de pregunta');
  est.teoria[U].ideas['pendiente-aceleracion'] = { prediccion: 'c', prediccionDe: 'x1' };
  assert.equal(A.migrar(est), false);
  assert.equal(est.teoria[U].ideas['pendiente-aceleracion'].prediccion, 'c', 'la respuesta nueva, con huella, se queda');
});

// 19 nov (etapa 5, docs/etapa5/propuesta-quimica.md): «Tabla periódica» se parte. Radio, ionización y
// electronegatividad, las dos mesas y sus palabras pasan a quimica.propiedades-periodicas (partidoTP).
test('Tabla periódica partida: las ideas de propiedades, las mesas y sus palabras pasan a Propiedades periódicas', () => {
  const V = 'quimica.tabla-periodica', N = 'quimica.propiedades-periodicas';
  const est = { avanceV: 1, vistas: { [V]: '2026-11-12' }, marcadas: {},
    teoria: { [V]: { idea: 'energia-ionizacion', ideas: {
      'periodos-grupos-bloques': { hecha: true, prediccion: 'masa' },
      'ubicacion-lewis': { hecha: true, prediccion: 'c', prediccionDe: 'h1' },
      'radio-atomico-ionico': { hecha: true, prediccion: 'c' },
      'energia-ionizacion': { prediccion: 'o', casos: 2 } } } },
    coleccion: [{ unidad: V, mesa: 'tres-propiedades', valores: { z: 11 } }, { unidad: V, mesa: 'otra' }],
    glosario: { [V]: { 'radio atomico': 'sabe', periodo: 'repasa' } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.partidoTP, 1); assert.equal(est.prediccionTP, 1); assert.equal(est.estudiadaTP, 1);
  // La idea 1 conserva su id con otra pregunta: su predicción sin huella se borra; la de la idea 2 (con huella) se queda.
  assert.deepEqual(est.teoria[V].ideas, { 'periodos-grupos-bloques': { hecha: true }, 'ubicacion-lewis': { hecha: true, prediccion: 'c', prediccionDe: 'h1' } });
  assert.equal(est.teoria[V].idea, undefined);
  // Lo que se fue no se toca, salvo la predicción sin huella de `energia-ionizacion`, que cambió de pregunta en la fase 3
  // (del N y el O al P y el S): se borra una vez (prediccionTP2). La del radio (misma pregunta, mismos ids) se queda.
  assert.deepEqual(est.teoria[N].ideas, { 'radio-atomico-ionico': { hecha: true, prediccion: 'c' }, 'energia-ionizacion': { casos: 2 } });
  assert.equal(est.prediccionTP2, 1);
  assert.equal(est.teoria[N].idea, 'energia-ionizacion');
  assert.deepEqual(est.coleccion.map(c => c.unidad), [N, V]);
  assert.deepEqual(est.glosario, { [V]: { periodo: 'repasa' }, [N]: { 'radio atomico': 'sabe' } });
  assert.equal(est.vistas[N], '2026-11-12');
  assert.equal(est.marcadas[V], undefined, 'no había terminado las cinco ideas de antes');
  assert.equal(A.migrar(est), false, 'la segunda vez no cambia nada');
  // Quien había terminado las cinco ideas de antes conserva «Ya la estudié» en las dos unidades (estudiadaTP).
  const hecho = { avanceV: 1, vistas: { [V]: '2026-11-10' }, marcadas: {},
    teoria: { [V]: { ideas: Object.fromEntries(['periodos-grupos-bloques', 'ubicacion-lewis', 'radio-atomico-ionico', 'energia-ionizacion', 'electronegatividad'].map(i => [i, { hecha: true }])) } } };
  assert.equal(A.migrar(hecho), true);
  assert.equal(hecho.marcadas[V], '2026-11-10');
  assert.equal(hecho.marcadas[N], '2026-11-10');
  assert.deepEqual(Object.keys(hecho.teoria[N].ideas), ['radio-atomico-ionico', 'energia-ionizacion', 'electronegatividad']);
  // Quien nunca abrió la unidad: solo quedan las marcas.
  const nuevo = { avanceV: 1 };
  A.migrar(nuevo);
  assert.equal(nuevo.partidoTP, 1);
  assert.equal((nuevo.teoria || {})[N], undefined);
});

// 19 nov (docs/etapa5/propuesta-fisica.md): «Movimiento parabólico y circular» se partió en «Movimiento parabólico»
// (conserva el id) y fisica.movimiento-circular.
test('al partir «Movimiento parabólico y circular», el avance del giro pasa a fisica.movimiento-circular', () => {
  const V = 'fisica.movimiento-parabolico-y-circular', N = 'fisica.movimiento-circular';
  const est = { avanceV: 1, vistas: { [V]: '2026-11-15' }, marcadas: {},
    teoria: { [V]: { idea: 'rapidez-constante-acelera', ideas: { 'un-reloj-dos-ejes': { hecha: true, prediccion: 'soltada' },
      'arco-y-radian': { hecha: true, prediccion: 'c' }, 'rapidez-constante-acelera': { casos: 2, prediccion: 'cero' } } } },
    coleccion: [{ id: 'c1', unidad: V, mesa: 'rueda' }, { id: 'c2', unidad: V, mesa: 'giro' }, { id: 'c3', unidad: V, mesa: 'tiro-libre' },
      { id: 'c4', unidad: V, mesa: 'dos-sombras-3d' }],
    glosario: { [V]: { 'tiro parabolico': 'sabe', radian: 'sabe', periodo: 'repasa', mcu: 'sabe', 'aceleracion centripeta': 'repasa', 'tiempo de vuelo': 'repasa' } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.partidoPC, 1); assert.equal(est.estudiadaPC, 1); assert.equal(est.prediccionPC, 1);
  // El tiro se queda con su predicción (la misma pregunta, con los mismos ids); el giro se va con lo suyo, menos la
  // predicción sin huella de `arco-y-radian`, que cambió de pregunta (prediccionPC).
  assert.deepEqual(est.teoria[V].ideas, { 'un-reloj-dos-ejes': { hecha: true, prediccion: 'soltada' } });
  assert.deepEqual(est.teoria[N].ideas, { 'arco-y-radian': { hecha: true }, 'rapidez-constante-acelera': { casos: 2, prediccion: 'cero' } });
  assert.equal(est.teoria[N].idea, 'rapidez-constante-acelera', 'la idea en curso se va con su unidad');
  assert.equal(est.teoria[V].idea, undefined);
  assert.deepEqual(est.coleccion.map(c => c.unidad), [N, N, V, V], 'la rueda y el giro se van; el tiro libre y las dos sombras se quedan');
  assert.deepEqual(est.glosario[V], { 'tiro parabolico': 'sabe', 'tiempo de vuelo': 'repasa' });
  assert.deepEqual(est.glosario[N], { radian: 'sabe', periodo: 'repasa', mcu: 'sabe', 'aceleracion centripeta': 'repasa' });
  assert.equal(est.vistas[N], '2026-11-15');
  assert.equal(est.marcadas[V], undefined, 'no había terminado las cuatro ideas de antes');
  assert.equal(A.migrar(est), false, 'la segunda vez no cambia nada');
  // Quien había terminado las cuatro ideas de antes conserva «Ya la estudié» en las dos unidades (estudiadaPC).
  const hecho = { avanceV: 1, vistas: { [V]: '2026-11-16' }, marcadas: {},
    teoria: { [V]: { ideas: Object.fromEntries(['un-reloj-dos-ejes', 'arco-y-radian', 'rapidez-constante-acelera', 'dos-aceleraciones'].map(i => [i, { hecha: true }])) } } };
  assert.equal(A.migrar(hecho), true);
  assert.equal(hecho.marcadas[V], '2026-11-16');
  assert.equal(hecho.marcadas[N], '2026-11-16');
  assert.deepEqual(Object.keys(hecho.teoria[V].ideas), ['un-reloj-dos-ejes']);
  assert.deepEqual(Object.keys(hecho.teoria[N].ideas), ['arco-y-radian', 'rapidez-constante-acelera', 'dos-aceleraciones']);
  // Quien nunca abrió la unidad: solo quedan las marcas.
  const nuevo = { avanceV: 1 };
  A.migrar(nuevo);
  assert.equal(nuevo.partidoPC, 1);
  assert.equal((nuevo.teoria || {})[N], undefined);
});

// 19 nov, fase 3 de «Movimiento circular»: `arco-y-radian` y `dos-aceleraciones` conservan su id con otra Predice. Sus
// predicciones guardadas sin huella se borran una vez (prediccionPC), en la unidad nueva; las que traen huella las revisa
// la app, y `rapidez-constante-acelera` (misma pregunta, mismos ids) no se toca.
test('Movimiento circular: las predicciones sin huella de las ideas que cambiaron de pregunta se borran una vez (prediccionPC)', () => {
  const V = 'fisica.movimiento-parabolico-y-circular', N = 'fisica.movimiento-circular';
  // Quien ya pasó por la partición: sus ideas del giro están en la unidad nueva.
  const est = { avanceV: 1, partidoV: 1, partidoExp: 1, partidoMRU: 1, prediccionMRU: 1, mudadoSum: 1, estudiadaSum: 1, partidoTP: 1,
    prediccionTP: 1, estudiadaTP: 1, partidoPC: 1, estudiadaPC: 1,
    teoria: { [N]: { idea: 'dos-aceleraciones', ideas: {
      'arco-y-radian': { hecha: true, prediccion: 'grados', momento: 'regla' },
      'rapidez-constante-acelera': { prediccion: 'cero' },
      'dos-aceleraciones': { prediccion: 'c', casos: 1 },
      mcuv: { prediccion: 'c', prediccionDe: 'x1' } } } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionPC, 1);
  const ideas = est.teoria[N].ideas;
  assert.deepEqual(ideas['arco-y-radian'], { hecha: true, momento: 'regla' });
  assert.deepEqual(ideas['dos-aceleraciones'], { casos: 1 }, 'se borra aunque fuera la «c»: la pregunta cambió');
  assert.deepEqual(ideas['rapidez-constante-acelera'], { prediccion: 'cero' }, 'la misma pregunta: se queda');
  assert.deepEqual(ideas.mcuv, { prediccion: 'c', prediccionDe: 'x1' });
  // Una sola vez.
  ideas['arco-y-radian'].prediccion = 'c';
  assert.equal(A.migrar(est), false);
  assert.equal(ideas['arco-y-radian'].prediccion, 'c');
  // Quien llega de antes de la partición: las dos corren juntas; lo que se queda en Movimiento parabólico no se toca.
  const viejo = { avanceV: 1, teoria: { [V]: { ideas: { 'un-reloj-dos-ejes': { prediccion: 'soltada' }, 'dos-aceleraciones': { prediccion: 'alfa' } } } } };
  assert.equal(A.migrar(viejo), true);
  assert.deepEqual(viejo.teoria[V].ideas, { 'un-reloj-dos-ejes': { prediccion: 'soltada' } });
  assert.deepEqual(viejo.teoria[N].ideas, { 'dos-aceleraciones': {} });
});

test('Estática rehecha (19 nov): predicciones viejas sin huella borradas una vez y «Ya la estudié» para quien terminó las seis de antes', () => {
  const U = 'fisica.estatica', viejas = ['diagrama-y-parejas', 'nudo-en-equilibrio', 'rozamiento-se-ajusta', 'resorte-proporcional', 'torque-y-brazo', 'polea-movil'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-10' }, teoria: { [U]: { ideas: Object.fromEntries(viejas.map(id => [id, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['torque-y-brazo'].prediccionDe = 'h1';
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionES, 1);
  assert.equal(est.estudiadaES, 1);
  assert.equal(est.teoria[U].ideas['diagrama-y-parejas'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas['torque-y-brazo'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-10');
  // Una sola vez; y quien no había terminado no gana la marca.
  assert.equal(A.migrar(est), false);
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'diagrama-y-parejas': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U]);
});

test('Dinámica rehecha (19 nov, etapa 7): las predicciones viejas sin huella se borran una vez; lo demás queda', () => {
  const U = 'fisica.dinamica';
  const est = { avanceV: 1, teoria: { [U]: { ideas: { 'fuerza-neta-acelera': { hecha: true, prediccion: 'v' }, 'masa-y-peso': { prediccion: 'c', prediccionDe: 'h2' }, 'centripeta-es-resultante': { momento: 'mira' } } } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionDN, 1);
  assert.equal(est.teoria[U].ideas['fuerza-neta-acelera'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas['fuerza-neta-acelera'].hecha, true);
  assert.equal(est.teoria[U].ideas['masa-y-peso'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.teoria[U].ideas['centripeta-es-resultante'].momento, 'mira');
  est.teoria[U].ideas['fuerza-neta-acelera'].prediccion = 'c';
  A.migrar(est);
  assert.equal(est.teoria[U].ideas['fuerza-neta-acelera'].prediccion, 'c', 'una sola vez');
});

// 19 nov (etapa 6, docs/etapa6/propuesta-quimica.md): «Enlace químico y fuerzas intermoleculares» se parte. La forma y la
// polaridad, las fuerzas entre moléculas, las dos mesas de dipolos y sus palabras pasan a quimica.geometria-molecular.
test('Enlace químico partido: la polaridad, las fuerzas, sus mesas y sus palabras pasan a Geometría molecular (partidoEN)', () => {
  const V = 'quimica.enlace-quimico', N = 'quimica.geometria-molecular';
  const est = { avanceV: 1, vistas: { [V]: '2026-11-14' }, marcadas: {},
    teoria: { [V]: { idea: 'fuerzas-intermoleculares', ideas: {
      'tres-enlaces': { hecha: true, prediccion: 'pares' },
      'lewis-octeto': { hecha: true, prediccion: 'c', prediccionDe: 'h9' },
      resonancia: { hecha: true, prediccion: 'c' },
      'forma-polaridad': { hecha: true, prediccion: 'enlaces', momento: 'regla' },
      'fuerzas-intermoleculares': { prediccion: 'masa', casos: 3 } } } },
    coleccion: [{ unidad: V, mesa: 'molecula-gira' }, { unidad: V, mesa: 'dos-dipolos' }, { unidad: V, mesa: 'resonancia-libre' }],
    glosario: { [V]: { dipolo: 'sabe', 'puente de hidrogeno': 'repasa', 'enlace ionico': 'sabe' } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.partidoEN, 1); assert.equal(est.prediccionEN, 1); assert.equal(est.estudiadaEN, 1); assert.equal(est.prediccionEN2, 1);
  // Las que se quedan: `tres-enlaces` cambió de pregunta (sin huella: se borra); `lewis-octeto` tiene huella (se queda);
  // `resonancia` conserva su pregunta y sus ids.
  assert.deepEqual(est.teoria[V].ideas, { 'tres-enlaces': { hecha: true }, 'lewis-octeto': { hecha: true, prediccion: 'c', prediccionDe: 'h9' }, resonancia: { hecha: true, prediccion: 'c' } });
  assert.equal(est.teoria[V].idea, undefined);
  // Las que se fueron: `forma-polaridad` cambió de pregunta (del CO₂ al CH₂Cl₂): se borra su predicción sin huella; la de
  // `fuerzas-intermoleculares` (la misma pregunta, los mismos ids) se queda.
  assert.deepEqual(est.teoria[N].ideas, { 'forma-polaridad': { hecha: true, momento: 'regla' }, 'fuerzas-intermoleculares': { prediccion: 'masa', casos: 3 } });
  assert.equal(est.teoria[N].idea, 'fuerzas-intermoleculares');
  assert.deepEqual(est.coleccion.map(c => c.unidad), [N, N, V]);
  assert.deepEqual(est.glosario, { [V]: { 'enlace ionico': 'sabe' }, [N]: { dipolo: 'sabe', 'puente de hidrogeno': 'repasa' } });
  assert.equal(est.vistas[N], '2026-11-14');
  assert.equal(A.migrar(est), false, 'la segunda vez no cambia nada');
  // Quien había terminado las cinco ideas de antes conserva «Ya la estudié» en las dos unidades (estudiadaEN).
  const hecho = { avanceV: 1, vistas: { [V]: '2026-11-11' }, marcadas: {},
    teoria: { [V]: { ideas: Object.fromEntries(['tres-enlaces', 'lewis-octeto', 'resonancia', 'forma-polaridad', 'fuerzas-intermoleculares'].map(i => [i, { hecha: true }])) } } };
  assert.equal(A.migrar(hecho), true);
  assert.equal(hecho.marcadas[V], '2026-11-11');
  assert.equal(hecho.marcadas[N], '2026-11-11');
  const nuevo = { avanceV: 1 };
  A.migrar(nuevo);
  assert.equal(nuevo.partidoEN, 1);
  assert.equal((nuevo.teoria || {})[N], undefined);
});

// 19 nov (etapa 6): seis unidades rehechas con los ids de antes y otra Predice; cuatro sumaron ideas.
test('Etapa 6, seis unidades rehechas: predicciones viejas sin huella borradas una vez; «Ya la estudié» si sumaron ideas', () => {
  const U = 'razonamiento-verbal.analogias', P = 'aritmetica.numeros-primos-y-divisores', G = 'geometria.poligonos-y-cuadrilateros';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-12' }, teoria: {
    [U]: { ideas: { 'relacion-no-tema': { hecha: true, prediccion: 'a' }, 'clase-y-causa': { hecha: true, prediccion: 'b', prediccionDe: 'h2' },
      'sinonimo-antonimo': { hecha: true } } },
    [P]: { ideas: { criba: { hecha: true, prediccion: 'c' } } },
    [G]: { ideas: { 'suma-de-angulos': { hecha: true, prediccion: 'd' } } } } };
  assert.equal(A.migrar(est), true);
  for (const m of ['prediccionPD', 'prediccionDP', 'prediccionPC2', 'prediccionLA', 'prediccionVM', 'prediccionAN', 'estudiadaDP', 'estudiadaPC2', 'estudiadaVM', 'estudiadaAN'])
    assert.equal(est[m], 1, m);
  assert.equal(est.teoria[U].ideas['relacion-no-tema'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas['clase-y-causa'].prediccion, 'b', 'con huella: la revisa la app');
  assert.equal(est.teoria[P].ideas.criba.prediccion, undefined);
  assert.equal(est.teoria[P].ideas.criba.hecha, true, 'la idea sigue hecha');
  // Analogías: terminó las tres de antes → «Ya la estudié» con la fecha de su visita. Polígonos: no terminó las cinco.
  assert.equal(est.marcadas[U], '2026-11-12');
  assert.ok(!est.marcadas[G]);
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 19 nov (etapa 7): Sentido contextual, rehecha con sus cuatro ids y otra Predice, sumó una idea (sentido-figurado).
test('Etapa 7, Sentido contextual rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'razonamiento-verbal.sentido-contextual';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: {
    acepcion: { hecha: true, prediccion: 'c' }, 'denota-connota': { hecha: true, prediccion: 'e0', prediccionDe: 'h1' },
    'palabra-precisa': { hecha: true }, 'inferir-significado': { hecha: true, prediccion: 'e1' } } } } };
  A.migrar(est);
  assert.equal(est.prediccionSC, 1);
  assert.equal(est.estudiadaSC, 1);
  assert.equal(est.teoria[U].ideas.acepcion.prediccion, undefined);
  assert.equal(est.teoria[U].ideas['inferir-significado'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas['denota-connota'].prediccion, 'e0', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las cuatro de antes');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { acepcion: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 19 nov (etapa 7): Nomenclatura inorgánica, rehecha con tres ideas de otra Predice y una idea nueva (peroxidos-hidruros).
test('Etapa 7, Nomenclatura inorgánica rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'quimica.nomenclatura-inorganica';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-13' }, teoria: { [U]: { ideas: Object.fromEntries(['estados-oxidacion', 'tres-nombres', 'arbol-funciones', 'sales', 'sales-acidas-basicas-hidratadas']
    .map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionNI, 1); assert.equal(est.estudiadaNI, 1);
  for (const i of ['estados-oxidacion', 'arbol-funciones', 'sales']) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, i);
  for (const i of ['tres-nombres', 'sales-acidas-basicas-hidratadas']) assert.equal(est.teoria[U].ideas[i].prediccion, 'c', `${i}: la misma pregunta, se queda`);
  assert.equal(est.marcadas[U], '2026-11-13');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 19 nov (etapa 7): Factorización, rehecha con sus cinco ids (cuatro con otra Predice) y una idea nueva (identidades).
test('Etapa 7, Factorización rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'algebra.factorizacion';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(['factor-comun', 'aspa-simple', 'aspa-doble', 'teorema-factor', 'mcd-mcm']
    .map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionFZ, 1); assert.equal(est.estudiadaFZ, 1);
  for (const i of ['factor-comun', 'aspa-simple', 'aspa-doble', 'teorema-factor']) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, i);
  assert.equal(est.teoria[U].ideas['mcd-mcm'].prediccion, 'c', 'la misma pregunta, se queda');
  assert.equal(est.marcadas[U], '2026-11-15');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'factor-comun': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 19 nov (etapa 7): Certezas, rehecha con sus tres ids (palomar y llaves con otros ids de opción) y tres ideas nuevas.
test('Certezas rehecha (etapa 7): predicciones viejas sin huella de palomar y llaves borradas una vez; «Ya la estudié» conservado', () => {
  const U = 'razonamiento-matematico.certezas';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-13' }, marcadas: {}, teoria: { [U]: { ideas: {
    'peor-caso': { hecha: true, prediccion: 'c' }, palomar: { hecha: true, prediccion: 'treintaiseis' }, llaves: { hecha: true, prediccion: 'cien' } } } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionCZ, 1); assert.equal(est.estudiadaCZ, 1);
  assert.equal(est.teoria[U].ideas['peor-caso'].prediccion, 'c', 'la misma pregunta y los mismos ids: se queda');
  assert.equal(est.teoria[U].ideas.palomar.prediccion, undefined);
  assert.equal(est.teoria[U].ideas.llaves.prediccion, undefined);
  assert.equal(est.teoria[U].ideas.llaves.hecha, true);
  assert.equal(est.marcadas[U], '2026-11-13', 'terminó las tres de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// Etapa 7 (19 nov): MCD y MCM conservó cuatro ids con otra Predice, sumó dos ideas y juntó la fracción continua con Euclides.
test('MCD y MCM: las predicciones viejas se vuelven a preguntar y quien terminó las cinco ideas de antes conserva «Ya la estudié»', () => {
  const U = 'aritmetica.mcd-y-mcm';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-12' }, marcadas: {}, teoria: { [U]: { ideas: {
    'mcd-cintas': { hecha: true, prediccion: 'c' }, 'mcm-coinciden': { hecha: true, prediccion: 'mcd' }, euclides: { hecha: true, prediccion: 'c' },
    'mcd-por-mcm': { hecha: true, prediccion: 'si' }, 'fraccion-continua': { hecha: true, prediccion: 'c' } } } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionMM, 1); assert.equal(est.estudiadaMM, 1);
  for (const id of ['mcd-cintas', 'mcm-coinciden', 'mcd-por-mcm', 'euclides']) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, id);
    assert.equal(est.teoria[U].ideas[id].hecha, true, id);
  }
  assert.equal(est.marcadas[U], '2026-11-12', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const nuevo = { avanceV: 1, vistas: {}, marcadas: {}, teoria: { [U]: { ideas: { 'mcd-cintas': { hecha: true, prediccion: 'c' } } } } };
  A.migrar(nuevo);
  assert.equal(nuevo.marcadas[U], undefined, 'sin terminar las de antes no gana «Ya la estudié»');
});

// 19 nov (etapa 7): Circunferencia, rehecha con sus seis ids; cinco con otra Predice y ninguna idea nueva.
test('Etapa 7, Circunferencia rehecha: predicciones viejas sin huella borradas una vez en cinco ideas; cuadrilatero-inscrito las conserva', () => {
  const U = 'geometria.circunferencia';
  const est = { avanceV: 1, teoria: { [U]: { ideas: {
    tangentes: { hecha: true, prediccion: 'c' }, inscrito: { hecha: true, prediccion: 'central', prediccionDe: 'h3' },
    'interior-exterior': { hecha: true, prediccion: 'suma' }, 'cuadrilatero-inscrito': { hecha: true, prediccion: 'c' } } } } };
  A.migrar(est);
  assert.equal(est.prediccionCI, 1);
  assert.equal(est.teoria[U].ideas.tangentes.prediccion, undefined);
  assert.equal(est.teoria[U].ideas['interior-exterior'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas.tangentes.hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas.inscrito.prediccion, 'central', 'con huella: la revisa la app');
  assert.equal(est.teoria[U].ideas['cuadrilatero-inscrito'].prediccion, 'c', 'misma pregunta y mismas opciones');
  assert.ok(!(est.marcadas || {})[U], 'sin ideas nuevas: no hace falta «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 19 nov (etapa 7): Resolución de triángulos rectángulos, rehecha con sus tres ids (dos con otra Predice) y dos ideas nuevas.
test('Etapa 7, Triángulos rectángulos rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'trigonometria.triangulos-rectangulos';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-13' }, teoria: { [U]: { ideas: {
    'un-lado-un-angulo': { hecha: true, prediccion: 'c' }, 'elevacion-depresion': { hecha: true, prediccion: 'vertical', prediccionDe: 'h1' },
    'angulo-observacion': { hecha: true, prediccion: 'crece' } } } } };
  A.migrar(est);
  assert.equal(est.prediccionTR, 1); assert.equal(est.estudiadaTR, 1);
  assert.equal(est.teoria[U].ideas['un-lado-un-angulo'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['un-lado-un-angulo'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['elevacion-depresion'].prediccion, 'vertical', 'con huella: la revisa la app');
  assert.equal(est.teoria[U].ideas['angulo-observacion'].prediccion, 'crece', 'misma pregunta y mismas opciones');
  assert.equal(est.marcadas[U], '2026-11-13', 'terminó las tres de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const nuevo = { avanceV: 1, teoria: { [U]: { ideas: { 'un-lado-un-angulo': { hecha: true } } } } };
  A.migrar(nuevo);
  assert.ok(!(nuevo.marcadas || {})[U], 'sin terminar las de antes no gana «Ya la estudié»');
});

// 19 nov (etapa 8): Conectores, rehecha con sus tres ids y otra Predice, sumó dos ideas (causa-consecuencia y varios-espacios).
test('Etapa 8, Conectores rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-verbal.conectores';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: {
    'relacion-primero': { hecha: true, prediccion: 'c' }, clases: { hecha: true, prediccion: 'e0', prediccionDe: 'h1' }, locuciones: { hecha: true, prediccion: 'e1' } } } } };
  A.migrar(est);
  assert.equal(est.prediccionCN, 1);
  assert.equal(est.estudiadaCN, 1);
  assert.equal(est.teoria[U].ideas['relacion-primero'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas.locuciones.prediccion, undefined);
  assert.equal(est.teoria[U].ideas.clases.prediccion, 'e0', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las tres de antes');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'relacion-primero': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 19 nov (etapa 8): Ecuaciones polinomiales, rehecha con sus seis ids y otra Predice en cada uno; no sumó ideas.
test('Etapa 8, Ecuaciones polinomiales rehecha: predicciones viejas sin huella borradas una sola vez; las hechas siguen hechas', () => {
  const U = 'algebra.ecuaciones-polinomiales';
  const IDS = ['grado-raices', 'viete', 'raices-racionales', 'conjugadas', 'cambio-de-variable', 'binomica'];
  const est = { avanceV: 1, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionEP, 1);
  for (const i of IDS) { assert.equal(est.teoria[U].ideas[i].prediccion, undefined, i); assert.equal(est.teoria[U].ideas[i].hecha, true, i); }
  const conHuella = { avanceV: 1, teoria: { [U]: { ideas: { viete: { prediccion: 'c', prediccionDe: 'x' } } } } };
  A.migrar(conHuella);
  assert.equal(conHuella.teoria[U].ideas.viete.prediccion, 'c', 'con huella la revisa la app');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 20 nov (etapa 8): Mol y composición, rehecha con dos ideas de otra Predice y una idea nueva (formula-empirica-molecular).
test('Etapa 8, Mol y composición rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'quimica.mol-y-composicion';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-12' }, teoria: { [U]: { ideas: Object.fromEntries(['masa-atomica-promedio', 'mol-masa-molar', 'relaciones-en-formula', 'composicion-formula-empirica', 'leyes-ponderales']
    .map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionMC, 1); assert.equal(est.estudiadaMC, 1);
  for (const i of ['masa-atomica-promedio', 'mol-masa-molar']) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, i);
  for (const i of ['relaciones-en-formula', 'composicion-formula-empirica', 'leyes-ponderales']) assert.equal(est.teoria[U].ideas[i].prediccion, 'c', `${i}: la misma pregunta, se queda`);
  assert.equal(est.marcadas[U], '2026-11-12');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'mol-masa-molar': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 26 nov (etapa 9): Reacciones y balance, rehecha con tres ideas de otra Predice y una idea nueva (cambio-eo).
test('Etapa 9, Reacciones y balance rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'quimica.reacciones-y-balance';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-12' }, teoria: { [U]: { ideas: Object.fromEntries(['indicios', 'clasificar', 'tanteo', 'oxida-reduce', 'ion-electron']
    .map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionRQ, 1); assert.equal(est.estudiadaRQ, 1);
  for (const i of ['indicios', 'clasificar', 'ion-electron']) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, i);
  for (const i of ['tanteo', 'oxida-reduce']) assert.equal(est.teoria[U].ideas[i].prediccion, 'c', `${i}: la misma pregunta, se queda`);
  assert.equal(est.marcadas[U], '2026-11-12');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { tanteo: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 1 dic (etapa 10): Estequiometría, rehecha con una idea de otra Predice y dos ideas nuevas (razon-molar y exceso).
test('Etapa 10, Estequiometría rehecha: la predicción vieja del limitante se borra una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'quimica.estequiometria', ids = ['via-de-los-moles', 'reactivo-limitante', 'pureza-rendimiento', 'masa-equivalente'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionEQ, 1); assert.equal(est.estudiadaEQ, 1);
  assert.equal(est.teoria[U].ideas['reactivo-limitante'].prediccion, undefined);
  for (const i of ['via-de-los-moles', 'pureza-rendimiento', 'masa-equivalente']) assert.equal(est.teoria[U].ideas[i].prediccion, 'c', `${i}: la misma pregunta, se queda`);
  assert.equal(est.marcadas[U], '2026-11-20');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'via-de-los-moles': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 1 dic (etapa 11): Estado gaseoso, rehecha con cuatro ideas de otra Predice y una idea nueva (presion-temperatura).
test('Etapa 11, Estado gaseoso rehecha: las predicciones viejas que cambiaron se borran una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'quimica.gases', ids = ['una-condicion', 'ecuacion-estado', 'presiones-parciales', 'graham', 'gas-de-reaccion'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-21' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionGS, 1); assert.equal(est.estudiadaGS, 1);
  for (const i of ['una-condicion', 'ecuacion-estado', 'graham', 'gas-de-reaccion']) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, i);
  assert.equal(est.teoria[U].ideas['presiones-parciales'].prediccion, 'c', 'la misma pregunta, se queda');
  assert.equal(est.marcadas[U], '2026-11-21');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { graham: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 19 nov (etapa 8): Números racionales conservó sus cinco ids con otra Predice y sumó del-resto.
test('Etapa 8, Números racionales rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'aritmetica.numeros-racionales';
  const ids = ['equivalentes', 'orden-recta', 'exacto-periodico', 'generatriz', 'otras-bases'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, marcadas: {}, teoria: { [U]: { ideas: Object.fromEntries(ids.map(id => [id, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.generatriz.prediccionDe = 'h9';
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionNR, 1); assert.equal(est.estudiadaNR, 1);
  for (const id of ids.filter(i => i !== 'generatriz')) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, id);
    assert.equal(est.teoria[U].ideas[id].hecha, true, id);
  }
  assert.equal(est.teoria[U].ideas.generatriz.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const nuevo = { avanceV: 1, vistas: {}, marcadas: {}, teoria: { [U]: { ideas: { equivalentes: { hecha: true, prediccion: 'c' } } } } };
  A.migrar(nuevo);
  assert.equal(nuevo.marcadas[U], undefined, 'sin terminar las de antes no gana «Ya la estudié»');
});

// 26 nov (etapa 9): Potenciación y radicación conservó cuatro ids (tres con otra Predice) y sumó dos ideas.
test('Etapa 9, Potenciación y radicación rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'aritmetica.potenciacion-y-radicacion';
  const ids = ['perfectos', 'exclusion', 'raiz-entera', 'aproximadas'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, marcadas: {}, teoria: { [U]: { ideas: Object.fromEntries(ids.map(id => [id, { hecha: true, prediccion: 'c' }])) } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionPR, 1); assert.equal(est.estudiadaPR, 1);
  for (const id of ['perfectos', 'exclusion', 'raiz-entera']) assert.equal(est.teoria[U].ideas[id].prediccion, undefined, id);
  assert.equal(est.teoria[U].ideas.aproximadas.prediccion, 'c', 'la misma pregunta y los mismos ids: se queda');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { perfectos: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
});

// 19 nov (etapa 8): Razonamiento inductivo, rehecha con dos ids y sus predicciones de siempre, una idea menos y cuatro nuevas.
test('Razonamiento inductivo rehecha (etapa 8): las predicciones se quedan y quien terminó las tres de antes conserva «Ya la estudié»', () => {
  const U = 'razonamiento-matematico.razonamiento-inductivo';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, marcadas: {}, teoria: { [U]: { ideas: {
    'figuras-que-crecen': { hecha: true, prediccion: 'c' }, 'tres-casos-no-prueban': { hecha: true, prediccion: 'doble' }, 'impares-y-cuadrados': { hecha: true, prediccion: 'c' } } } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionRI, 1); assert.equal(est.estudiadaRI, 1);
  assert.equal(est.teoria[U].ideas['figuras-que-crecen'].prediccion, 'c', 'la misma pregunta y los mismos ids: se queda');
  assert.equal(est.teoria[U].ideas['tres-casos-no-prueban'].prediccion, 'doble');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las tres de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'figuras-que-crecen': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 19 nov (etapa 8): Ángulos en posición normal, rehecha con sus cuatro ids (tres con otra Predice) y una idea nueva.
test('Etapa 8, Ángulos en posición normal rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'trigonometria.angulos-en-posicion-normal';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: {
    'razones-coordenadas': { hecha: true, prediccion: 'doble' }, 'signos-cuadrante': { hecha: true, prediccion: 'c' },
    cuadrantales: { hecha: true, prediccion: 'cero', prediccionDe: 'h1' }, 'coterminales-negativos': { hecha: true, prediccion: 'igual' } } } } };
  A.migrar(est);
  assert.equal(est.prediccionPN, 1); assert.equal(est.estudiadaPN, 1);
  assert.equal(est.teoria[U].ideas['razones-coordenadas'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['coterminales-negativos'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['razones-coordenadas'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['signos-cuadrante'].prediccion, 'c', 'misma pregunta y mismos ids: se queda');
  assert.equal(est.teoria[U].ideas.cuadrantales.prediccion, 'cero', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const nuevo = { avanceV: 1, teoria: { [U]: { ideas: { 'razones-coordenadas': { hecha: true } } } } };
  A.migrar(nuevo);
  assert.ok(!(nuevo.marcadas || {})[U], 'sin terminar las de antes no gana «Ya la estudié»');
});

// 19 nov (etapa 8): Proporcionalidad y semejanza, rehecha con sus cinco ids (cuatro con otra Predice) y una idea nueva.
test('Etapa 8, Proporcionalidad rehecha: predicciones viejas sin huella borradas una vez en cuatro ideas; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'geometria.proporcionalidad-y-semejanza';
  const ideas = Object.fromEntries(['thales', 'bisectriz', 'ceva-menelao', 'semejanza', 'area-y-escala'].map(i => [i, { hecha: true, prediccion: 'c' }]));
  ideas.semejanza.prediccionDe = 'h1';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-12' }, teoria: { [U]: { ideas } } };
  A.migrar(est);
  assert.equal(est.prediccionPS, 1); assert.equal(est.estudiadaPS, 1);
  for (const id of ['thales', 'bisectriz', 'area-y-escala']) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, id);
    assert.equal(est.teoria[U].ideas[id].hecha, true, id);
  }
  assert.equal(est.teoria[U].ideas.semejanza.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.teoria[U].ideas['ceva-menelao'].prediccion, 'c', 'misma pregunta y mismas opciones');
  assert.ok(est.marcadas[U], 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const nuevo = { avanceV: 1, vistas: {}, marcadas: {}, teoria: { [U]: { ideas: { thales: { hecha: true, prediccion: 'c' } } } } };
  A.migrar(nuevo);
  assert.equal(nuevo.marcadas[U], undefined, 'sin terminar las de antes no gana «Ya la estudié»');
});

// 26 nov (etapa 9): Reducción al primer cuadrante, rehecha con tres ids (otra Predice), una idea menos y dos nuevas.
test('Etapa 9, Reducción rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'trigonometria.reduccion-al-primer-cuadrante';
  const antes = ['angulo-referencia', 'cofuncion', 'mayores-negativos', 'suplementarios-vuelta'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.cofuncion.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionRP, 1); assert.equal(est.estudiadaRP, 1);
  assert.equal(est.teoria[U].ideas['angulo-referencia'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['mayores-negativos'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas['angulo-referencia'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas.cofuncion.prediccion, 'c', 'con huella: la revisa la app');
  assert.ok(est.marcadas[U], 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const nuevo = { avanceV: 1, teoria: { [U]: { ideas: { 'angulo-referencia': { hecha: true } } } } };
  A.migrar(nuevo);
  assert.ok(!(nuevo.marcadas || {})[U], 'sin terminar las de antes no gana «Ya la estudié»');
});

// 26 nov (etapa 9): Binomio de Newton conservó sus cuatro ids con otra Predice y sumó termino-buscado y suma-coeficientes.
test('Etapa 9, Binomio de Newton rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'algebra.binomio-de-newton';
  const ids = ['pascal-elecciones', 'termino-general', 'exponente-no-natural', 'potencia-trinomio'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, marcadas: {}, teoria: { [U]: { ideas: Object.fromEntries(ids.map(id => [id, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['termino-general'].prediccionDe = 'h1';
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionBN, 1); assert.equal(est.estudiadaBN, 1);
  for (const id of ids.filter(i => i !== 'termino-general')) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, id);
    assert.equal(est.teoria[U].ideas[id].hecha, true, id);
  }
  assert.equal(est.teoria[U].ideas['termino-general'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const nuevo = { avanceV: 1, vistas: {}, marcadas: {}, teoria: { [U]: { ideas: { 'pascal-elecciones': { hecha: true, prediccion: 'c' } } } } };
  A.migrar(nuevo);
  assert.equal(nuevo.marcadas[U], undefined, 'sin terminar las de antes no gana «Ya la estudié»');
});

// 26 nov (etapa 9): Cohesión y coherencia, rehecha con sus cuatro ids y otra Predice en cada uno; sumó incluir.
test('Etapa 9, Cohesión y coherencia rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'razonamiento-verbal.cohesion-y-coherencia';
  const IDS = ['referente', 'repetir-sustituir-callar', 'conocido-y-nuevo', 'no-contradiccion'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.referente.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionCH, 1);
  assert.equal(est.estudiadaCH, 1);
  assert.equal(est.teoria[U].ideas['no-contradiccion'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas['conocido-y-nuevo'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas.referente.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las cuatro de antes');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { referente: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 3 dic (etapa 12): El texto y sus tipos, rehecha con sus tres ids y otra Predice en cada uno; sumó explicar-o-defender y tipo-dominante.
test('Etapa 12, El texto y sus tipos rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-verbal.tipologia-textual';
  const IDS = ['proposito', 'normas-textualidad', 'niveles'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.niveles.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionTT, 1);
  assert.equal(est.estudiadaTT, 1);
  assert.equal(est.teoria[U].ideas.proposito.prediccion, undefined);
  assert.equal(est.teoria[U].ideas['normas-textualidad'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas.niveles.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las tres de antes');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { proposito: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 2 dic (etapa 11): Eliminación de oraciones, rehecha con sus tres ids y otra Predice en cada uno; sumó tapar-y-releer y sin-criterio.
test('Etapa 11, Eliminación de oraciones rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-verbal.eliminacion-de-oraciones';
  const IDS = ['redundancia', 'impertinencia', 'incompatibilidad'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.impertinencia.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionEO, 1);
  assert.equal(est.estudiadaEO, 1);
  assert.equal(est.teoria[U].ideas.redundancia.prediccion, undefined);
  assert.equal(est.teoria[U].ideas.incompatibilidad.prediccion, undefined);
  assert.equal(est.teoria[U].ideas.impertinencia.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las tres de antes');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { redundancia: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 1 dic (etapa 10): Plan de redacción, rehecha con sus tres ids y otra Predice en cada uno; sumó cierre y descartar-ordenes.
test('Etapa 10, Plan de redacción rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-verbal.plan-de-redaccion';
  const IDS = ['abre-y-retoma', 'tiempo-y-causa', 'analizar-comparar'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['tiempo-y-causa'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionPL, 1);
  assert.equal(est.estudiadaPL, 1);
  assert.equal(est.teoria[U].ideas['abre-y-retoma'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas['analizar-comparar'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas['tiempo-y-causa'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las tres de antes');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'abre-y-retoma': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 26 nov (etapa 9): Arreglos numéricos, rehecha: vertices-dos-veces con otra Predice; reparto-parejo y suma-magica la conservan.
test('Etapa 9, Arreglos numéricos rehecha: la predicción vieja de vertices-dos-veces se borra una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-matematico.arreglos-numericos';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: {
    'suma-magica': { hecha: true, prediccion: 'c' }, 'vertices-dos-veces': { hecha: true, prediccion: 'tope' }, 'reparto-parejo': { hecha: true, prediccion: 'si' } } } } };
  A.migrar(est);
  assert.equal(est.prediccionAR2, 1); assert.equal(est.estudiadaAR2, 1);
  assert.equal(est.teoria[U].ideas['vertices-dos-veces'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['vertices-dos-veces'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['suma-magica'].prediccion, 'c', 'misma pregunta y mismos ids: se queda');
  assert.equal(est.teoria[U].ideas['reparto-parejo'].prediccion, 'si');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las tres de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'suma-magica': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
});

// 26 nov (etapa 9): Puntos notables, rehecha: baricentro y euler con otra Predice; centros se fue y entraron cuatro ideas.
test('Etapa 9, Puntos notables rehecha: predicciones viejas de baricentro y euler borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'geometria.puntos-notables';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: {
    baricentro: { hecha: true, prediccion: 'c' }, centros: { hecha: true, prediccion: 'c' }, euler: { hecha: true, prediccion: 'c', prediccionDe: 'h1' } } } } };
  A.migrar(est);
  assert.equal(est.prediccionPNT, 1); assert.equal(est.estudiadaPNT, 1);
  assert.equal(est.teoria[U].ideas.baricentro.prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.baricentro.hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas.euler.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las tres de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { baricentro: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
});

// 1 dic (etapa 10): Sucesiones y series conservó sus cinco ids con otra Predice y sumó sumas-notables.
test('Etapa 10, Sucesiones y series rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'aritmetica.sucesiones-y-series';
  const ids = ['progresion-aritmetica', 'suma-rectangulo', 'progresion-geometrica', 'diferencias', 'suma-infinita'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, marcadas: {}, teoria: { [U]: { ideas: Object.fromEntries(ids.map(id => [id, { hecha: true, prediccion: 'c' }])) } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionSS, 1); assert.equal(est.estudiadaSS, 1);
  for (const id of ids) assert.equal(est.teoria[U].ideas[id].prediccion, undefined, id);
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { diferencias: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
});

// Etapa 10 (1 dic): Ecuaciones de primer y segundo grado conservó sus cinco ids y sus Predice, y sumó completar-cuadrado.
test('Ecuaciones de primer y segundo grado rehecha (etapa 10): ninguna predicción se borra; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'algebra.ecuaciones-lineales-y-cuadraticas';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: Object.fromEntries(['balanza', 'dividir-entre-x', 'discriminante', 'suma-producto', 'planteo']
    .map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.estudiadaLC, 1);
  for (const i of ['balanza', 'dividir-entre-x', 'discriminante', 'suma-producto', 'planteo']) assert.equal(est.teoria[U].ideas[i].prediccion, 'c', `${i}: la misma pregunta, se queda`);
  assert.equal(est.marcadas[U], '2026-11-14');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { balanza: { hecha: true, prediccion: 'c' } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le queda por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 1 dic (etapa 10): Circunferencia trigonométrica conservó sus cinco ids con otra Predice y sumó areas-ct.
test('Etapa 10, Circunferencia trigonométrica rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'trigonometria.circunferencia-trigonometrica';
  const ids = ['arcos-reales', 'lineas-seno-coseno', 'lineas-tangente-cotangente', 'lineas-secante-cosecante', 'variacion-cuadrantes'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, marcadas: {}, teoria: { [U]: { ideas: Object.fromEntries(ids.map(id => [id, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['lineas-seno-coseno'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionCT, 1); assert.equal(est.estudiadaCT, 1);
  assert.equal(est.teoria[U].ideas['arcos-reales'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['arcos-reales'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['lineas-seno-coseno'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const nuevo = { avanceV: 1, vistas: {}, marcadas: {}, teoria: { [U]: { ideas: { 'arcos-reales': { hecha: true, prediccion: 'c' } } } } };
  A.migrar(nuevo);
  assert.ok(!(nuevo.marcadas || {})[U], 'sin terminar las de antes no gana «Ya la estudié»');
});

// 2 dic (etapa 11): Polígonos regulares, rehecha: cuatro ids con otra Predice y apotema-y-area nueva.
test('Etapa 11, Polígonos regulares rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'geometria.poligonos-regulares';
  const antes = ['central-y-apotema', 'inscritos-notables', 'dos-n-lados', 'seccion-aurea'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['dos-n-lados'].prediccionDe = 'huella';
  A.migrar(est);
  assert.equal(est.prediccionPRG, 1); assert.equal(est.estudiadaPRG, 1);
  for (const id of ['central-y-apotema', 'inscritos-notables', 'seccion-aurea']) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.teoria[U].ideas['dos-n-lados'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'central-y-apotema': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
});

// 1 dic (etapa 10): Relaciones métricas, rehecha con sus seis ids y otra Predice en cada uno; no sumó ideas.
test('Etapa 10, Relaciones métricas rehecha: las seis predicciones viejas sin huella se borran una vez; las ideas siguen hechas', () => {
  const U = 'geometria.relaciones-metricas';
  const ideas = ['triangulo-rectangulo', 'euclides', 'stewart', 'heron', 'potencia', 'ptolomeo'];
  const est = { avanceV: 1, teoria: { [U]: { ideas: Object.fromEntries(ideas.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.heron.prediccionDe = 'huella';
  A.migrar(est);
  assert.equal(est.prediccionRMT, 1);
  for (const i of ideas.filter(x => x !== 'heron')) {
    assert.equal(est.teoria[U].ideas[i].prediccion, undefined, `${i}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[i].hecha, true, `${i}: sigue hecha`);
  }
  assert.equal(est.teoria[U].ideas.heron.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 1 dic (etapa 10): Planteo de ecuaciones, rehecha: traducir, edades y cuadratica con otra Predice; se fue cabezas-y-patas.
test('Etapa 10, Planteo de ecuaciones rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'razonamiento-matematico.planteo-de-ecuaciones';
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: {
    traducir: { hecha: true, prediccion: 'c' }, edades: { hecha: true, prediccion: 'resta' }, cuadratica: { hecha: true, prediccion: 'c' }, 'cabezas-y-patas': { hecha: true, prediccion: 'c' } } } } };
  A.migrar(est);
  assert.equal(est.prediccionPE, 1); assert.equal(est.estudiadaPE, 1);
  for (const id of ['traducir', 'edades', 'cuadratica']) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { traducir: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
});

// 3 dic (etapa 13): Magnitudes proporcionales y reparto, rehecha: compuesta y reparto con otra Predice; entran directa,
// inversa, varias e inverso-compuesto; se van directa-inversa y compania.
test('Etapa 13, Magnitudes proporcionales rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'aritmetica.magnitudes-proporcionales';
  const antes = ['directa-inversa', 'compuesta', 'reparto', 'compania'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionMP, 1); assert.equal(est.estudiadaMP, 1);
  for (const id of ['compuesta', 'reparto']) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { reparto: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
});

// 3 dic (etapa 12): Razones y proporciones, rehecha: cuatro ideas con otra Predice; entran partes y cambios.
test('Etapa 12, Razones y proporciones rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'aritmetica.razones-y-proporciones';
  const antes = ['restar-dividir', 'proporcion', 'medias', 'serie'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionRZ, 1); assert.equal(est.estudiadaRZ, 1);
  for (const id of antes) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { medias: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
});

// 1 dic (etapa 11): Razonamiento numérico, rehecha: cuatro ideas con otra Predice; se fueron edades y moviles.
test('Etapa 11, Razonamiento numérico rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las seis', () => {
  const U = 'aritmetica.razonamiento-numerico';
  const antes = ['falsa-suposicion', 'regresivo', 'edades', 'moviles', 'criptoaritmetica', 'suficiencia'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionRN, 1); assert.equal(est.estudiadaRN, 1);
  for (const id of ['falsa-suposicion', 'regresivo', 'criptoaritmetica', 'suficiencia']) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las seis de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { regresivo: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las seis: le quedan por hacer');
});

// 1 dic (etapa 11): Movimiento armónico simple, rehecha: cinco ideas con otra Predice y `resorte-vertical` nueva.
test('Etapa 11, Movimiento armónico simple rehecho: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'fisica.oscilaciones';
  const antes = ['aceleracion-al-centro', 'graficas-mas', 'periodo-resorte', 'pendulo', 'energia-mas'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionOS, 1); assert.equal(est.estudiadaOS, 1);
  for (const id of antes) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { pendulo: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
});

// Etapa 11 (1 dic): Inecuaciones conservó sus cuatro ids, cambió el distractor `pm` de cuadraticas y sumó sistemas.
test('Inecuaciones rehecha (etapa 11): solo la predicción de cuadraticas sin huella se borra; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'algebra.inecuaciones', antes = ['lineales', 'cuadraticas', 'puntos-criticos', 'fraccionarias'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.estudiadaIN, 1);
  assert.equal(est.teoria[U].ideas.cuadraticas.prediccion, undefined, 'cuadraticas: se vuelve a preguntar');
  for (const i of ['lineales', 'puntos-criticos', 'fraccionarias']) assert.equal(est.teoria[U].ideas[i].prediccion, 'c', `${i}: la misma pregunta, se queda`);
  assert.equal(est.marcadas[U], '2026-11-14');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { lineales: { hecha: true, prediccion: 'c' } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 1 dic (etapa 11): Funciones trigonométricas conservó sus cinco ids con otra Predice y sumó rango-tramo.
test('Etapa 11, Funciones trigonométricas rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'trigonometria.funciones-trigonometricas';
  const ids = ['altura-desenrollada', 'amplitud-periodo', 'tangente-ramas', 'secante-copas', 'periodo-general'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-25' }, marcadas: {}, teoria: { [U]: { ideas: Object.fromEntries(ids.map(id => [id, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['tangente-ramas'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionFT, 1); assert.equal(est.estudiadaFT, 1);
  assert.equal(est.teoria[U].ideas['periodo-general'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['periodo-general'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['tangente-ramas'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-25', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const nuevo = { avanceV: 1, vistas: {}, marcadas: {}, teoria: { [U]: { ideas: { 'altura-desenrollada': { hecha: true, prediccion: 'c' } } } } };
  A.migrar(nuevo);
  assert.ok(!(nuevo.marcadas || {})[U], 'sin terminar las de antes no gana «Ya la estudié»');
});

// 2 dic (etapa 11): Máximos y mínimos, rehecha: precio-que-mas-recauda y reflejo con otra Predice; se fueron
// minimo-personas y regiones-con-rectas.
test('Etapa 11, Máximos y mínimos rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'razonamiento-matematico.maximos-y-minimos';
  const antes = ['minimo-personas', 'precio-que-mas-recauda', 'regiones-con-rectas', 'reflejo'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionMX, 1); assert.equal(est.estudiadaMX, 1);
  for (const id of ['precio-que-mas-recauda', 'reflejo']) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { reflejo: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
});

// 3 dic (etapa 12): Funciones trigonométricas inversas conservó sus cinco ids con otra Predice y sumó arcotangente.
test('Etapa 12, Funciones trigonométricas inversas rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'trigonometria.funciones-trigonometricas-inversas';
  const ids = ['rama-arcoseno', 'tres-ramas', 'componer', 'grafica-reflejo', 'otras-tres'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, marcadas: {}, teoria: { [U]: { ideas: Object.fromEntries(ids.map(id => [id, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.componer.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionFI, 1); assert.equal(est.estudiadaFI, 1);
  assert.equal(est.teoria[U].ideas['rama-arcoseno'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['rama-arcoseno'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas.componer.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const nuevo = { avanceV: 1, vistas: {}, marcadas: {}, teoria: { [U]: { ideas: { 'tres-ramas': { hecha: true, prediccion: 'c' } } } } };
  A.migrar(nuevo);
  assert.ok(!(nuevo.marcadas || {})[U], 'sin terminar las de antes no gana «Ya la estudié»');
});

// 3 dic (etapa 13): Ecuaciones trigonométricas, rehecha: cuatro ideas con otra Predice, sale sistemas, entran dos.
test('Etapa 13, Ecuaciones trigonométricas rehecha: las predicciones viejas se borran una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'trigonometria.ecuaciones-trigonometricas', ids = ['cortes-recta', 'solucion-general', 'extremos', 'factorizar', 'sistemas'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-22' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionET, 1); assert.equal(est.estudiadaET, 1);
  for (const i of ids.slice(0, 4)) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, i);
  assert.equal(est.marcadas[U], '2026-11-22', 'terminó las cinco de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { extremos: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 3 dic (etapa 12): Líquidos y sólidos, rehecha con cinco Predice que cambian y una idea nueva (cristales).
test('Etapa 12, Líquidos y sólidos rehecha: las predicciones viejas se borran una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'quimica.liquidos-y-solidos', ids = ['orden-y-libertad', 'capilaridad', 'presion-vapor', 'diagrama-fases', 'gas-humedo'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-21' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionLS, 1); assert.equal(est.estudiadaLS, 1);
  for (const i of ids) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, i);
  assert.equal(est.marcadas[U], '2026-11-21');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { capilaridad: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 3 dic (etapa 12): Valor absoluto y radicales, rehecha: distancia y casos-absoluto con otra Predice; las de radicales se
// conservan, y entra inecuacion-absoluto.
test('Etapa 12, Valor absoluto y radicales rehecha: dos predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'algebra.valor-absoluto-y-radicales';
  const antes = ['distancia', 'casos-absoluto', 'radical-ecuacion', 'radical-inecuacion'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionVA, 1); assert.equal(est.estudiadaVA, 1);
  for (const id of ['distancia', 'casos-absoluto']) assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice`);
  for (const id of ['radical-ecuacion', 'radical-inecuacion']) assert.equal(est.teoria[U].ideas[id].prediccion, 'c', `${id}: la misma Predice`);
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { distancia: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
});

// 3 dic (etapa 12): Áreas poligonales, rehecha: cinco ids con otra Predice, sin ideas nuevas.
test('Etapa 12, Áreas poligonales rehecha: predicciones viejas borradas una vez; «Ya la estudié» no se toca', () => {
  const U = 'geometria.areas-poligonales';
  const ids = ['area-del-triangulo', 'razon-de-areas', 'paralelogramos-y-rombos', 'trapecios-y-trapezoides', 'relaciones-cuadrilateros'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, marcadas: { [U]: '2026-11-16' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['razon-de-areas'].prediccionDe = 'huella';
  A.migrar(est);
  assert.equal(est.prediccionAPO, 1);
  for (const id of ids.filter(x => x !== 'razon-de-areas')) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.teoria[U].ideas['razon-de-areas'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-16', '«Ya la estudié» no se toca');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 3 dic (etapa 12): Fluidos, rehecha: cinco ids con otra Predice, tension-superficial fuera (pasó a Química) y presion nueva.
test('Etapa 12, Fluidos rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las seis de antes', () => {
  const U = 'fisica.fluidos';
  const antes = ['presion-profundidad', 'vasos-comunicantes', 'prensa-hidraulica', 'empuje', 'tension-superficial', 'bernoulli'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionFL, 1); assert.equal(est.estudiadaFL, 1);
  for (const id of antes.filter(i => i !== 'tension-superficial')) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.ok(est.marcadas[U], 'terminó las seis de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { empuje: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las seis: le quedan por hacer');
});

// 3 dic (etapa 12): Cortes, pesadas y balanzas conservó cuatro ids con otra Predice y sumó apilar y sacar-una-cantidad.
test('Etapa 12, Cortes, pesadas y balanzas rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'razonamiento-matematico.cortes-y-pesadas';
  const antes = ['cortes', 'sustituir', 'pesas-en-dos-platillos', 'minimo-de-pesadas'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-18' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionCP, 1); assert.equal(est.estudiadaCP, 1);
  for (const id of antes) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-18', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { cortes: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
});

// 3 dic (etapa 13): Soluciones y coloides conservó sus cinco ids con otra Predice y sumó porcentajes.
test('Etapa 13, Soluciones y coloides rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'quimica.soluciones';
  const ids = ['sistemas-dispersos', 'curva-solubilidad', 'concentracion', 'diluir-y-retirar', 'estequiometria-solucion'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, marcadas: {}, teoria: { [U]: { ideas: Object.fromEntries(ids.map(id => [id, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.concentracion.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionSL, 1); assert.equal(est.estudiadaSL, 1);
  assert.equal(est.teoria[U].ideas['sistemas-dispersos'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['sistemas-dispersos'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas.concentracion.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { concentracion: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
});

// 3 dic (etapa 13): Sistemas de ecuaciones, rehecha: sus cinco ids con otra Predice y una idea nueva (reduccion).
test('Etapa 13, Sistemas de ecuaciones rehecha: las predicciones viejas se borran una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'algebra.sistemas-de-ecuaciones', ids = ['dos-rectas', 'gauss', 'cramer', 'rouche', 'no-lineal'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionSE, 1); assert.equal(est.estudiadaSE, 1);
  for (const i of ids) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, `${i}: otra Predice`);
  assert.equal(est.teoria[U].ideas.cramer.hecha, true, 'la idea sigue hecha');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { gauss: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
});

// 3 dic (etapa 13): Temperatura y calor, rehecha: sus seis ids en otro orden, los seis con otra Predice, sin ideas nuevas.
test('Etapa 13, Temperatura y calor rehecha: predicciones viejas borradas una vez; «Ya la estudié» no se toca', () => {
  const U = 'fisica.temperatura-y-calor';
  const ids = ['escalas', 'dilatacion', 'calor-especifico', 'cambio-de-fase', 'equilibrio-mezcla', 'transferencia'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, marcadas: { [U]: '2026-11-16' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.escalas.prediccionDe = 'huella';
  A.migrar(est);
  assert.equal(est.prediccionTC, 1);
  for (const id of ids.filter(x => x !== 'escalas')) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.teoria[U].ideas.escalas.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-16', '«Ya la estudié» no se toca');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 3 dic (etapa 13): Elementos recreativos conservó domino, dados y cerillas con otra Predice y sumó tres ideas.
test('Etapa 13, Elementos recreativos rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-matematico.juegos-recreativos';
  const antes = ['domino', 'dados', 'cerillas'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-18' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'b' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionJR, 1); assert.equal(est.estudiadaJR, 1);
  for (const id of antes) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-18', 'terminó las tres de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { domino: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
});

// 3 dic (etapa 13): Longitud y áreas circulares, rehecha: cinco ids con otra Predice, sin ideas nuevas.
test('Etapa 13, Longitud y áreas circulares rehecha: predicciones viejas borradas una vez; «Ya la estudié» no se toca', () => {
  const U = 'geometria.longitud-y-areas-circulares';
  const ids = ['pi', 'area-del-circulo', 'arco-y-sector', 'segmento-y-corona', 'trapecio-circular-y-lunulas'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, marcadas: { [U]: '2026-11-16' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['arco-y-sector'].prediccionDe = 'huella';
  A.migrar(est);
  assert.equal(est.prediccionLAC, 1);
  for (const id of ids.filter(x => x !== 'arco-y-sector')) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.teoria[U].ideas['arco-y-sector'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-16', '«Ya la estudié» no se toca');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 3 dic (etapa 13): Resumen y síntesis, rehecha con sus tres ids y otra Predice en cada uno; sumó suprimir y relaciones.
test('Etapa 13, Resumen y síntesis rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-verbal.resumen-y-sintesis';
  const IDS = ['alcance', 'parafrasis', 'sintesis'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.sintesis.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionRS, 1);
  assert.equal(est.estudiadaRS, 1);
  assert.equal(est.teoria[U].ideas.alcance.prediccion, undefined);
  assert.equal(est.teoria[U].ideas.parafrasis.prediccion, undefined);
  assert.equal(est.teoria[U].ideas.sintesis.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las tres de antes');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { alcance: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 22 dic (tanda B1): Estadística, rehecha: las seis ideas de antes con otra Predice, sin ideas nuevas.
test('Tanda B1, Estadística rehecha: predicciones viejas borradas una vez; lo hecho y las mesas se conservan', () => {
  const U = 'aritmetica.estadistica';
  const antes = ['tabla-frecuencias', 'graficos', 'centrales', 'ponderada', 'cuartiles', 'dispersion'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionED, 1);
  for (const id of antes) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 23 dic (tanda B3): Recta en el plano, rehecha: conserva sus seis ids; dos traen otra Predice.
test('Tanda B3, Recta en el plano rehecha: solo se borran las dos predicciones que cambiaron, una vez', () => {
  const U = 'trigonometria.recta-en-el-plano';
  const seis = ['distancia', 'division', 'baricentro-area', 'pendiente', 'ecuaciones', 'paralelas-perpendiculares'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(seis.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionRPL, 1);
  for (const id of seis) {
    assert.equal(est.teoria[U].ideas[id].prediccion, ['pendiente', 'paralelas-perpendiculares'].includes(id) ? undefined : 'c', id);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(A.migrar(est), false, 'una sola vez');
});

test('Tanda B3, Coordenadas polares y complejos rehecha: solo se borra la predicción de las potencias, una vez', () => {
  const U = 'trigonometria.coordenadas-polares-y-complejos';
  const cinco = ['polar-punto', 'argumento', 'multiplicar', 'de-moivre', 'exponencial'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(cinco.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionCPC, 1);
  for (const id of cinco) {
    assert.equal(est.teoria[U].ideas[id].prediccion, id === 'de-moivre' ? undefined : 'c', id);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 23 dic (tanda B3): Ondas electromagnéticas: solo todas-a-c cambia de Predice.
test('Tanda B3, Ondas electromagnéticas rehecha: se vuelve a preguntar solo todas-a-c; lo hecho se conserva', () => {
  const U = 'fisica.ondas-electromagneticas';
  const antes = ['campos-cruzados', 'todas-a-c', 'espectro', 'cambio-de-medio'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionOEM, 1);
  for (const id of antes) {
    assert.equal(est.teoria[U].ideas[id].prediccion, id === 'todas-a-c' ? undefined : 'c', id);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 23 dic (tanda B3): Biomoléculas, rehecha: tres ideas con otra Predice; péptidos y productos naturales conservan la suya.
test('Tanda B3, Biomoléculas rehecha: se borran una vez las tres predicciones que cambiaron; lo demás se conserva', () => {
  const U = 'quimica.biomoleculas-y-productos-naturales';
  const cambian = ['unir-azucares', 'grasas-trigliceridos', 'vitaminas-solubilidad'], siguen = ['peptidos-plegado', 'productos-naturales'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries([...cambian, ...siguen].map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionBM, 1);
  for (const id of cambian) assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
  for (const id of siguen) assert.equal(est.teoria[U].ideas[id].prediccion, 'c', `${id}: misma Predice, se conserva`);
  for (const id of [...cambian, ...siguen]) assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 24 dic (ampliación): Biomoléculas suma dos ideas (niveles de la proteína y ácidos nucleicos) sin tocar las cinco de antes.
test('Biomoléculas ampliada: «Ya la estudié» a quien terminó las cinco de antes; las dos ideas nuevas quedan por hacer', () => {
  const U = 'quimica.biomoleculas-y-productos-naturales';
  const antes = ['unir-azucares', 'grasas-trigliceridos', 'peptidos-plegado', 'vitaminas-solubilidad', 'productos-naturales'];
  const con = (ids, extra = {}) => Object.assign({ avanceV: 1, vistas: { [U]: '2026-12-01' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } }, extra);
  const est = con(antes); A.migrar(est);
  assert.equal(est.estudiadaBM, 1); assert.equal(est.marcadas[U], '2026-12-01', 'terminó las cinco de antes: conserva «Ya la estudié»');
  for (const id of antes) assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  for (const id of ['estructura-de-proteinas', 'acidos-nucleicos']) assert.equal(est.teoria[U].ideas[id], undefined, `${id}: queda por hacer`);
  assert.equal(A.migrar(est), false, 'una sola vez');
  // Quien ya pasó por la migración del 23 dic (prediccionBM) no pierde otra vez sus predicciones: solo corre la marca nueva.
  const ya = con(antes, { prediccionBM: 1 }); A.migrar(ya);
  for (const id of antes) assert.equal(ya.teoria[U].ideas[id].prediccion, 'c', `${id}: su predicción de después del 23 dic se conserva`);
  assert.equal(ya.estudiadaBM, 1); assert.equal(ya.marcadas[U], '2026-12-01');
  const parcial = con(antes.slice(0, 4)); A.migrar(parcial);
  assert.ok(!(parcial.marcadas || {})[U], 'con cuatro de cinco no se marca');
  const sinVisita = con(antes); delete sinVisita.vistas; A.migrar(sinVisita);
  assert.equal(sinVisita.marcadas[U], '2026-11-19', 'sin fecha de visita, la fecha por defecto de la lista');
});

// 23 dic (tanda B2): Análisis combinatorio, rehecha: las cinco ideas de antes con otra Predice; entra restricciones.
test('Tanda B2, Análisis combinatorio rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'aritmetica.analisis-combinatorio';
  const antes = ['principios', 'variaciones', 'circular', 'repeticion', 'combinaciones'];
  const con = ids => ({ avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } });
  const est = con(antes);
  A.migrar(est);
  assert.equal(est.prediccionCB, 1); assert.equal(est.estudiadaCB, 1);
  for (const id of antes) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const parcial = con(antes.slice(0, 4)); A.migrar(parcial);
  assert.ok(!(parcial.marcadas || {})[U], 'con cuatro de cinco no se marca');
});

// 23 dic (etapa 20): Probabilidades, rehecha: cuatro de las cinco ideas de antes con otra Predice (esperanza conserva la
// del dado); entra reposicion.
test('Etapa 20, Probabilidades rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'aritmetica.probabilidades';
  const antes = ['espacio', 'union', 'condicional', 'bayes', 'esperanza'];
  const con = ids => ({ avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } });
  const est = con(antes);
  A.migrar(est);
  assert.equal(est.prediccionPRB, 1); assert.equal(est.estudiadaPRB, 1);
  for (const id of ['espacio', 'union', 'condicional', 'bayes']) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.teoria[U].ideas.esperanza.prediccion, 'c', 'esperanza conserva su Predice');
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const parcial = con(antes.slice(0, 4)); A.migrar(parcial);
  assert.ok(!(parcial.marcadas || {})[U], 'con cuatro de cinco no se marca');
});

// 23 dic (etapa 20): Cónicas, rehecha: las cinco ideas de antes con otra Predice; entra lugar-geometrico.
test('Etapa 20, Cónicas rehecha (marcas prediccionCON y estudiadaCON): predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'trigonometria.conicas';
  const antes = ['lugar-parabola', 'elipse', 'hiperbola', 'recta-tangente', 'rotacion-ecuacion-general'];
  const con = ids => ({ avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } });
  const est = con(antes);
  A.migrar(est);
  assert.equal(est.prediccionCON, 1); assert.equal(est.estudiadaCON, 1);
  for (const id of antes) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const parcial = con(antes.slice(0, 4)); A.migrar(parcial);
  assert.ok(!(parcial.marcadas || {})[U], 'con cuatro de cinco no se marca');
});

// 3 dic (etapa 14): Tanto por ciento, rehecha: las cinco ideas de antes con otra Predice; entra grupos.
test('Etapa 14, Tanto por ciento rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'aritmetica.porcentajes';
  const antes = ['base', 'sucesivos', 'variacion', 'costo-venta', 'igv'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionPJ, 1); assert.equal(est.estudiadaPJ, 1);
  for (const id of antes) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { base: { hecha: true }, igv: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
});

// 3 dic (etapa 14): Cinética química conservó sus cinco ids con otra Predice y sumó catalizador-mecanismo.
test('Etapa 14, Cinética química rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'quimica.cinetica-quimica';
  const ids = ['rapidez-pendiente', 'perfil-energia', 'factores-velocidad', 'orden-reaccion', 'vida-media'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, marcadas: {}, teoria: { [U]: { ideas: Object.fromEntries(ids.map(id => [id, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['vida-media'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionCQ, 1); assert.equal(est.estudiadaCQ, 1);
  assert.equal(est.teoria[U].ideas['perfil-energia'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['perfil-energia'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['vida-media'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'orden-reaccion': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
});

// 3 dic (etapa 14): Termodinámica, rehecha: gas-ideal, trabajo-area y maquina-termica con otra Predice; primera-ley y
// cuatro-procesos conservan la suya; cp-cv fuera (pasó a cuatro-procesos) y ciclo nueva.
test('Etapa 14, Termodinámica rehecha: solo las tres Predice nuevas se borran, una vez; «Ya la estudié» a quien terminó las seis', () => {
  const U = 'fisica.termodinamica';
  const antes = ['gas-ideal', 'primera-ley', 'trabajo-area', 'cuatro-procesos', 'cp-cv', 'maquina-termica'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['trabajo-area'].prediccionDe = 'huella';
  A.migrar(est);
  assert.equal(est.prediccionTD, 1); assert.equal(est.estudiadaTD, 1);
  for (const id of ['gas-ideal', 'maquina-termica']) assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
  assert.equal(est.teoria[U].ideas['trabajo-area'].prediccion, 'c', 'con huella: la revisa la app');
  for (const id of ['primera-ley', 'cuatro-procesos']) assert.equal(est.teoria[U].ideas[id].prediccion, 'c', `${id}: la misma Predice, se conserva`);
  for (const id of antes) assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  assert.ok(est.marcadas[U], 'terminó las seis de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'gas-ideal': { hecha: true, prediccion: 'c' } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las seis: le quedan por hacer');
});

// 3 dic (etapa 14): Identidades fundamentales, rehecha: sus cuatro ideas con otra Predice y entra otras-pitagoricas.
test('Etapa 14, Identidades fundamentales rehecha: las predicciones viejas se borran una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'trigonometria.identidades-fundamentales', ids = ['pitagoricas', 'reciprocas-division', 'auxiliares', 'simplificar-demostrar'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-22' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.auxiliares.prediccionDe = 'h1';
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionIF, 1); assert.equal(est.estudiadaIF, 1);
  for (const i of ['pitagoricas', 'reciprocas-division', 'simplificar-demostrar']) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, i);
  assert.equal(est.teoria[U].ideas.auxiliares.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.teoria[U].ideas.pitagoricas.hecha, true, 'la idea sigue hecha');
  assert.equal(est.marcadas[U], '2026-11-22', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { pitagoricas: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 3 dic (etapa 14): Matrices y determinantes, rehecha: sus cinco ids con otra Predice y una idea nueva (casillas).
test('Etapa 14, Matrices y determinantes rehecha: las predicciones viejas se borran una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'algebra.matrices-y-determinantes', ids = ['fila-por-columna', 'tipos-traza-transpuesta', 'determinante-area', 'inversa-adjunta', 'rango'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionMD, 1); assert.equal(est.estudiadaMD, 1);
  for (const i of ids) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, `${i}: otra Predice`);
  assert.equal(est.teoria[U].ideas.rango.hecha, true, 'la idea sigue hecha');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { rango: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
});

// 3 dic (etapa 14): Relojes y calendarios conservó cuatro ids con otra Predice, quitó campanadas y sumó dos ideas.
test('Etapa 14, Relojes y calendarios rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'razonamiento-matematico.cronometria-y-calendarios';
  const antes = ['angulo-agujas', 'adelantos', 'campanadas', 'bisiestos', 'dia-de-la-semana'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-18' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionCC, 1); assert.equal(est.estudiadaCC, 1);
  for (const id of ['angulo-agujas', 'adelantos', 'bisiestos', 'dia-de-la-semana']) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-18', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'angulo-agujas': { hecha: true }, bisiestos: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
});

// 3 dic (etapa 14): Razonamiento con figuras, rehecha: cinco ids con otra Predice, rutas fuera y conteo-de-cuadrilateros nueva.
test('Etapa 14, Razonamiento con figuras rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las seis', () => {
  const U = 'geometria.razonamiento-con-figuras';
  const antes = ['perimetro', 'series-y-analogias', 'distribucion', 'conteo-de-triangulos', 'rutas', 'cubos-ocultos'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.distribucion.prediccionDe = 'huella';
  A.migrar(est);
  assert.equal(est.prediccionRCF, 1); assert.equal(est.estudiadaRCF, 1);
  for (const id of ['perimetro', 'series-y-analogias', 'conteo-de-triangulos', 'cubos-ocultos']) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.teoria[U].ideas.distribucion.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las seis de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { perimetro: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las seis: le quedan por hacer');
});

// 3 dic (etapa 14): Inferencias, rehecha con sus tres ids y otra Predice en cada uno; sumó dicho-o-inferido.
test('Etapa 14, Inferencias rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-verbal.inferencias';
  const IDS = ['necesaria-probable', 'implicito', 'intencion-global'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['intencion-global'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionINF, 1);
  assert.equal(est.estudiadaINF, 1);
  assert.equal(est.teoria[U].ideas['necesaria-probable'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas.implicito.prediccion, undefined);
  assert.equal(est.teoria[U].ideas['intencion-global'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las tres de antes');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { implicito: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 10 dic (etapa 15): Compatibilidad, rehecha con sus dos ids y otra Predice en cada uno; sumó choque-implicito y alcance.
test('Etapa 15, Compatibilidad rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las dos', () => {
  const U = 'razonamiento-verbal.compatibilidad';
  const IDS = ['cuatro-casillas', 'idea-principal'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['idea-principal'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionCMP, 1);
  assert.equal(est.estudiadaCMP, 1);
  assert.equal(est.teoria[U].ideas['cuatro-casillas'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas['cuatro-casillas'].hecha, true);
  assert.equal(est.teoria[U].ideas['idea-principal'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las dos de antes');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'cuatro-casillas': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las dos: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 10 dic (etapa 15): Programación lineal, rehecha: sus cuatro ideas con otra Predice y entra funcion-objetivo.
test('Etapa 15, Programación lineal rehecha: las predicciones viejas se borran una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'algebra.programacion-lineal', ids = ['semiplano', 'region-factible', 'recta-de-nivel', 'casos-especiales'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-22' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['region-factible'].prediccionDe = 'h1';
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionPLN, 1); assert.equal(est.estudiadaPLN, 1);
  for (const i of ['semiplano', 'recta-de-nivel', 'casos-especiales']) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, i);
  assert.equal(est.teoria[U].ideas['region-factible'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.teoria[U].ideas.semiplano.hecha, true, 'la idea sigue hecha');
  assert.equal(est.marcadas[U], '2026-11-22', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { semiplano: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 10 dic (etapa 15): Electrostática, rehecha: cinco ids conservados con otra Predice; campo-uniforme fuera y campo nueva.
test('Etapa 15, Electrostática rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las seis', () => {
  const U = 'fisica.electrostatica';
  const antes = ['electrizacion', 'coulomb', 'campo-potencial', 'campo-uniforme', 'serie-paralelo', 'energia-condensador'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-18' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.coulomb.prediccionDe = 'huella';
  A.migrar(est);
  assert.equal(est.prediccionEST, 1); assert.equal(est.estudiadaEST, 1);
  for (const id of ['electrizacion', 'campo-potencial', 'serie-paralelo', 'energia-condensador']) assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
  assert.equal(est.teoria[U].ideas.coulomb.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.teoria[U].ideas.electrizacion.hecha, true, 'la idea sigue hecha');
  assert.equal(est.marcadas[U], '2026-11-18', 'terminó las seis de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { coulomb: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las seis: le quedan por hacer');
});

// 10 dic (etapa 15): Simetría, rehecha con sus tres ids y otra Predice en cada uno; sumó dos-reflejos.
test('Etapa 15, Simetría rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'geometria.simetria';
  const IDS = ['simetria-axial', 'simetria-central', 'simetria-plano'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['simetria-plano'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionSIM, 1);
  assert.equal(est.estudiadaSIM, 1);
  assert.equal(est.teoria[U].ideas['simetria-axial'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas['simetria-central'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas['simetria-axial'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['simetria-plano'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las tres de antes');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'simetria-axial': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 10 dic (etapa 15): Frecuencia de sucesos conservó dos ids con otra Predice, quitó campanadas-del-dia y sumó dos ideas.
test('Etapa 15, Frecuencia de sucesos rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-matematico.frecuencia-de-sucesos';
  const antes = ['tomas-cada-t', 'turnos-mcm', 'campanadas-del-dia'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-18' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionFS, 1); assert.equal(est.estudiadaFS, 1);
  for (const id of ['tomas-cada-t', 'turnos-mcm']) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-18', 'terminó las tres de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'turnos-mcm': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
});

// 10 dic (etapa 15): Equilibrio químico conservó sus cuatro ids con otra Predice y sumó cociente-q y presiones-kp.
test('Etapa 15, Equilibrio químico rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'quimica.equilibrio-quimico';
  const ids = ['equilibrio-dinamico', 'kc-kp', 'grado-reaccion', 'le-chatelier'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, marcadas: {}, teoria: { [U]: { ideas: Object.fromEntries(ids.map(id => [id, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['le-chatelier'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionEQQ, 1); assert.equal(est.estudiadaEQQ, 1);
  assert.equal(est.teoria[U].ideas['kc-kp'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['kc-kp'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['le-chatelier'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'kc-kp': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
});

// 10 dic (etapa 15): Suma y diferencia de ángulos, rehecha: sus cuatro ideas con otra Predice y entra coseno-diferencia.
test('Etapa 15, Suma y diferencia de ángulos rehecha: las predicciones viejas se borran una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'trigonometria.arcos-compuestos', ids = ['seno-suma', 'tangente-suma', 'una-sola-onda', 'tres-angulos'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-22' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['tres-angulos'].prediccionDe = 'h1';
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionACO, 1); assert.equal(est.estudiadaACO, 1);
  for (const i of ['seno-suma', 'tangente-suma', 'una-sola-onda']) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, i);
  assert.equal(est.teoria[U].ideas['tres-angulos'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.teoria[U].ideas['seno-suma'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.marcadas[U], '2026-11-22', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'seno-suma': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 10 dic (etapa 15): Interés y descuento, rehecha: cuatro ideas de antes con otra Predice; se fue presente-futuro y
// entraron interes-simple y descuento-racional.
test('Etapa 15, Interés y descuento rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'aritmetica.interes-y-descuento';
  const antes = ['simple-compuesto', 'tasas', 'presente-futuro', 'descuento', 'vencimiento-comun'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionIDS, 1); assert.equal(est.estudiadaIDS, 1);
  for (const id of ['simple-compuesto', 'tasas', 'descuento', 'vencimiento-comun']) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { tasas: { hecha: true }, descuento: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
});

// 10 dic (etapa 16): Mezclas y aleaciones, rehecha: precio-medio, aspa y quilates con otra Predice; sale alcohol; entran tres.
test('Etapa 16, Mezclas y aleaciones rehecha: predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'aritmetica.mezclas-y-aleaciones';
  const antes = ['precio-medio', 'aspa', 'alcohol', 'quilates'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionMZ, 1); assert.equal(est.estudiadaMZ, 1);
  for (const id of ['precio-medio', 'aspa', 'quilates']) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'precio-medio': { hecha: true }, aspa: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
});

// 10 dic (etapa 16): Extrapolación, rehecha con sus tres ids y otra Predice en cada uno; sumó criterio-del-autor.
test('Etapa 16, Extrapolación rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-verbal.extrapolacion';
  const IDS = ['caso-nuevo', 'condicional', 'mundos-posibles'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-14' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['mundos-posibles'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionEX, 1);
  assert.equal(est.estudiadaEX, 1);
  assert.equal(est.teoria[U].ideas['caso-nuevo'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas.condicional.prediccion, undefined);
  assert.equal(est.teoria[U].ideas['mundos-posibles'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-14', 'terminó las tres de antes');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { condicional: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
});

// 10 dic (etapa 16): Tablas, gráficos y suficiencia conservó suficiencia con otra Predice y cambió las otras dos ideas.
test('Etapa 16, Tablas, gráficos y suficiencia rehecha: la predicción vieja de suficiencia se borra una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-matematico.tablas-graficos-y-suficiencia';
  const antes = ['leer-con-escala', 'puntos-de-una-liga', 'suficiencia'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionTG, 1); assert.equal(est.estudiadaTG, 1);
  assert.equal(est.teoria[U].ideas.suficiencia.prediccion, undefined, 'otra Predice, se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.suficiencia.hecha, true, 'la idea sigue hecha');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las tres de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { suficiencia: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
});

// 10 dic (etapa 16): Corriente eléctrica y circuitos, rehecha: seis ids con otra Predice, sin ideas nuevas.
test('Etapa 16, Corriente eléctrica y circuitos rehecha: predicciones viejas borradas una vez; «Ya la estudié» no se toca', () => {
  const U = 'fisica.corriente-y-circuitos';
  const ids = ['no-se-gasta', 'ohm-resistividad', 'serie-paralelo', 'fem-y-medidores', 'kirchhoff', 'potencia-joule'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, marcadas: { [U]: '2026-11-16' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.kirchhoff.prediccionDe = 'huella';
  A.migrar(est);
  assert.equal(est.prediccionCIR, 1);
  for (const id of ids.filter(x => x !== 'kirchhoff')) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.teoria[U].ideas.kirchhoff.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-16', '«Ya la estudié» no se toca');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 10 dic (etapa 16): Números complejos, rehecha: sus seis ids, en otro orden y con otra Predice.
test('Etapa 16, Números complejos rehecha: las predicciones viejas se borran una vez; «Ya la estudié» a quien terminó las seis', () => {
  const U = 'algebra.numeros-complejos', ids = ['por-i-gira', 'forma-binomica', 'conjugado-modulo', 'polar', 'raices', 'regiones'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-25' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionNC, 1); assert.equal(est.estudiadaNC, 1);
  for (const i of ids) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, `${i}: otra Predice`);
  assert.equal(est.teoria[U].ideas.polar.hecha, true, 'la idea sigue hecha');
  assert.equal(est.marcadas[U], '2026-11-25', 'terminó las seis de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { polar: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las seis: le quedan por hacer');
});

// 10 dic (etapa 16): Rectas y planos en el espacio, rehecha: seis ids con otra Predice; ni suma ni quita ideas.
test('Etapa 16, Rectas y planos en el espacio rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» se conserva', () => {
  const U = 'geometria.geometria-del-espacio';
  const antes = ['recta-perpendicular', 'proyeccion-y-angulo', 'tres-perpendiculares', 'diedro', 'rectas-cruzadas', 'triedro'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.diedro.prediccionDe = 'huella';
  A.migrar(est);
  assert.equal(est.prediccionGE, 1); assert.equal(est.estudiadaGE, 1);
  for (const id of antes.filter(i => i !== 'diedro')) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  assert.equal(est.teoria[U].ideas.diedro.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las seis: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { diedro: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las seis: le quedan por hacer');
});

// 10 dic (etapa 16): Ácidos y bases conservó cuatro ids (tres con otra Predice) y sumó constante-de-acidez y titulacion.
test('Etapa 16, Ácidos y bases rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'quimica.acidos-y-bases';
  const ids = ['acido-da-proton', 'fuerte-no-es-concentrado', 'ph-al-diluir', 'neutralizacion'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, marcadas: {}, teoria: { [U]: { ideas: Object.fromEntries(ids.map(id => [id, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.neutralizacion.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionAB, 1); assert.equal(est.estudiadaAB, 1);
  assert.equal(est.teoria[U].ideas['ph-al-diluir'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['ph-al-diluir'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['fuerte-no-es-concentrado'].prediccion, 'c', 'la misma Predice: se conserva');
  assert.equal(est.teoria[U].ideas.neutralizacion.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'ph-al-diluir': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
});

// 10 dic (etapa 16): Ángulo doble, mitad y triple, rehecha: sus cuatro ideas con otra Predice y entra tangente-doble.
test('Etapa 16, Ángulo doble, mitad y triple rehecha: las predicciones viejas se borran una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'trigonometria.arcos-multiples', ids = ['angulo-doble', 'degradacion', 'angulo-mitad', 'angulo-triple'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-22' }, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['angulo-triple'].prediccionDe = 'h1';
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionAM, 1); assert.equal(est.estudiadaAM, 1);
  for (const i of ['angulo-doble', 'degradacion', 'angulo-mitad']) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, i);
  assert.equal(est.teoria[U].ideas['angulo-triple'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.teoria[U].ideas['angulo-doble'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.marcadas[U], '2026-11-22', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'angulo-doble': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
});

// 10 dic (etapa 17): Textos discontinuos, rehecha con sus tres ids y otra Predice en cada uno; sumó conclusion.
test('Etapa 17, Textos discontinuos rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-verbal.textos-discontinuos';
  const IDS = ['tabla', 'escala', 'texto-y-grafico'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['texto-y-grafico'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionTXD, 1);
  assert.equal(est.estudiadaTXD, 1);
  assert.equal(est.teoria[U].ideas.tabla.prediccion, undefined, 'tabla: otra Predice, se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.escala.prediccion, undefined, 'escala: otra Predice, se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.tabla.hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['texto-y-grafico'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las tres de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { tabla: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 22 dic (etapa 18): Texto y contexto, rehecha con sus tres ids y otra Predice en cada uno; sumó registro.
test('Etapa 18, Texto y contexto rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-verbal.texto-y-contexto';
  const IDS = ['deicticos', 'emisor-destinatario', 'misma-frase'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-18' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['misma-frase'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionTYC, 1);
  assert.equal(est.estudiadaTYC, 1);
  for (const i of ['deicticos', 'emisor-destinatario']) {
    assert.equal(est.teoria[U].ideas[i].prediccion, undefined, `${i}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[i].hecha, true, `${i}: la idea sigue hecha`);
  }
  assert.equal(est.teoria[U].ideas['misma-frase'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-18', 'terminó las tres de antes: conserva «Ya la estudié»');
  assert.equal(est.teoria[U].ideas.registro, undefined, 'la idea nueva le queda por hacer');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { deicticos: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 10 dic (etapa 17): Transformaciones trigonométricas, rehecha con sus cuatro ids y otra Predice en cada uno; sumó
// restas-producto y cocientes.
test('Etapa 17, Transformaciones trigonométricas rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'trigonometria.transformaciones-trigonometricas';
  const IDS = ['flechas-rombo', 'producto-suma', 'cadena-flechas', 'doblar-y-doblar'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-16' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['doblar-y-doblar'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionTRF, 1);
  assert.equal(est.estudiadaTRF, 1);
  for (const i of IDS.slice(0, 3)) {
    assert.equal(est.teoria[U].ideas[i].prediccion, undefined, `${i}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[i].hecha, true, `${i}: la idea sigue hecha`);
  }
  assert.equal(est.teoria[U].ideas['doblar-y-doblar'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-16', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'flechas-rombo': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 10 dic (etapa 17): Diagramas de flujo y operadores, rehecha con sus tres ids y otra Predice en cada uno; sumó
// paso-a-paso, condicion y tabla-de-operacion.
test('Etapa 17, Diagramas de flujo rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-matematico.diagramas-de-flujo';
  const IDS = ['seguir-un-bucle', 'contador-y-acumulador', 'operadores'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-16' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.operadores.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionDF, 1);
  assert.equal(est.estudiadaDF, 1);
  assert.equal(est.teoria[U].ideas['seguir-un-bucle'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['contador-y-acumulador'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['seguir-un-bucle'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas.operadores.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-16', 'terminó las tres de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { operadores: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 22 dic (etapa 18): Trazos de figuras y perímetros, rehecha con sus cuatro ids y otra Predice en cada uno; sumó
// extremos-fijos y piezas-juntas.
test('Etapa 18, Trazos y perímetros rehecha (marcas prediccionTYP y estudiadaTYP: prediccionTP es de Tabla periódica): predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'razonamiento-matematico.trazos-y-perimetros';
  const IDS = ['un-solo-trazo', 'recorrido-minimo', 'deslizar-lados', 'arcos-que-suman'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-16' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['arcos-que-suman'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionTYP, 1);
  assert.equal(est.estudiadaTYP, 1);
  assert.equal(est.teoria[U].ideas['un-solo-trazo'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['deslizar-lados'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['recorrido-minimo'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['arcos-que-suman'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-16', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'un-solo-trazo': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 23 dic (etapa 20): Movimiento y comparación de figuras, rehecha con cuatro ids y otra Predice en cada uno; sumó
// girar-alrededor y reflejar-en-eje.
test('Etapa 20, Movimiento y comparación de figuras rehecha (marcas prediccionTDF y estudiadaTDF): predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'razonamiento-matematico.transformaciones-de-figuras';
  const IDS = ['mover-sin-deformar', 'semejanza', 'rodamiento', 'area-barrida'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-16' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['area-barrida'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionTDF, 1);
  assert.equal(est.estudiadaTDF, 1);
  assert.equal(est.teoria[U].ideas['mover-sin-deformar'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.rodamiento.prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.semejanza.hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['area-barrida'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-16', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'mover-sin-deformar': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 23 dic (etapa 20): Ruedas, poleas y engranajes, rehecha con sus tres ids y otra Predice en cada uno; sumó cadena,
// cuerdas y marcas. Los juegos de las tres ideas viejas suman «Vueltas de A»: sus casos guardados se pasan a la grilla.
test('Etapa 20, Ruedas, poleas y engranajes rehecha (marcas prediccionRPE y estudiadaRPE): predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres; juegos guardados en la grilla nueva', () => {
  const U = 'razonamiento-matematico.ruedas-poleas-engranajes';
  const IDS = ['engranajes', 'faja', 'mismo-eje'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-16' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } },
    coleccion: [{ id: 'a', unidad: U, mesa: 'juego-engranajes', valores: { z: 10 } }, { id: 'b', unidad: U, mesa: 'juego-faja', valores: { rb: 6, c: 'cruzada' } },
      { id: 'c', unidad: U, mesa: 'juego-mismo-eje', valores: { rc: 5 } }, { id: 'd', unidad: U, mesa: 'taller-de-ruedas', valores: { caso: 'tren', n: 3, t: 0 } }] };
  est.teoria[U].ideas['mismo-eje'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionRPE, 1);
  assert.equal(est.estudiadaRPE, 1);
  assert.equal(est.teoria[U].ideas.engranajes.prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.faja.prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.faja.hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['mismo-eje'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-16', 'terminó las tres de antes: conserva «Ya la estudié»');
  assert.deepEqual(est.coleccion.map(c => c.valores), [{ zb: 12, t: 0 }, { rb: 6, c: 'cruzada', t: 0 }, { rc: 5, t: 0 }, { caso: 'tren', n: 3, t: 0 }]);
  assert.deepEqual(est.coleccion[0].valoresAntes, { z: 10 }, 'lo de antes queda guardado');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { engranajes: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
  // Los valores mudados caben en los controles de hoy.
  const def = require('../contenido/teoria/razonamiento-matematico/ruedas-poleas-engranajes.js');
  for (const c of est.coleccion.slice(0, 3)) {
    const j = def.ideas.find(i => 'juego-' + i.id === c.mesa).juega;
    for (const k of j.controles) assert.ok(k.opciones ? k.opciones.some(o => o.valor === c.valores[k.id]) : c.valores[k.id] >= k.min && c.valores[k.id] <= k.max, `${c.mesa} ${k.id}`);
  }
});

// 23 dic (etapa 20): Rutas y visualización espacial, rehecha con sus tres ids y otra Predice en cada uno; sumó
// paso-obligado, lectura-de-palabras y desarrollos. Los juegos de las tres ideas viejas cambiaron de controles.
test('Etapa 20, Rutas y visualización espacial rehecha (marcas prediccionRVE y estudiadaRVE): predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres; juegos guardados en la grilla nueva', () => {
  const U = 'razonamiento-matematico.rutas-y-visualizacion-espacial';
  const IDS = ['rutas-en-el-plano', 'rutas-en-el-espacio', 'vistas'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-16' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } },
    coleccion: [{ id: 'a', unidad: U, mesa: 'juego-rutas-en-el-plano', valores: { m: 5, n: 4 } }, { id: 'b', unidad: U, mesa: 'juego-rutas-en-el-espacio', valores: { k: 4 } },
      { id: 'c', unidad: U, mesa: 'juego-vistas', valores: { p: 2 } }, { id: 'd', unidad: U, mesa: 'dos-cierres', valores: { x: 1 } }] };
  est.teoria[U].ideas.vistas.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionRVE, 1);
  assert.equal(est.estudiadaRVE, 1);
  assert.equal(est.teoria[U].ideas['rutas-en-el-plano'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['rutas-en-el-espacio'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['rutas-en-el-espacio'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas.vistas.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-16', 'terminó las tres de antes: conserva «Ya la estudié»');
  assert.deepEqual(est.coleccion.map(c => c.valores), [{ m: 4, n: 3, k: 1 }, { a: 1, k: 4 }, { p: 'E' }, { x: 1 }]);
  assert.deepEqual(est.coleccion[0].valoresAntes, { m: 5, n: 4 }, 'lo de antes queda guardado');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { vistas: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
  // Los valores mudados caben en los controles de hoy, y la pila de antes es la misma.
  const def = require('../contenido/teoria/razonamiento-matematico/rutas-y-visualizacion-espacial.js');
  for (const c of est.coleccion.slice(0, 3)) {
    const j = def.ideas.find(i => 'juego-' + i.id === c.mesa).juega;
    for (const k of j.controles) assert.ok(k.opciones ? k.opciones.some(o => o.valor === c.valores[k.id]) : c.valores[k.id] >= k.min && c.valores[k.id] <= k.max, `${c.mesa} ${k.id}`);
  }
});

// 10 dic (etapa 17): Electroquímica, rehecha con sus cuatro ids y otra Predice en cada uno; sumó potencial-fem y
// celda-electrolitica.
test('Etapa 17, Electroquímica rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cuatro', () => {
  const U = 'quimica.electroquimica';
  const IDS = ['pila-galvanica', 'espontaneidad', 'electrolisis-faraday', 'pourbaix'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-16' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.pourbaix.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionEQM, 1);
  assert.equal(est.estudiadaEQM, 1);
  assert.equal(est.teoria[U].ideas['pila-galvanica'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['electrolisis-faraday'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.espontaneidad.hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas.pourbaix.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-16', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'pila-galvanica': { hecha: true }, pourbaix: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cuatro: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 10 dic (etapa 17): Poliedros, rehecha con sus tres ids y otra Predice en cada uno; sumó medidas.
test('Etapa 17, Poliedros rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'geometria.poliedros';
  const IDS = ['elementos', 'euler', 'regulares'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-17' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.regulares.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionPOL, 1);
  assert.equal(est.estudiadaPOL, 1);
  assert.equal(est.teoria[U].ideas.elementos.prediccion, undefined, 'elementos: otra Predice, se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.euler.prediccion, undefined, 'euler: otra Predice, se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.elementos.hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas.regulares.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-17', 'terminó las tres de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { elementos: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
  assert.ok(!(otro.teoria[U].ideas.medidas || {}).hecha, 'la idea nueva no está hecha');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 10 dic (etapa 17): Campo y fuerza magnética, rehecha con cuatro ids y otra Predice en cada uno; sumó iman-brujula y
// orbita, y cables-paralelos pasó a fuerza-cable.
test('Etapa 17, Campo y fuerza magnética rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'fisica.magnetismo';
  const IDS = ['oersted', 'espira-solenoide', 'fuerza-carga', 'fuerza-cable', 'cables-paralelos'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-16' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['fuerza-cable'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionMG, 1);
  assert.equal(est.estudiadaMG, 1);
  assert.equal(est.teoria[U].ideas.oersted.prediccion, undefined, 'oersted: otra Predice, se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['espira-solenoide'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas['fuerza-carga'].prediccion, undefined);
  assert.equal(est.teoria[U].ideas.oersted.hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['fuerza-cable'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-16', 'terminó las cinco de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { oersted: { hecha: true }, 'fuerza-carga': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 10 dic (etapa 17): Lógica, conjuntos y juegos lógicos, rehecha con sus seis ids y otra Predice en cada uno.
test('Etapa 17, Lógica y conjuntos rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las seis', () => {
  const U = 'algebra.logica-y-conjuntos';
  const IDS = ['condicional', 'equivalencias', 'operaciones', 'potencia', 'cuantificadores', 'certezas'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-18' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.certezas.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionLGC, 1);
  assert.equal(est.estudiadaLGC, 1);
  assert.equal(est.teoria[U].ideas.condicional.prediccion, undefined, 'condicional: otra Predice, se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.potencia.prediccion, undefined, 'potencia: otra Predice, se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.operaciones.hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas.certezas.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-18', 'terminó las seis: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { condicional: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las seis: no se le marca');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 10 dic (etapa 17): Lógica proposicional, rehecha con sus cinco ids y otra Predice en cada uno; sumó proposicion.
test('Etapa 17, Lógica proposicional rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'aritmetica.logica-proposicional';
  const IDS = ['conectivos', 'condicional', 'tautologia', 'de-morgan', 'cuantificadores'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-16' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.cuantificadores.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionLP, 1);
  assert.equal(est.estudiadaLP, 1);
  assert.equal(est.teoria[U].ideas.conectivos.prediccion, undefined, 'conectivos: otra Predice, se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['de-morgan'].prediccion, undefined, 'de-morgan: otra Predice, se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.condicional.hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas.cuantificadores.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-16', 'terminó las cinco de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { conectivos: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

test('Etapa 18, Conjuntos rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'aritmetica.conjuntos';
  const IDS = ['pertenencia', 'operaciones', 'conteo', 'potencia', 'cartesiano'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-16' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.cartesiano.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionCJ, 1);
  assert.equal(est.estudiadaCJ, 1);
  assert.equal(est.teoria[U].ideas.pertenencia.prediccion, undefined, 'pertenencia: otra Predice, se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.conteo.prediccion, undefined, 'conteo: otra Predice, se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.potencia.hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas.cartesiano.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-16', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.ok(!est.teoria[U].ideas['tres-grupos'], 'la idea nueva queda por hacer');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { pertenencia: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 22 dic 2026 (auditoría del laboratorio): la mesa `ladrillos-cubo` de MCD y MCM salió; sus casos guardados se mudan a
// la escena «Ladrillos» de `caja-que-se-llena`, una sola vez, sin tocar lo de otras mesas ni marcar retos que no se hicieron.
test('migrar: los casos guardados en la mesa retirada de MCD y MCM pasan a la escena Ladrillos de la mesa nueva', () => {
  const U = 'aritmetica.mcd-y-mcm';
  const est = { teoria: { [U]: { lab: { mesa: 'ladrillos-cubo', logradas: { 'ladrillos-cubo': [0, 1, 2], 'caja-que-se-llena': [0] }, ayudas: { 'ladrillos-cubo': { 3: 2 } } } } },
    coleccion: [{ id: 'x', unidad: U, mesa: 'ladrillos-cubo', valores: { a: 2, b: 3, c: 4, L: 12 }, nombre: 'Mi cubo' },
      { id: 'y', unidad: U, mesa: 'caja-que-se-llena', valores: { a: 12, b: 8, c: 6, m: 2 } },
      { id: 'z', unidad: 'aritmetica.potenciacion-y-radicacion', mesa: 'ladrillos-cubo', valores: { a: 1 } }] };
  A.migrar(est);
  assert.deepEqual(est.coleccion[0], { id: 'x', unidad: U, mesa: 'caja-que-se-llena', valores: { caso: 'ladrillos', a: 2, b: 3, c: 4, m: 12, t: 0 }, nombre: 'Mi cubo' });
  assert.deepEqual(est.coleccion[1].valores, { a: 12, b: 8, c: 6, m: 2 }, 'lo de la mesa nueva no se toca');
  assert.equal(est.coleccion[2].mesa, 'ladrillos-cubo', 'otra unidad no se toca');
  const lab = est.teoria[U].lab;
  assert.equal(lab.mesa, 'caja-que-se-llena');
  assert.deepEqual(lab.logradas, { 'ladrillos-cubo': [0, 1, 2], 'caja-que-se-llena': [0] }, 'ningún reto aparece logrado en la mesa nueva sin haberse hecho');
  assert.equal(est.mesaLadrillosMCD, 1);
  est.coleccion[0].valores.m = 24;
  A.migrar(est);
  assert.equal(est.coleccion[0].valores.m, 24, 'una sola vez');
  const limpio = {}; A.migrar(limpio); assert.equal(limpio.mesaLadrillosMCD, undefined, 'sin nada que mudar no deja marca');
});

test('migrar: los casos guardados en «El techo de Z» pasan a «Z que gira y se desliza», dentro de sus rangos', () => {
  const U = 'algebra.programacion-lineal';
  const est = { teoria: { [U]: { lab: { mesa: 'techo-z', logradas: { 'techo-z': [0, 2] } } } },
    coleccion: [{ id: 'a', unidad: U, mesa: 'techo-z', valores: { p: 3, q: 2, k: 18 } }, { id: 'b', unidad: U, mesa: 'techo-z', valores: { p: -2, q: 4, k: -8 } }] };
  A.migrar(est);
  assert.deepEqual(est.coleccion.map(c => [c.mesa, c.valores]), [['nivel-libre', { p: 3, q: 2, k: 18 }], ['nivel-libre', { p: 0, q: 4, k: 0 }]]);
  assert.equal(est.teoria[U].lab.mesa, 'nivel-libre');
  assert.equal(est.teoria[U].lab.logradas['nivel-libre'], undefined, 'ningún reto aparece logrado en la mesa destino');
});

// Mesas 1 a 6 (22 dic 2026): «La caja que se estira» (`caja-que-crece`) salió de Rutas y visualización espacial; sus
// casos se mudan a «La caja que gira», que llega a las mismas medidas. La caja no se recorta y ningún reto pasa.
test('migrar: los casos de «La caja que se estira» pasan a «La caja que gira» con la misma caja y la ruta 1', () => {
  const U = 'razonamiento-matematico.rutas-y-visualizacion-espacial';
  const est = { teoria: { [U]: { lab: { mesa: 'caja-que-crece', logradas: { 'caja-que-crece': [0, 1, 3], 'caja-que-gira': [2] }, ayudas: { 'caja-que-crece': { 1: 2 } } } } },
    coleccion: [{ id: 'x', unidad: U, mesa: 'caja-que-crece', valores: { a: 4, b: 3, c: 1 }, nombre: 'La de 280' },
      { id: 'y', unidad: U, mesa: 'caja-que-gira', valores: { a: 2, b: 2, c: 1, k: 7 } },
      { id: 'z', unidad: U, mesa: 'caja-que-crece', valores: { a: 2, b: 1, c: 2 } },
      { id: 'w', unidad: 'aritmetica.mcd-y-mcm', mesa: 'caja-que-crece', valores: { a: 1 } }] };
  A.migrar(est);
  assert.deepEqual(est.coleccion[0], { id: 'x', unidad: U, mesa: 'caja-que-gira', valores: { a: 4, b: 3, c: 1, k: 1 }, nombre: 'La de 280' }, 'la caja de 4 × 3 × 1 sigue siendo de 4 × 3 × 1');
  assert.deepEqual(est.coleccion[1].valores, { a: 2, b: 2, c: 1, k: 7 }, 'lo de la mesa nueva no se toca');
  assert.deepEqual(est.coleccion[2], { id: 'z', unidad: U, mesa: 'caja-que-gira', valores: { a: 2, b: 1, c: 2, k: 1 } });
  assert.equal(est.coleccion[3].mesa, 'caja-que-crece', 'otra unidad no se toca');
  const lab = est.teoria[U].lab;
  assert.equal(lab.mesa, 'caja-que-gira');
  assert.deepEqual(lab.logradas, { 'caja-que-crece': [0, 1, 3], 'caja-que-gira': [2] }, 'ningún reto aparece logrado en la mesa nueva sin haberse hecho');
  assert.equal(lab.ayudas['caja-que-gira'], undefined, 'tampoco las ayudas');
  assert.equal(est.mesaCajaRutasRM, 1);
  est.coleccion[0].valores.k = 5;
  A.migrar(est);
  assert.equal(est.coleccion[0].valores.k, 5, 'una sola vez');
  const limpio = {}; A.migrar(limpio); assert.equal(limpio.mesaCajaRutasRM, undefined, 'sin nada que mudar no deja marca');
});

// 23 dic (etapa 19): Prisma y pirámide, rehecha; prisma, piramide y tronco-de-piramide con otra Predice; tronco-de-prisma
// con la misma; salieron paralelepipedo y semejanza-de-solidos.
test('Etapa 19, Prisma y pirámide rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las seis', () => {
  const U = 'geometria.prisma-y-piramide';
  const IDS = ['prisma', 'paralelepipedo', 'piramide', 'tronco-de-piramide', 'tronco-de-prisma', 'semejanza-de-solidos'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionPPI, 1);
  assert.equal(est.estudiadaPPI, 1);
  for (const i of ['prisma', 'piramide', 'tronco-de-piramide']) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, `${i}: otra Predice, se vuelve a preguntar`);
  assert.equal(est.teoria[U].ideas['tronco-de-prisma'].prediccion, 'c', 'misma Predice: se conserva');
  assert.equal(est.teoria[U].ideas.prisma.hecha, true, 'la idea sigue hecha');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las seis de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { prisma: { hecha: true }, piramide: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las seis: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 23 dic (etapa 19): Óptica geométrica, rehecha; sus seis ids con otra Predice.
test('Etapa 19, Óptica geométrica rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las seis', () => {
  const U = 'fisica.optica-geometrica';
  const IDS = ['snell', 'reflexion-total', 'espejo-plano', 'espejo-concavo', 'lente-delgada', 'fabricante'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionOG, 1);
  assert.equal(est.estudiadaOG, 1);
  for (const i of IDS) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, `${i}: otra Predice, se vuelve a preguntar`);
  assert.equal(est.teoria[U].ideas['espejo-concavo'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las seis: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { snell: { hecha: true }, 'reflexion-total': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las seis: no se marca');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 23 dic (etapa 19): Inducción electromagnética, rehecha; cinco de sus seis ids con otra Predice (generador, la misma).
test('Etapa 19, Inducción electromagnética rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las seis', () => {
  const U = 'fisica.induccion-electromagnetica';
  const IDS = ['flujo', 'faraday', 'lenz', 'barra-movil', 'generador', 'transformador'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-21' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionIEM, 1);
  assert.equal(est.estudiadaIEM, 1);
  for (const i of IDS.filter(i => i !== 'generador')) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, `${i}: otra Predice, se vuelve a preguntar`);
  assert.equal(est.teoria[U].ideas.generador.prediccion, 'c', 'generador pregunta lo mismo: conserva su respuesta');
  assert.equal(est.teoria[U].ideas.lenz.hecha, true, 'la idea sigue hecha');
  assert.equal(est.marcadas[U], '2026-11-21', 'terminó las seis: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { flujo: { hecha: true }, faraday: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las seis: no se marca');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 23 dic (etapa 19): Cilindro, cono y esfera, rehecha; sus seis ids con otra Predice.
test('Etapa 19, Cilindro, cono y esfera rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las seis', () => {
  const U = 'geometria.solidos-de-revolucion';
  const IDS = ['cilindro', 'cono', 'desarrollo', 'esfera', 'zona-y-casquete', 'pappus'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-21' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionSR, 1);
  assert.equal(est.estudiadaSR, 1);
  for (const i of IDS) assert.equal(est.teoria[U].ideas[i].prediccion, undefined, `${i}: otra Predice, se vuelve a preguntar`);
  assert.equal(est.teoria[U].ideas.esfera.hecha, true, 'la idea sigue hecha');
  assert.equal(est.marcadas[U], '2026-11-21', 'terminó las seis: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { cilindro: { hecha: true }, cono: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las seis: no se marca');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

test('migrar: los casos de «El gráfico de la cooperativa» pasan a «El eje libre», con los dos retos que allá valen lo mismo', () => {
  const U = 'razonamiento-verbal.textos-discontinuos';
  const est = { teoria: { [U]: { lab: { mesa: 'clave', logradas: { clave: [0, 1, 2], 'eje-libre': [2] }, ayudas: { clave: { 1: 1, 2: 1 } } } } },
    coleccion: [{ id: 'a', unidad: U, mesa: 'clave', valores: { min: 60 } }] };
  A.migrar(est);
  assert.deepEqual([est.coleccion[0].mesa, est.coleccion[0].valores], ['eje-libre', { min: 60, j: 88 }]);
  const lab = est.teoria[U].lab;
  assert.equal(lab.mesa, 'eje-libre');
  assert.deepEqual(lab.logradas['eje-libre'], [2, 0, 4]);
  assert.deepEqual(lab.ayudas['eje-libre'], { 4: 1 });
  // Lo que cumplía el reto viejo cumple el nuevo: se comprueba con la mesa de verdad.
  const mesa = require('../contenido/teoria/razonamiento-verbal/textos-discontinuos.js').laboratorio.find(m => m.id === 'eje-libre');
  assert.equal(mesa.invitaciones[0].logrado({ min: 80, j: 88 }), true);
  assert.equal(mesa.invitaciones[4].logrado({ min: 60, j: 88 }), true);
});

// 23 dic (etapa 19): Lectura en inglés, rehecha con tres ids que conservan su id con otra Predice; sumó palabras-pequenas
// e infer. Salen las mesas `palabras` y `stated`: sus casos se mudan (docs/etapa19/propuesta-verbal-ingles.md).
test('Etapa 19, Lectura en inglés rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-verbal.lectura-en-ingles';
  const IDS = ['palabras-que-enganan', 'main-idea', 'stated-or-not'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['stated-or-not'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionLEI, 1);
  assert.equal(est.estudiadaLEI, 1);
  assert.equal(est.teoria[U].ideas['palabras-que-enganan'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['main-idea'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['main-idea'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['stated-or-not'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las tres de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'main-idea': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
});

test('migrar: los casos de «Palabras que engañan» y de «Stated or not stated» pasan a las mesas de las ideas 1 y 4', () => {
  const U = 'razonamiento-verbal.lectura-en-ingles';
  const est = { teoria: { [U]: { lab: { mesa: 'stated', logradas: { stated: [0, 2], palabras: [1] }, ayudas: { stated: { 3: 1 }, palabras: { 0: 1 } } } } },
    coleccion: [
      { id: 'a', unidad: U, mesa: 'palabras', valores: { k: 'a' } },
      { id: 'b', unidad: U, mesa: 'palabras', valores: { k: 'f' } },
      { id: 'c', unidad: U, mesa: 'stated', valores: { k: 'false', f: 'o1' } },
      { id: 'd', unidad: U, mesa: 'cuantificadores', valores: { t: 'all', a: 'some' } },
    ] };
  A.migrar(est);
  assert.deepEqual(est.coleccion.map(c => [c.mesa, c.valores]), [
    ['palabras-que-enganan', { k: 2, s: 'par' }],
    ['palabras-que-enganan', { k: 1, s: 'par' }],
    ['stated-or-not', { k: 'false', f: 'o1' }],
    ['cuantificadores', { t: 'all', a: 'some' }],
  ]);
  const lab = est.teoria[U].lab;
  assert.equal(lab.mesa, 'stated-or-not');
  assert.deepEqual(lab.logradas['stated-or-not'], [0, 2]);
  assert.deepEqual(lab.ayudas['stated-or-not'], { 3: 1 });
  assert.equal(lab.logradas['palabras-que-enganan'], undefined, 'los retos de «palabras» no pasaron');
  assert.equal(est.mesaPalabrasLEI, 1); assert.equal(est.mesaStatedLEI, 1);
  // Lo que cumplía el reto viejo cumple el nuevo: se comprueba con la mesa de verdad.
  const def = require('../contenido/teoria/razonamiento-verbal/lectura-en-ingles.js');
  const mesa = def.laboratorio.find(m => m.id === 'stated-or-not');
  assert.equal(mesa.invitaciones[0].logrado({ k: 'false', f: 'o1' }), true);
  assert.equal(mesa.invitaciones[1].logrado({ k: 'stated', f: 'o2' }), true);
  assert.equal(mesa.invitaciones[2].logrado({ k: 'notstated', f: 'o3' }), true);
  assert.equal(mesa.invitaciones[3].logrado({ k: 'false', f: 'o1' }, [{ k: 'notstated', f: 'o2' }]), true);
  // Los valores mudados son valores que la mesa nueva tiene.
  const nueva = def.laboratorio.find(m => m.id === 'palabras-que-enganan');
  for (const c of est.coleccion.filter(x => x.mesa === 'palabras-que-enganan')) for (const ctl of nueva.controles) assert.ok(ctl.opciones.some(o => o.valor === c.valores[ctl.id]), ctl.id);
  // Nada que mudar: no se marca.
  const vacio = { teoria: {}, coleccion: [] };
  A.migrar(vacio);
  assert.equal(vacio.mesaPalabrasLEI, undefined);
});

// 23 dic (etapa 19): Textos filosóficos y científicos, rehecha con dos ids que conservan su id con otra Predice; sumó
// metodo y contraejemplo. Salen las mesas `informe` y `amistad`: sus casos se mudan (docs/etapa19/propuesta-verbal-filosoficos.md).
test('Etapa 19, Textos filosóficos y científicos rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las dos', () => {
  const U = 'razonamiento-verbal.textos-filosoficos-y-cientificos';
  const IDS = ['texto-cientifico', 'texto-filosofico'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas['texto-filosofico'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionTFC, 1);
  assert.equal(est.estudiadaTFC, 1);
  assert.equal(est.teoria[U].ideas['texto-cientifico'].prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas['texto-cientifico'].hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas['texto-filosofico'].prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las dos de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'texto-cientifico': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las dos: le quedan por hacer');
});

test('migrar: los casos de «El informe» y de «El texto de la amistad» pasan a las mesas de las ideas 1 y 3', () => {
  const U = 'razonamiento-verbal.textos-filosoficos-y-cientificos';
  const est = { teoria: { [U]: { lab: { mesa: 'informe', logradas: { informe: [0, 3], amistad: [1] }, ayudas: { informe: { 0: 1, 2: 1 } } } } },
    coleccion: [
      { id: 'a', unidad: U, mesa: 'informe', valores: { k: 3 } },
      { id: 'b', unidad: U, mesa: 'informe', valores: { k: 2 } },
      { id: 'c', unidad: U, mesa: 'amistad', valores: { k: 5 } },
      { id: 'd', unidad: U, mesa: 'cuanto-dice', valores: { metodo: 'no', verbo: 'causa', alcance: 'todos' } },
    ] };
  A.migrar(est);
  assert.deepEqual(est.coleccion.map(c => [c.mesa, c.valores]), [
    ['cuaderno', { k: 4 }],
    ['cuaderno', { k: 1 }],
    ['amigo', { k: 1 }],
    ['cuanto-dice', { metodo: 'no', verbo: 'causa', alcance: 'todos' }],
  ]);
  const lab = est.teoria[U].lab;
  assert.equal(lab.mesa, 'cuaderno');
  assert.deepEqual(lab.logradas.cuaderno, [1]);
  assert.deepEqual(lab.ayudas.cuaderno, { 1: 1 });
  assert.equal(lab.logradas.amigo, undefined, 'los retos de «amistad» no pasaron');
  assert.equal(est.mesaInformeTFC, 1); assert.equal(est.mesaAmistadTFC, 1);
  // Lo que cumplía el reto viejo cumple el nuevo, y los valores mudados son valores de las mesas nuevas.
  const def = require('../contenido/teoria/razonamiento-verbal/textos-filosoficos-y-cientificos.js');
  const cuaderno = def.laboratorio.find(m => m.id === 'cuaderno');
  assert.equal(cuaderno.invitaciones[1].logrado({ k: 4 }), true);
  for (const c of est.coleccion.filter(x => x.mesa !== 'cuanto-dice')) {
    const m = def.laboratorio.find(x => x.id === c.mesa);
    for (const ctl of m.controles) assert.ok(ctl.opciones.some(o => o.valor === c.valores[ctl.id]), `${c.mesa} ${ctl.id}`);
  }
  // «cuanto-dice» conserva su id y sus controles: lo guardado sigue valiendo.
  const cuanto = def.laboratorio.find(m => m.id === 'cuanto-dice');
  for (const ctl of cuanto.controles) assert.ok(ctl.opciones.some(o => o.valor === est.coleccion[3].valores[ctl.id]), ctl.id);
  // Nada que mudar: no se marca.
  const vacio = { teoria: {}, coleccion: [] };
  A.migrar(vacio);
  assert.equal(vacio.mesaInformeTFC, undefined);
});

// 23 dic (etapa 19): Sucesiones y series (Álgebra), rehecha: cuatro ids con otra Predice, serie-geometrica con la misma,
// sale gauss y entra suma-parcial (docs/etapa19/propuesta-algebra-sucesiones.md).
test('Etapa 19, Sucesiones y series (Álgebra) rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las seis de antes', () => {
  const U = 'algebra.sucesiones-y-series';
  const IDS = ['progresiones', 'limite', 'recurrencia', 'gauss', 'telescopica', 'serie-geometrica'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-21' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.telescopica.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionSYS, 1);
  assert.equal(est.estudiadaSYS, 1);
  assert.equal(est.teoria[U].ideas.progresiones.prediccion, undefined, 'otra Predice: se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.limite.prediccion, undefined);
  assert.equal(est.teoria[U].ideas.recurrencia.prediccion, undefined);
  assert.equal(est.teoria[U].ideas['serie-geometrica'].prediccion, 'c', 'la misma Predice: se conserva');
  assert.equal(est.teoria[U].ideas.telescopica.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.teoria[U].ideas.limite.hecha, true, 'la idea sigue hecha');
  assert.equal(est.marcadas[U], '2026-11-21', 'terminó las seis de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { progresiones: { hecha: true }, limite: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las seis: no se le marca');
  // Las ideas de «cambian» y la que se conserva existen en la unidad nueva; gauss ya no.
  const def = require('../contenido/teoria/algebra/sucesiones-y-series.js');
  const ids = def.ideas.map(i => i.id);
  for (const i of ['progresiones', 'limite', 'recurrencia', 'telescopica', 'serie-geometrica']) assert.ok(ids.includes(i), i);
  assert.ok(!ids.includes('gauss'));
});

// 23 dic (etapa 19): Tipos de funciones e inversa, rehecha con sus cinco ids y otra Predice en cada uno.
test('Etapa 19, Tipos de funciones e inversa rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'algebra.tipos-de-funciones-e-inversa';
  const IDS = ['paridad', 'monotona', 'inyectiva', 'inversa', 'modelacion'];
  const est = { avanceV: 1, vistas: { [U]: '2026-12-01' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'b' }])) } } };
  est.teoria[U].ideas.modelacion.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionTFI, 1);
  assert.equal(est.estudiadaTFI, 1);
  assert.equal(est.teoria[U].ideas.paridad.prediccion, undefined, 'paridad: otra Predice, se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.inversa.prediccion, undefined, 'inversa: otra Predice, se vuelve a preguntar');
  assert.equal(est.teoria[U].ideas.monotona.hecha, true, 'la idea sigue hecha');
  assert.equal(est.teoria[U].ideas.modelacion.prediccion, 'b', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-12-01', 'terminó las cinco: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { paridad: { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: no se le marca');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const def = require('../contenido/teoria/algebra/tipos-de-funciones-e-inversa.js');
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
});

test('migrar: los casos de «Pares en los dos órdenes» de Conjuntos pasan al juego de la idea cartesiano, dentro de sus rangos', () => {
  const U = 'aritmetica.conjuntos';
  const est = { teoria: { [U]: { lab: { mesa: 'pares-orden', logradas: { 'pares-orden': [0, 2], 'tres-conjuntos': [1], 'conteo-universo': [3] }, ayudas: { 'pares-orden': { 1: 2 } } } } },
    coleccion: [{ id: 'a', unidad: U, mesa: 'pares-orden', valores: { a: 3, b: 2, orden: 'BA' }, nombre: 'Mi tabla' },
      { id: 'b', unidad: U, mesa: 'pares-orden', valores: { a: 9, b: 0, orden: 'AB' } },
      { id: 'c', unidad: U, mesa: 'tres-conjuntos', valores: { o: '(A ∪ B) − C', z: 'AB' } },
      { id: 'd', unidad: U, mesa: 'conteo-universo', valores: { u: 40, a: 22, b: 15, x: 6 } },
      { id: 'e', unidad: 'algebra.funciones', mesa: 'pares-orden', valores: { a: 1, b: 1 } }] };
  A.migrar(est);
  assert.deepEqual(est.coleccion[0], { id: 'a', unidad: U, mesa: 'juego-cartesiano', valores: { p: 3, b: 2 }, nombre: 'Mi tabla' });
  assert.deepEqual([est.coleccion[1].mesa, est.coleccion[1].valores], ['juego-cartesiano', { p: 4, b: 1 }], 'fuera de rango queda en el borde');
  assert.deepEqual(est.coleccion[2], { id: 'c', unidad: U, mesa: 'tres-conjuntos', valores: { o: '(A ∪ B) − C', z: 'AB' } }, '«Tres conjuntos» no tiene mesa a dónde ir: no se toca');
  assert.deepEqual(est.coleccion[3].valores, { u: 40, a: 22, b: 15, x: 6 }, 'la mesa que sigue no se toca');
  assert.equal(est.coleccion[4].mesa, 'pares-orden', 'otra unidad no se toca');
  const lab = est.teoria[U].lab;
  assert.equal(lab.mesa, 'juego-cartesiano');
  assert.deepEqual(lab.logradas, { 'pares-orden': [0, 2], 'tres-conjuntos': [1], 'conteo-universo': [3] }, 'ningún reto aparece logrado donde no se hizo');
  assert.deepEqual(lab.ayudas, { 'pares-orden': { 1: 2 } });
  assert.equal(est.mesaParesCJ, 1);
  // Con la unidad de verdad: los valores caben en los controles del juego, el caso es de ese juego, y el juego (que no
  // está en el laboratorio porque la mesa 3D cubre la idea) vuelve para este alumno; el de tres conjuntos no vuelve.
  const def = require('../contenido/teoria/aritmetica/conjuntos.js'), idea = def.ideas.find(i => i.id === 'cartesiano');
  assert.ok(!def.laboratorio.some(m => ['pares-orden', 'tres-conjuntos', 'juego-cartesiano', 'cartesiano'].includes(m.id)));
  for (const c of est.coleccion.slice(0, 2)) {
    assert.equal(A.esCasoDeJuego(c, idea), true);
    for (const k of idea.juega.controles) assert.ok(c.valores[k.id] >= k.min && c.valores[k.id] <= k.max && Number.isInteger(c.valores[k.id]), `${k.id} = ${c.valores[k.id]}`);
    assert.deepEqual(Object.keys(c.valores).sort(), idea.juega.controles.map(k => k.id).sort());
    const d = idea.juega.dibujo(c.valores).datos;
    assert.equal(d.filas.length, c.valores.p); assert.equal(d.columnas.length - 1, c.valores.b);
  }
  const sinJuego = def.laboratorio.concat([{ id: 'juego-operaciones' }, { id: 'juego-tres-grupos' }]);
  assert.deepEqual(A.juegosGuardados(est, def, sinJuego).vuelven, ['cartesiano']);
  assert.deepEqual(A.juegosGuardados({ coleccion: [est.coleccion[2]] }, def, sinJuego).vuelven, [], 'un caso de «Tres conjuntos» no hace volver ningún juego');
  // La misión del juego no queda cumplida por la mudanza salvo que los valores la cumplan de verdad (3 · 2 no es 12).
  assert.equal(idea.juega.mision.logrado(est.coleccion[0].valores), false);
  est.coleccion[0].valores.p = 1;
  A.migrar(est);
  assert.equal(est.coleccion[0].valores.p, 1, 'una sola vez');
  const limpio = { coleccion: [{ id: 'c', unidad: U, mesa: 'tres-conjuntos', valores: { o: 'A ∩ B ∩ C', z: 'ABC' } }] };
  A.migrar(limpio); assert.equal(limpio.mesaParesCJ, undefined, 'sin nada que mudar no deja marca');
});

// 22 dic (etapa 18): Números reales conservó orden (otra Predice), intervalos y acotados (misma pregunta), perdió
// tabla-operacion y sumó notacion y acotar.
test('Etapa 18, Números reales rehecha: solo orden vuelve a preguntar; «Ya la estudié» a quien terminó las cuatro de antes', () => {
  const U = 'algebra.numeros-reales';
  const ids = ['orden', 'intervalos', 'acotados', 'tabla-operacion'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, marcadas: {}, teoria: { [U]: { ideas: Object.fromEntries(ids.map(id => [id, { hecha: true, prediccion: 'c' }])) } } };
  assert.equal(A.migrar(est), true);
  assert.equal(est.prediccionNRE, 1); assert.equal(est.estudiadaNRE, 1);
  assert.equal(est.teoria[U].ideas.orden.prediccion, undefined, 'orden cambió su Predice');
  assert.equal(est.teoria[U].ideas.orden.hecha, true);
  for (const id of ['intervalos', 'acotados']) assert.equal(est.teoria[U].ideas[id].prediccion, 'c', `${id}: la misma pregunta, se queda`);
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las cuatro de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const nuevo = { avanceV: 1, vistas: {}, marcadas: {}, teoria: { [U]: { ideas: { orden: { hecha: true, prediccion: 'c' } } } } };
  A.migrar(nuevo);
  assert.equal(nuevo.marcadas[U], undefined, 'sin terminar las de antes no gana «Ya la estudié»');
});

// 23 dic (etapa 18): Triángulos oblicuángulos, rehecha con sus cinco ids y otra Predice en cada uno; sumó que-ley.
test('Etapa 18, Triángulos oblicuángulos rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'trigonometria.triangulos-oblicuangulos';
  const IDS = ['ley-de-senos', 'caso-ambiguo', 'ley-de-cosenos', 'proyecciones-tangentes', 'rumbos'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  est.teoria[U].ideas.rumbos.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionTOB, 1);
  assert.equal(est.estudiadaTOB, 1);
  for (const i of IDS.slice(0, 4)) {
    assert.equal(est.teoria[U].ideas[i].prediccion, undefined, `${i}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[i].hecha, true, `${i}: la idea sigue hecha`);
  }
  assert.equal(est.teoria[U].ideas.rumbos.prediccion, 'c', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las cinco de antes: conserva «Ya la estudié»');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'ley-de-senos': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 22 dic (etapa 18): Ondas mecánicas y sonido, rehecha: tres ideas con otra Predice y `lambda-y-frecuencia` nueva.
test('Etapa 18, Ondas mecánicas rehecha: tres predicciones viejas borradas una vez; «Ya la estudié» a quien terminó las cinco', () => {
  const U = 'fisica.ondas-mecanicas';
  const antes = ['la-cresta-avanza', 'funcion-de-onda', 'rapidez-cuerda', 'ondas-estacionarias', 'intensidad-decibeles'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-15' }, teoria: { [U]: { ideas: Object.fromEntries(antes.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionOM, 1); assert.equal(est.estudiadaOM, 1);
  for (const id of ['la-cresta-avanza', 'funcion-de-onda', 'ondas-estacionarias']) {
    assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[id].hecha, true, `${id}: la idea sigue hecha`);
  }
  for (const id of ['rapidez-cuerda', 'intensidad-decibeles']) assert.equal(est.teoria[U].ideas[id].prediccion, 'c', `${id}: conserva su Predice`);
  assert.equal(est.marcadas[U], '2026-11-15', 'terminó las cinco de antes: conserva «Ya la estudié»');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'rapidez-cuerda': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las cinco: le quedan por hacer');
});

// 22 dic (etapa 18): Textos argumentativos y dialécticos, rehecha con sus tres ids y otra Predice en cada uno; sumó
// objecion-y-respuesta.
test('Etapa 18, Textos argumentativos rehecha: predicciones viejas sin huella borradas una vez; «Ya la estudié» a quien terminó las tres', () => {
  const U = 'razonamiento-verbal.textos-argumentativos-y-dialecticos';
  const IDS = ['tesis-razones', 'cuestion-y-posturas', 'tesis-antitesis-sintesis'];
  const est = { avanceV: 1, vistas: { [U]: '2026-11-20' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'b' }])) } } };
  est.teoria[U].ideas['cuestion-y-posturas'].prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionTAD, 1); assert.equal(est.estudiadaTAD, 1);
  for (const i of ['tesis-razones', 'tesis-antitesis-sintesis']) {
    assert.equal(est.teoria[U].ideas[i].prediccion, undefined, `${i}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[i].hecha, true, `${i}: la idea sigue hecha`);
  }
  assert.equal(est.teoria[U].ideas['cuestion-y-posturas'].prediccion, 'b', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-20', 'terminó las tres de antes: conserva «Ya la estudié»');
  assert.equal(est.teoria[U].ideas['objecion-y-respuesta'], undefined, 'la idea nueva le queda por hacer');
  assert.equal(A.migrar(est), false, 'una sola vez');
  const otro = { avanceV: 1, teoria: { [U]: { ideas: { 'tesis-razones': { hecha: true } } } } };
  A.migrar(otro);
  assert.ok(!(otro.marcadas || {})[U], 'no terminó las tres: le quedan por hacer');
});

// 22 dic (etapa 18): Áreas y líneas notables, rehecha con sus cinco ids y otra Predice en cada uno; no sumó ideas.
test('Etapa 18, Áreas y líneas notables rehecha: predicciones viejas sin huella borradas una vez; las ideas siguen hechas', () => {
  const U = 'trigonometria.areas-y-lineas-notables';
  const IDS = ['area-dos-lados', 'heron-semiangulos', 'area-y-radios', 'cevianas', 'area-cuadrilatero'];
  const est = { avanceV: 1, marcadas: { [U]: '2026-11-20' }, teoria: { [U]: { ideas: Object.fromEntries(IDS.map(i => [i, { hecha: true, prediccion: 'b' }])) } } };
  est.teoria[U].ideas.cevianas.prediccionDe = 'h1';
  A.migrar(est);
  assert.equal(est.prediccionARL, 1);
  for (const i of IDS.filter(x => x !== 'cevianas')) {
    assert.equal(est.teoria[U].ideas[i].prediccion, undefined, `${i}: otra Predice, se vuelve a preguntar`);
    assert.equal(est.teoria[U].ideas[i].hecha, true, `${i}: la idea sigue hecha`);
  }
  assert.equal(est.teoria[U].ideas.cevianas.prediccion, 'b', 'con huella: la revisa la app');
  assert.equal(est.marcadas[U], '2026-11-20', '«Ya la estudié» no se toca');
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// 23 dic (tanda B3): Traslados y puntos cardinales, rehecha con sus tres ids; cambió la Predice de la torre y la del número.
test('Tanda B3, Traslados y puntos cardinales rehecha: se borran una vez las dos predicciones que cambiaron; la que pregunta lo mismo se queda', () => {
  const U = 'razonamiento-matematico.traslados-y-puntos-cardinales';
  const est = { avanceV: 1, marcadas: { [U]: '2026-11-20' }, teoria: { [U]: { ideas: Object.fromEntries(['camino-y-flecha', 'torre-que-se-muda', 'pasar-un-numero'].map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  const ideas = est.teoria[U].ideas;
  assert.equal(est.prediccionTRA, 1);
  assert.equal(ideas['camino-y-flecha'].prediccion, 'c', 'la misma pregunta: la respuesta vale');
  assert.equal(ideas['torre-que-se-muda'].prediccion, undefined);
  assert.equal(ideas['pasar-un-numero'].prediccion, undefined);
  assert.ok(Object.values(ideas).every(i => i.hecha), 'las ideas siguen hechas');
  assert.equal(est.marcadas[U], '2026-11-20', '«Ya la estudié» se queda');
  ideas['torre-que-se-muda'].prediccion = 'doble';
  assert.equal(A.migrar(est), false, 'una sola vez');
  assert.equal(ideas['torre-que-se-muda'].prediccion, 'doble', 'la respuesta nueva no se borra');
  const huella = { avanceV: 1, teoria: { [U]: { ideas: { 'torre-que-se-muda': { hecha: true, prediccion: 'c', prediccionDe: 'h1' } } } } };
  A.migrar(huella);
  assert.equal(huella.teoria[U].ideas['torre-que-se-muda'].prediccion, 'c', 'con huella: la revisa la app');
});
