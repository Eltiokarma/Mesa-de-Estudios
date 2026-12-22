// Pruebas de la pieza «rm-balanza-3d»: el respaldo plano (lo que se ve sin WebGL 2, en las miniaturas y en Node) muestra
// lo que calcula el motor de cortes y pesadas (escenaMesa): los cortes hechos y los trozos, las estacas plantadas en la
// línea y en el cerco, las monedas de cada platillo con su color (sospechosa, descartada, hallada), la inclinación del
// brazo y dónde va cada pesa. Girar no cambia la figura; la forma solo cambia con el caso o la cantidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./rm-balanza-3d.js');
const M = require('../../../plantillas/cortes-pesadas/motor.js');

const datos = (caso, n, t) => Object.assign(M.escenaMesa({ caso, n, t }), { alt: `${caso} ${n} ${t}` });
const cuenta = (s, re) => (s.match(re) || []).length;

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['rm-balanza-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('ningún caso dibuja NaN ni undefined, y todos traen el objeto de prueba', () => {
  for (const caso of ['varilla', 'aro', 'estacas', 'falsa', 'pesas']) for (const n of [2, 3, 9, 10, 27]) for (const t of [0, 1.7, 5, 9.9, 12]) {
    const s = P.dibujar(datos(caso, n, t));
    assert.match(s, /^<svg/); assert.match(s, /data-prueba="si"/);
    assert.doesNotMatch(s, /NaN|undefined|Infinity/, `${caso} ${n} ${t}`);
  }
});

test('varilla y aro: una marca violeta por corte hecho, y los trozos que da el motor', () => {
  const v = datos('varilla', 6, 5), s = P.dibujar(v);          // 2 cortes de 5, 3 trozos
  assert.equal(cuenta(s, /class="kit-corte"/g), 2);
  assert.match(s, /c = 2 de 5 cortes/); assert.match(s, />3 trozos</);
  assert.match(P.dibujar(datos('varilla', 6, 12)), /c = 5 de 5 cortes[\s\S]*6 trozos/);
  const a = P.dibujar(datos('aro', 6, 2));                     // el primer corte: el aro se abre, 1 trozo
  assert.equal(cuenta(a, /class="kit-corte"/g), 1); assert.match(a, />1 trozo</);
  assert.match(P.dibujar(datos('aro', 6, 12)), /c = 6 de 6 cortes/);
});

test('estacas: las plantadas de la línea (n + 1) y del cerco (n)', () => {
  const s = P.dibujar(datos('estacas', 6, 12));
  assert.match(s, /línea: 7 de 7 estacas/); assert.match(s, /cerco: 6 de 6 estacas/);
  assert.equal(cuenta(s, /class="kit-estaca"/g), 13);
  assert.equal(cuenta(P.dibujar(datos('estacas', 6, 5)), /class="kit-estaca"/g), 3 + 3);
});

test('moneda falsa: monedas por platillo, colores de sospechosa y descartada, brazo con los grados del motor', () => {
  const d = datos('falsa', 9, 0), s = P.dibujar(d);
  assert.equal(cuenta(s, /class="kit-moneda"/g), 9);
  assert.match(s, /data-grados="-14"/);                        // 1, 2, 3 contra 4, 5, 6 (con la falsa, que pesa más): baja la derecha
  assert.equal(cuenta(s, /fill="var\(--c-o/g), 9);
  const e = P.dibujar(datos('falsa', 9, 2.5));                 // ya se sabe: siguen 4, 5 y 6
  assert.equal(cuenta(e, /class="kit-moneda"[^>]*fill="var\(--c-o/g), 3);
  assert.equal(cuenta(e, /class="kit-moneda"[^>]*fill="var\(--tenue/g), 6);
  const f = P.dibujar(datos('falsa', 9, 12));
  assert.match(f, /data-m="6"[^>]*fill="var\(--c-f/); assert.match(f, /la falsa: n\.º 6, en 2 pesadas/);
});

test('pesas: cada pesa en el lugar que da el motor y el brazo en equilibrio al final', () => {
  const s = P.dibujar(datos('pesas', 5, 12));
  assert.match(s, /data-pesa="9" data-lugar="otro"/); assert.match(s, /data-pesa="3" data-lugar="junto"/); assert.match(s, /data-pesa="1" data-lugar="junto"/);
  assert.match(s, /data-grados="0"/); assert.match(s, /5 kg/);
  const a = P.dibujar(datos('pesas', 5, 0));
  assert.match(a, /data-pesa="9" data-lugar="mesa"/); assert.match(a, /data-grados="14"/);
  assert.match(P.dibujar(datos('pesas', 14, 12)), /data-grados="14"/);   // 14 kg no se equilibra con 1, 3 y 9
});

test('el brazo baja de verdad el lado que el motor dice (platillo)', () => {
  assert.ok(P.platillo(-1, 14).y < P.platillo(1, 14).y);
  assert.ok(P.platillo(-1, -14).y > P.platillo(1, -14).y);
  assert.equal(P.platillo(-1, 0).y, P.platillo(1, 0).y);
});

test('girar no cambia la figura; la forma solo cambia con el caso o la cantidad', () => {
  const a = datos('falsa', 9, 5), b = Object.assign(datos('falsa', 9, 5), { vista: { giro: 70, inclinacion: -30 } });
  assert.equal(P.dibujar(a), P.dibujar(b));
  assert.equal(P.forma(datos('varilla', 6, 0)), P.forma(datos('varilla', 6, 9)));   // el tiempo corre: solo mueve
  assert.notEqual(P.forma(datos('varilla', 6, 0)), P.forma(datos('varilla', 7, 0)));
  assert.notEqual(P.forma(datos('varilla', 6, 0)), P.forma(datos('aro', 6, 0)));
  assert.equal(P.alt(a), 'falsa 9 5');
});

test('el arrastre de la mesa usa las mismas medidas que la pieza: la sierra sobre el corte k deja k cortes', () => {
  const def = require('../../../contenido/teoria/razonamiento-matematico/cortes-y-pesadas.js');
  const mesa = def.laboratorio.find(m => m.pieza === 'rm-balanza-3d'), mover = mesa.arrastres3d[0].mover, Md = P.MEDIDAS;
  for (const n of [3, 6, 10]) for (let k = 1; k < n; k++) {
    const t = mover({ x: -Md.varilla / 2 + Md.varilla * k / n, y: 0, z: 0 }, { s: 'varilla', n, t: 0 }).t;
    assert.equal(M.escenaMesa({ caso: 'varilla', n, t }).hechos, k, `varilla ${k} de ${n}`);
    const a = 2 * Math.PI * (k + 0.5) / n, ta = mover({ x: Md.aro * Math.cos(a), y: 0, z: Md.aroZ - Md.aro * Math.sin(a) }, { s: 'aro', n, t: 0 }).t;
    assert.equal(M.escenaMesa({ caso: 'aro', n, t: ta }).hechos, k + 1, `aro ${k} de ${n}`);
    const te = mover({ x: -Md.linea / 2 + Md.linea * k / n, y: 0, z: 1 }, { s: 'estacas', n, t: 0 }).t;
    assert.equal(M.escenaMesa({ caso: 'estacas', n, t: te }).abierta.plantadas, k + 1, `estacas ${k} de ${n}`);
  }
  assert.deepEqual(mover({ x: 0, y: 0, z: 0 }, { s: 'falsa', n: 9, t: 0 }), {});
});
