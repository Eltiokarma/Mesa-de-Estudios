// Pruebas de la pieza «fis-termo»: cada escena cabe en el lienzo con 4 de margen, ningún rótulo pisa a otro, el alto del
// gas es proporcional a su volumen, los puntos del diagrama P–V están en su P y su V, las barras comparten escala, el
// ancho de las flechas del motor es proporcional a su energía, sin NaN ni colores fijos, alto fijo, pureza, texto
// alternativo y marca de dibujo de prueba. Las figuras de la unidad se prueban en contenido/teoria/fisica/termodinamica.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-termo.js');

const PV = { tipo: 'pv', x: { max: 8, paso: 2 }, y: { max: 400, paso: 100 }, puntos: [{ V: 4, P: 100, guias: true }] };
const CASOS = [
  { escena: 'cilindro', cil: { V: 4, P: 'P = 100 kPa', T: 'T = 400 K' }, panel: PV },
  { escena: 'cilindro', cil: { V: 6, pesa: true, P: 'P = 200 kPa', T: 'T = 300 K', W: { texto: 'W = 600 J' } }, panel: { tipo: 'pv', x: { max: 8, paso: 2 }, y: { max: 400, paso: 100 }, areas: [{ puntos: [[3, 200], [6, 200]], rotulo: 'W' }], caminos: [{ puntos: [[3, 200], [6, 200]] }] } },
  { escena: 'cilindro', cil: { V: 4, fuego: true, P: 'P = 100 kPa', Q: { texto: 'Q = 400 J' }, W: { texto: 'W = 100 J' } }, panel: { tipo: 'barras', max: 600, nota: 'Q > 0 entra; W > 0 sale', barras: [{ rotulo: 'Q', valor: 400, texto: '400 J', color: 'f' }, { rotulo: 'W', valor: 100, texto: '100 J' }, { rotulo: 'ΔU', valor: 300, texto: '300 J', tenue: true }] } },
  { escena: 'cilindro', cil: { V: 3, traba: true, fuego: true, Q: { texto: 'Q = 300 J' } }, panel: { tipo: 'barras', max: 400, barras: [{ rotulo: 'Q', valor: 300, texto: '300 J', color: 'f' }, { rotulo: 'W', valor: 0, texto: '0 J' }, { rotulo: 'ΔU', valor: 300, texto: '300 J', tenue: true }] } },
  { escena: 'cilindro', cil: { V: 5, funda: true, T: 'T = 280 K', W: { texto: 'W = 300 J' } }, panel: { tipo: 'barras', max: 400, barras: [{ rotulo: 'Q', valor: 0, texto: '0 J', color: 'f' }, { rotulo: 'W', valor: 300, texto: '300 J' }, { rotulo: 'ΔU', valor: -300, texto: '−300 J', tenue: true }] } },
  { escena: 'cilindro', cil: { V: 2, Q: { texto: 'Q = 200 J', sale: true }, W: { texto: 'W = −100 J', baja: true } } },
  { escena: 'dos', cils: [{ V: 2, titulo: 'cilindro A', P: 'P = 300 kPa', T: 'T = 300 K', abajo: '2 L' }, { V: 6, titulo: 'cilindro B', P: 'P = 100 kPa', T: 'T = 300 K', abajo: '6 L' }] },
  { escena: 'pv', x: { max: 8, paso: 1 }, y: { max: 400, paso: 100 }, caminos: [{ puntos: [[2, 100], [2, 300], [6, 300]], rotulo: 'camino A', en: [4, 300] }, { puntos: [[2, 100], [6, 100], [6, 300]], punteado: true }], areas: [{ puntos: [[2, 300], [6, 300]], rotulo: 'W = 1200 J', en: [4, 150] }], puntos: [{ V: 2, P: 100, rotulo: '1', lado: 'izq' }, { V: 6, P: 300, rotulo: '2' }] },
  { escena: 'pv', x: { max: 8, paso: 1 }, y: { max: 400, paso: 100 }, caminos: [{ puntos: [[2, 100], [2, 300], [5, 300], [5, 100], [2, 100]] }], areas: [{ puntos: [[2, 100], [2, 300], [5, 300], [5, 100]], cerrada: true, rotulo: 'W neto', en: [3.5, 200] }] },
  { escena: 'pv', x: { max: 8, paso: 1 }, y: { max: 400, paso: 100 }, curvas: [{ puntos: [[2, 300], [3, 200], [4, 150], [6, 100]], rotulo: 'T = 600 K', en: [6, 100] }], areas: [{ puntos: [[6, 100], [2, 100]], negativa: true, rotulo: 'W < 0', en: [4, 50] }], caminos: [{ puntos: [[6, 100], [2, 100]] }] },
  { escena: 'motor', qcal: 1000, w: 400, qfrio: 600, tcal: 'T_{cal} = 500 K', tfrio: 'T_{frío} = 300 K', textoQcal: 'Q_{cal} = 1000 J', textoW: 'W = 400 J', textoQfrio: 'Q_{frío} = 600 J' },
  { escena: 'motor', modo: 'refri', qcal: 500, w: 100, qfrio: 400, textoQcal: 'Q_{cal} = 500 J', textoW: 'W = 100 J', textoQfrio: 'Q_{frío} = 400 J' },
];

test('registrada en el kit', () => assert.equal(Kit.piezas['fis-termo'], P));

test('todo cabe con 4 de margen y ningún rótulo pisa a otro', () => {
  const { W, ALTO } = P.constantes;
  CASOS.forEach((d, k) => {
    const { cajas, formas } = P.cajas(d);
    for (const c of [...cajas, ...formas]) assert.ok(c.x0 >= 3.5 && c.x1 <= W - 3.5 && c.y0 >= 3.5 && c.y1 <= ALTO - 3.5, `caso ${k} ${d.escena}: «${c.t || 'objeto'}» se sale ${JSON.stringify(c)}`);
    for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
      const a = cajas[i], b = cajas[j];
      assert.ok(!(a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1), `caso ${k} ${d.escena}: «${a.t}» pisa «${b.t}»`);
    }
  });
});

test('el alto del gas es proporcional a su volumen', () => {
  const altos = [2, 4, 6].map(V => +P.dibujar({ escena: 'cilindro', cil: { V } }).match(/<rect x="[\d.]+" y="[\d.]+" width="56" height="([\d.]+)" fill="currentColor" fill-opacity="0.07"/)[1] + 1);
  assert.ok(Math.abs(altos[1] / altos[0] - 2) < 0.02 && Math.abs(altos[2] / altos[0] - 3) < 0.02, altos.join(' '));
});

test('los puntos del diagrama P–V están en su P y su V', () => {
  const cs = V => +P.dibujar({ escena: 'pv', x: { max: 8, paso: 1 }, y: { max: 400, paso: 100 }, puntos: [{ V, P: 100 }] }).match(/<circle cx="([\d.]+)"/)[1];
  const ys = p => +P.dibujar({ escena: 'pv', x: { max: 8, paso: 1 }, y: { max: 400, paso: 100 }, puntos: [{ V: 2, P: p }] }).match(/<circle cx="[\d.]+" cy="([\d.]+)"/)[1];
  assert.ok(Math.abs((cs(6) - cs(2)) - 2 * (cs(4) - cs(2))) < 0.05);
  assert.ok(Math.abs((ys(100) - ys(300)) - 2 * (ys(100) - ys(200))) < 0.05);
});

test('las barras comparten escala y la negativa baja', () => {
  const s = P.dibujar(CASOS[4]);
  const rs = [...s.matchAll(/<rect x="[\d.]+" y="([\d.]+)" width="26" height="([\d.]+)"/g)].map(m => [+m[1], +m[2]]);
  assert.equal(rs.length, 2);
  assert.ok(Math.abs(rs[0][1] - rs[1][1]) < 0.02);
  assert.ok(rs[1][0] > rs[0][0] + rs[0][1] - 0.5, 'ΔU negativa debe ir bajo la línea');
});

test('en el motor, Q_cal = W + Q_frío se ve en el ancho de las flechas', () => {
  const s = P.dibujar(CASOS[10]);
  const anchos = [...s.matchAll(/<path d="M([\d.]+) [\d.]+L[\d.]+ [\d.]+L[\d.]+ [\d.]+L[\d.]+ [\d.]+L[\d.]+ [\d.]+L[\d.]+ [\d.]+L([\d.]+) /g)].map(m => Math.abs(+m[1] - +m[2]));
  assert.equal(anchos.length, 3);
  const v = anchos.map(a => (a - 4) / 16 * 1000);
  // Las dos primeras van de arriba abajo (ancho en x); la de W va a la derecha (ancho en y, se mide aparte).
  assert.ok(Math.abs(v[0] - 1000) < 1 && Math.abs(v[1] - 600) < 1, v.join(' '));
});

test('sin NaN ni colores fijos, alto fijo, puro, con texto alternativo y marca de prueba', () => {
  const altos = new Set();
  for (const d of [...CASOS, {}, { escena: 'pv' }, { escena: 'dos' }, { escena: 'motor' }, { pasos: [CASOS[0], CASOS[1]] }]) {
    const s = P.dibujar(d, { paso: 1 });
    assert.ok(!/NaN|undefined|Infinity|_\{/.test(s), JSON.stringify(d).slice(0, 40));
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s));
    assert.ok(!/<tspan[^>]* x=/.test(s));
    assert.equal(s, P.dibujar(d, { paso: 1 }));
    assert.match(s, /data-prueba=/);
    altos.add(s.match(/height="([\d.]+)"/)[1]);
    assert.ok(P.alt(d).length > 15);
  }
  assert.equal(altos.size, 1);
});

// Auditoría del 3 dic: la misma cantidad de gas se dibuja con el mismo número de partículas, en 2 L o en 6 L (con una
// grilla de densidad fija, el cilindro B de la Predice 1 tenía el triple), todas dentro del gas y lejos del termómetro.
test('la misma cantidad de gas lleva las mismas partículas, dentro del gas y sin pisar el termómetro', () => {
  const cuenta = V => (P.dibujar({ escena: 'cilindro', cil: { V } }).match(/data-particula/g) || []).length;
  const n = [1, 2, 3, 4.5, 6].map(cuenta);
  assert.ok(n[0] > 0 && n.every(x => x === n[0]), `partículas por volumen: ${n}`);
  const dos = P.dibujar({ escena: 'dos', cils: [{ V: 2 }, { V: 6 }] });
  assert.equal((dos.match(/data-particula/g) || []).length, 2 * n[0]);
  for (const V of [1, 2, 6]) {
    const s = P.dibujar({ escena: 'cilindro', cil: { V } });
    const gas = s.match(/<rect x="([\d.]+)" y="([\d.]+)" width="56" height="([\d.]+)" fill="currentColor" fill-opacity="0.07"/).slice(1).map(Number);
    const ter = s.match(/data-prueba="termometro"><rect x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/).slice(1).map(Number);
    for (const m of s.matchAll(/<circle data-particula="1" cx="([\d.]+)" cy="([\d.]+)"/g)) {
      const [cx, cy] = [+m[1], +m[2]];
      assert.ok(cy - 2.2 >= gas[1] && cy + 2.2 <= gas[1] + gas[2] + 1 && cx - 2.2 >= gas[0] && cx + 2.2 <= gas[0] + 56, `V = ${V}: partícula fuera del gas (${cx}, ${cy})`);
      assert.ok(cx - 2.2 > ter[0] + ter[1] + 1, `V = ${V}: partícula sobre el termómetro (${cx})`);
    }
  }
});

// Auditoría del 3 dic: en un ciclo chico las puntas de los tramos cortos se pisaban en las esquinas.
test('en un ciclo chico, las flechas van solo en los tramos largos y no se pisan', () => {
  const rect = (V1, V2, P1, P2) => [[V1, P1], [V1, P2], [V2, P2], [V2, P1], [V1, P1]];
  const flechas = d => (P.dibujar(d).match(/<path d="M[^"]*Z" fill="currentColor" stroke="currentColor" stroke-width="2"/g) || []).length;
  const chico = { escena: 'cilindro', cil: { V: 4 }, panel: { tipo: 'pv', x: { max: 7, paso: 1, cada: 2 }, y: { max: 500, paso: 100, cada: 2 }, caminos: [{ puntos: rect(2, 4, 100, 200) }] } };
  const grande = { escena: 'pv', x: { max: 8, paso: 1 }, y: { max: 400, paso: 100 }, caminos: [{ puntos: rect(2, 6, 100, 300) }] };
  assert.ok(flechas(chico) >= 1 && flechas(chico) < 4, `ciclo chico: ${flechas(chico)} flechas`);
  assert.equal(flechas(grande), 4);
});
test('barras: Q violeta, W bloque macizo de tinta y ΔU hueco con rayas (se separan por la forma, sin color nuevo)', () => {
  const panel = { tipo: 'barras', max: 500, barras: [{ rotulo: 'Q', valor: 500, texto: '500 J', color: 'f' }, { rotulo: 'W', valor: 200, texto: '200 J' }, { rotulo: 'ΔU', valor: 300, texto: '300 J', tenue: true }] };
  const s = P.dibujar({ escena: 'cilindro', cil: { V: 4 }, panel });
  const rs = [...s.matchAll(/<rect x="[\d.]+" y="[\d.]+" width="26" height="[\d.]+"[^>]*>/g)].map(m => m[0]);
  assert.equal(rs.length, 3);
  assert.match(rs[0], /fill="var\(--c-f\)" fill-opacity="0.3"/);
  assert.match(rs[1], /fill="currentColor" fill-opacity="0.9"/);
  assert.match(rs[2], /fill="none"/); assert.ok(!/dasharray/.test(rs[2]), 'el borde de ΔU va entero');
  assert.equal((s.match(/data-prueba="rayas"/g) || []).length, 1);
  const lineas = s.match(/<g data-prueba="rayas">(.*?)<\/g>/)[1].match(/<line/g).length;
  assert.ok(lineas >= 8, `${lineas} rayas`);
  assert.ok(!/var\(--c-d\)/.test(s), 'sin verde');
  // Una barra en 0 (la que una Predice deja en «?») no dibuja bloque ni rayas.
  const oculta = P.dibujar({ escena: 'cilindro', cil: { V: 4 }, panel: Object.assign({}, panel, { barras: panel.barras.map(b => (b.tenue ? Object.assign({}, b, { valor: 0, texto: '?' }) : b)) }) });
  assert.equal((oculta.match(/data-prueba="rayas"/g) || []).length, 0);
});
