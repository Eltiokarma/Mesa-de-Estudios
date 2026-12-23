// Pruebas de la pieza «rm-reloj-3d»: el respaldo plano (lo que se ve sin WebGL 2, en las miniaturas y en Node) dibuja las
// agujas y los arcos con los grados que da el motor de relojes (agujas, espejo, sectorMenor, horaMarcada); uno o dos
// relojes; el espejo invierte los números; la vista no cambia la figura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./rm-reloj-3d.js');
const Motor = require('../../../plantillas/relojes-calendarios/motor.js');

const uno = t => { const a = Motor.agujas(t);
  return { escala: 1, alt: `Reloj a ${t} min.`, relojes: [{ x: 0, horario: a.horario, minutero: a.minutero, manija: true, agujas: true,
    arco: Object.assign(Motor.sectorMenor(a), { papel: 'angulo', rot: `θ = ${a.menor}°` }) }] }; };
// Ángulo (grados del reloj) de la recta del centro (cx, cy) a un punto del SVG.
const rumbo = (cx, cy, x, y) => ((Math.atan2(x - cx, cy - y) * 180 / Math.PI) + 360) % 360;
const agujasDe = (s, cx, cy) => [...s.matchAll(new RegExp(`<line x1="${cx}" y1="${cy}" x2="([\\d.-]+)" y2="([\\d.-]+)" stroke="([^"]+)"`, 'g'))]
  .map(m => ({ g: rumbo(cx, cy, +m[1], +m[2]), color: m[3] }));
const cerca = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) < 0.5;

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['rm-reloj-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('un reloj: las agujas van a los grados del motor y el arco carmín abre el ángulo menor', () => {
  for (const t of [0, 150, 180, 610, 262, 719]) {
    const d = uno(t), s = P.dibujar(d), a = Motor.agujas(t);
    assert.match(s, /^<svg/); assert.match(s, /data-prueba="si"/); assert.doesNotMatch(s, /NaN|undefined/);
    const ag = agujasDe(s, 160, 128);
    assert.equal(ag.length, 2, `${t}: dos agujas`);
    assert.ok(cerca(ag.find(x => /c-i/.test(x.color)).g, a.horario), `${t}: horario`);
    assert.ok(cerca(ag.find(x => /c-o/.test(x.color)).g, a.minutero), `${t}: minutero`);
    if (a.menor > 0.01) assert.match(s, /<path d="M160 128[^"]*" fill="var\(--c-h/); else assert.doesNotMatch(s, /<path /);
  }
  assert.match(P.dibujar(uno(610)), /θ = 115°/);
  assert.equal(P.alt(uno(150)), 'Reloj a 150 min.');
});

test('el espejo: dos relojes, el reflejado con los números al revés (el 3 a la izquierda) y sus agujas de 720 − t', () => {
  const t = 150, a = Motor.agujas(t), e = Motor.agujas(Motor.espejo(t).minutos);
  const d = { escala: 0.78, alt: 'espejo', relojes: [{ x: -2.12, horario: a.horario, minutero: a.minutero, rotulo: 'el reloj' },
    { x: 2.12, horario: e.horario, minutero: e.minutero, espejo: true, rotulo: 'en el espejo' }] };
  const s = P.dibujar(d);
  assert.match(s, /data-objeto="reloj en el espejo"/);
  // En el reloj de la derecha (centro 238, 104), el 3 queda a la izquierda del centro.
  const tres = [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>3<\/text>/g)].map(m => +m[1]);
  assert.ok(tres.some(x => x > 82 && x < 160), 'el 3 del primer reloj, a la derecha de su centro');
  assert.ok(tres.some(x => x > 160 && x < 238), 'el 3 del espejo, a la izquierda de su centro');
  const ag = agujasDe(s, 238, 104);
  assert.ok(cerca(ag.find(x => /c-o/.test(x.color)).g, 360 - a.minutero), 'minutero reflejado');
  assert.ok(cerca(ag.find(x => /c-i/.test(x.color)).g, 360 - a.horario), 'horario reflejado');
});

test('el reloj que se adelanta: agujas en tinta, el minutero real translúcido y el arco gris del adelanto', () => {
  const a = Motor.agujas(180), m = Motor.horaMarcada({ inicio: 0, transcurrido: 3, a: 4, cada: 1, tipo: 'adelanta' }), b = Motor.agujas(m.marcada);
  const d = { escala: 0.78, alt: 'adelanto', relojes: [{ x: -2.12, horario: a.horario, minutero: a.minutero, tinta: true, manija: true },
    { x: 2.12, horario: b.horario, minutero: b.minutero, tinta: true, fantasma: a.minutero, arco: { desde: a.minutero, abre: 6 * m.desfase, papel: 'tenue', rot: '+12 min' } }] };
  const s = P.dibujar(d);
  assert.match(s, /stroke-dasharray="5 4"/);
  assert.match(s, /\+12 min/);
  assert.equal(b.minutero, 72);                       // 3:12: el minutero gira 6° × 12 = 72° desde el de la hora real
  assert.doesNotMatch(s, /--c-o|--c-i/);
});

test('girar no cambia la figura; la forma solo cambia si cambian los objetos', () => {
  const a = uno(150), b = Object.assign(uno(150), { vista: { giro: 70, inclinacion: -30 } });
  assert.equal(P.dibujar(a), P.dibujar(b));
  assert.equal(P.forma(uno(150)), P.forma(uno(400)));   // el reloj corre: solo mueve agujas y arco
});

test('vida: el camino corto de las agujas y el encuentro (θ bajo 3°) solo con el ángulo carmín', () => {
  assert.equal(P.corto(354, 0), 360);          // del 59 al 0: sigue 6° hacia adelante, no da la vuelta
  assert.equal(P.corto(0, 354), -6);
  assert.equal(P.corto(10, 190), 190);         // media vuelta: va por un lado, sin saltos
  assert.equal(P.corto(725, 5), 725);
  const a = Motor.agujas(262);                 // 4:22, casi juntas (θ = 1°)
  assert.equal(P.seJuntan({ arco: Object.assign(Motor.sectorMenor(a), { papel: 'angulo' }) }), true);
  assert.equal(P.seJuntan({ arco: Object.assign(Motor.sectorMenor(Motor.agujas(261)), { papel: 'angulo' }) }), false);
  assert.equal(P.seJuntan({ arco: { desde: 0, abre: 1, papel: 'tenue' } }), false);
  assert.equal(P.seJuntan({}), false);
});
