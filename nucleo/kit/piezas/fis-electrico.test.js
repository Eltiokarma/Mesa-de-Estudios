// Pruebas de la pieza «fis-electrico»: cada escena cabe en el lienzo con 4 de margen, ningún rótulo pisa a otro ni a un
// objeto, el largo del alambre es proporcional a su fracción, el diámetro crece con la raíz del área, los puntos de la
// gráfica están a escala, el brillo del foco crece con su número, la pila invertida se marca, sin NaN ni colores fijos,
// alto fijo, pureza, texto alternativo y marca de dibujo de prueba. Las figuras de la unidad se prueban en
// contenido/teoria/fisica/corriente-y-circuitos.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-electrico.js');

const o = 'objeto';
const CASOS = [
  { estilo: o, fuente: { n: 2, rotulo: '2 pilas' }, serie: [{ tipo: 'A', lectura: '0,6 A' }, { tipo: 'foco', brillo: 0.5 }], interruptor: 'cerrado' },
  { estilo: o, fuente: { n: 3, rotulo: '3 pilas', invertidas: [1] }, serie: [{ tipo: 'A', lectura: '0,6 A' }, { tipo: 'foco', brillo: 0 }, { tipo: 'A', lectura: '? A' }], interruptor: 'abierto' },
  { estilo: o, fuente: { n: 4, rotulo: '6 V' }, serie: [{ tipo: 'A', lectura: '2 A' }, { tipo: 'alambre', k: 0.5, rotulo: 'L = 0,75 m', voltimetro: '6 V' }] },
  { estilo: 'esquema', fuente: { rotulo: '12 V', corriente: '6 A' }, ramas: [{ tipo: 'foco', brillo: 0.6, rotulo: '4 Ω', corriente: '3 A' }, { tipo: 'foco', brillo: 0.6, rotulo: '4 Ω', corriente: '3 A' }] },
  { estilo: 'esquema', fuente: { rotulo: 'ε = 6 V', r: 'r = 1 Ω', voltimetro: '5 V' }, serie: [{ tipo: 'A', lectura: '1 A' }, { tipo: 'R', rotulo: '5 Ω' }], interruptor: 'cerrado' },
  { estilo: o, fuente: { n: 4, tipo: 'bateria', rotulo: '4 pilas', voltimetro: '5 V' }, serie: [{ tipo: 'A', lectura: '1 A' }, { tipo: 'R', rotulo: '5 Ω' }], interruptor: 'abierto' },
  { estilo: 'esquema', fuente: { rotulo: '12 V' }, serie: [{ tipo: 'R', rotulo: '2 Ω', corriente: '2,4 A' }], ramas: [[{ tipo: 'R', rotulo: '4 Ω', corriente: '1,8 A' }], [{ tipo: 'pila', rotulo: '6 V', invertida: true }, { tipo: 'R', rotulo: '2 Ω' }]] },
  { estilo: 'esquema', fuente: { rotulo: '9 V' }, serie: [{ tipo: 'R', rotulo: '2 Ω', voltimetro: '4 V' }, { tipo: 'pila', invertida: true, rotulo: '3 V' }, { tipo: 'R', rotulo: '1 Ω' }] },
  { estilo: 'esquema', fuente: { rotulo: '12 V' }, ramas: [{ tipo: 'R', rotulo: '2 Ω' }, { tipo: 'R', rotulo: '3 Ω' }, { tipo: 'R', rotulo: '6 Ω' }] },
  { estilo: o, fuente: { tipo: 'bateria', n: 2, rotulo: '12 V' }, serie: [{ tipo: 'foco', brillo: 0.3, rotulo: '4 V', color: 'o' }, { tipo: 'foco', brillo: 0.3, rotulo: '4 V', color: 'o' }, { tipo: 'foco', brillo: 0.3, rotulo: '4 V', color: 'o' }], abajo: { tipo: 'A', lectura: '1 A' } },
  { escena: 'alambres', alambres: [{ largo: 0.5, area: 1, titulo: 'antes: 0,75 m; 0,275 mm²', abajo: 'con 6 V pasan 2 A' }, { largo: 0.5, area: 2, titulo: 'ahora: 0,75 m; 0,55 mm²', abajo: 'con 6 V pasan ? A' }] },
  { escena: 'aparatos', aparatos: [{ tipo: 'foco', brillo: 0.3, titulo: 'foco A', placa: ['220 V', '25 W'] }, { tipo: 'foco', brillo: 1, titulo: 'foco B', placa: ['220 V', '100 W'], abajo: 'en serie: 4 W' }] },
  { escena: 'aparatos', aparatos: [{ tipo: 'hervidor', titulo: 'hervidor', placa: ['220 V', '1100 W'], abajo: '3 minutos encendido' }, { tipo: 'pila', titulo: 'pila AA', placa: ['1,5 V'] }] },
  { escena: 'grafica', x: { max: 4, paso: 1 }, y: { max: 12, paso: 3 }, rectas: [{ puntos: [[0, 0], [4, 12]], rotulo: 'alambre A', en: [2.2, 5], color: 'i' }], puntos: [{ x: 2, y: 6, guias: true }] },
  { escena: 'nudo', cables: [{ lado: 'izq', entra: true, texto: '5 A' }, { lado: 'arr', entra: true, texto: '2 A' }, { lado: 'der', entra: false, texto: '4 A' }, { lado: 'aba', entra: false, texto: '?' }] },
];

test('registrada en el kit', () => assert.equal(Kit.piezas['fis-electrico'], P));

test('todo cabe con 4 de margen y ningún rótulo pisa a otro ni a un objeto', () => {
  const { W, ALTO } = P.constantes;
  CASOS.forEach((d, k) => {
    const { cajas, formas } = P.cajas(d);
    for (const c of [...cajas, ...formas]) assert.ok(c.x0 >= 3.5 && c.x1 <= W - 3.5 && c.y0 >= 3.5 && c.y1 <= ALTO - 3.5, `caso ${k}: «${c.t || 'objeto'}» se sale ${JSON.stringify(c)}`);
    const choca = (a, b) => a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1;
    for (let i = 0; i < cajas.length; i++) {
      for (let j = i + 1; j < cajas.length; j++) assert.ok(!choca(cajas[i], cajas[j]), `caso ${k}: «${cajas[i].t}» pisa «${cajas[j].t}»`);
      for (const f of formas.filter(q => !q.fondo)) assert.ok(!choca(cajas[i], f), `caso ${k}: «${cajas[i].t}» sobre ${f.t}`);
    }
  });
});

test('el largo del alambre sobre la regla es proporcional a su fracción, y en «alambres» el diámetro crece con la raíz del área', () => {
  const largo = k => +P.dibujar({ serie: [{ tipo: 'alambre', k }] }).match(/data-largo="([\d.]+)"/)[1];
  assert.ok(Math.abs(largo(1) / largo(0.5) - 2) < 0.01 && Math.abs(largo(0.75) / largo(0.25) - 3) < 0.01);
  const s = P.dibujar({ escena: 'alambres', alambres: [{ largo: 0.4, area: 1 }, { largo: 0.8, area: 4 }] });
  const m = [...s.matchAll(/data-largo="([\d.]+)" data-diametro="([\d.]+)"/g)].map(x => [+x[1], +x[2]]);
  assert.ok(Math.abs(m[1][0] / m[0][0] - 2) < 0.01, 'largo');
  assert.ok(Math.abs(m[1][1] / m[0][1] - 2) < 0.01, 'cuatro veces el área: doble diámetro');
});

test('los puntos de la gráfica están a escala y el brillo del foco crece con su número', () => {
  const xy = (x, y) => P.dibujar({ escena: 'grafica', x: { max: 4, paso: 1 }, y: { max: 12, paso: 3 }, puntos: [{ x, y }] }).match(/data-punto="1" cx="([\d.]+)" cy="([\d.]+)"/).slice(1).map(Number);
  assert.ok(Math.abs((xy(4, 3)[0] - xy(2, 3)[0]) - (xy(2, 3)[0] - xy(0, 3)[0])) < 0.05);
  assert.ok(Math.abs((xy(1, 3)[1] - xy(1, 9)[1]) - 2 * (xy(1, 3)[1] - xy(1, 6)[1])) < 0.05);
  const rayo = b => { const s = P.dibujar({ serie: [{ tipo: 'foco', brillo: b }] }), m = s.match(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="var\(--c-f\)"/); return m ? Math.hypot(m[3] - m[1], m[4] - m[2]) : 0; };
  assert.equal(rayo(0), 0);
  assert.ok(rayo(0.2) < rayo(0.6) && rayo(0.6) < rayo(1));
});

test('la pila invertida se marca, y el interruptor abierto se distingue del cerrado', () => {
  assert.equal((P.dibujar(CASOS[1]).match(/data-invertida="1"/g) || []).length, 1);
  assert.match(P.dibujar(CASOS[1]), /data-abierto="1"/);
  assert.match(P.dibujar(CASOS[0]), /data-abierto="0"/);
});

test('sin NaN ni colores fijos, alto fijo, puro, con texto alternativo y marca de prueba', () => {
  const altos = new Set();
  for (const d of [...CASOS, {}, { escena: 'grafica' }, { escena: 'alambres' }, { escena: 'aparatos' }, { escena: 'nudo' }, { pasos: [CASOS[0], CASOS[3]] }]) {
    const s = P.dibujar(d, { paso: 1 });
    assert.ok(!/NaN|undefined|Infinity|_\{/.test(s), JSON.stringify(d).slice(0, 50));
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s));
    assert.equal(s, P.dibujar(d, { paso: 1 }));
    assert.match(s, /data-prueba=/);
    altos.add(s.match(/height="([\d.]+)"/)[1]);
    assert.ok(P.alt(d).length > 15);
  }
  assert.equal(altos.size, 1);
});
