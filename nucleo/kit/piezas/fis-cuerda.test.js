// Pruebas de la pieza «fis-cuerda» (Etapa 18, 22 dic): la soga, el resorte, la cuerda fija y el parlante se dibujan
// puros, sin NaN ni colores fijos, con alto fijo; los rótulos caben con 4 de margen y no se pisan, también en todas las
// figuras de «Ondas mecánicas y sonido»; la soga queda en su escala y los dibujos van marcados como de prueba.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
require('./ejes.js');
const P = require('./fis-cuerda.js');
const { W, H, X0, X1, Y0 } = P.constantes;

const onda = x => [x, 2 * Math.sin(Math.PI * x)];
const puntos = Array.from({ length: 81 }, (_, i) => onda(i * 0.05));
const MUESTRAS = [
  { escena: 'soga', largo: 4, perfil: puntos, fin: 'poste', regla: true, lazo: { x: 1.5, y: 2, color: 'i' }, fantasmasLazo: [-2, 2], marcas: [{ x: 0.5, y: 2, color: 'o', rotulo: 'cresta' }], avance: { texto: 'la cresta avanza', color: 'o' } },
  { escena: 'soga', largo: 4, perfil: puntos, fin: 'polea', union: 2, llaves: [{ de: 0.5, a: 2.5, y: 2, color: 'f', texto: 'λ = 2 m' }], alto: { x: 0.5, y: 2, color: 'i', texto: 'A = 2 cm' } },
  { escena: 'soga', largo: 4, perfiles: [{ puntos, discontinua: true }, { puntos: puntos.map(([x, y]) => [x, -y]) }], fin: 'nada', textos: [{ x: 160, y: 26, t: 'y = 2 · sen(2π · x − 4π · t)', ancla: 'middle' }] },
  { escena: 'resorte', largo: 4, espiras: Array.from({ length: 30 }, (_, i) => 0.1 + i * 0.13), marcada: 10, fantasmas: [1.2, 1.5], avance: { texto: 'la compresión avanza', color: 'o' } },
  { escena: 'fija', largo: 0.6, perfil: [[0, 0], [0.3, 1.5], [0.6, 0]], envolvente: [[0, 0], [0.3, 1.5], [0.6, 0]], nodos: [0, 0.6], vibrador: true, regla: true, textos: [{ x: 8, y: 22, t: '1 vientre · 100 Hz' }] },
  { escena: 'parlante', rmax: 10, r: 10, frentes: 4, textoR: 'r = 10 m', colorR: 'i', sonometro: '60 dB', colorS: 'f' },
  { escena: 'parlante', rmax: 10, r: 1, textoR: 'r = 1 m', colorR: 'i', sonometro: '80 dB', colorS: 'f' },
];
const pisa = (a, b) => a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;
const revisarCajas = (cs, que) => {
  for (const c of cs) assert.ok(c.x0 >= 4 - 1e-9 && c.x1 <= W - 4 + 1e-9 && c.y0 >= 4 - 1e-9 && c.y1 <= H - 4 + 1e-9, `${que}: «${c.t}» se sale`);
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) assert.ok(!pisa(cs[i], cs[j]), `${que}: «${cs[i].t}» pisa «${cs[j].t}»`);
};

test('registrada en el kit', () => assert.equal(Kit.piezas['fis-cuerda'], P));

test('los rótulos de las muestras caben con 4 de margen y no se pisan', () => {
  for (const d of MUESTRAS) revisarCajas(P.cajas(d, {}), d.escena);
});

test('la soga va en su escala: x de X0 a X1 y la altura con escalaY sobre Y0', () => {
  const s = P.dibujar({ escena: 'soga', largo: 4, perfil: [[0, 0], [2, 1], [4, 0]], fin: 'nada' }, {});
  const mitad = X0 + (X1 - X0) / 2;
  assert.ok(s.includes(`${Math.round(mitad * 100) / 100} ${Y0 - 7}`) || s.includes(`${mitad} ${Y0 - 7}`), 'el punto (2 m, 1 cm) cae en su lugar');
});

test('«Mira» con pasos: cada paso dibuja su escena y una gráfica se la pasa a la pieza «ejes»', () => {
  const d = { pasos: [MUESTRAS[0], MUESTRAS[5], { escena: 'grafica', ejes: { x: { min: 0, max: 1, paso: 0.5, nombre: 't', unidad: 's' }, y: { min: -2, max: 2, paso: 1, nombre: 'y', unidad: 'cm' }, curvas: [{ puntos: [[0, 0], [1, 0]] }] } }] };
  const a = P.dibujar(d, { paso: 0 }), b = P.dibujar(d, { paso: 1 }), c = P.dibujar(d, { paso: 2 });
  assert.notEqual(a, b);
  assert.match(b, /data-objeto="parlante"/);
  assert.ok(c.length > 100 && !/NaN|undefined/.test(c));
});

test('sin NaN ni colores fijos, alto fijo, puro, dibujos de prueba y texto alternativo', () => {
  for (const d of MUESTRAS) {
    const s = P.dibujar(d, {});
    assert.ok(!/NaN|undefined|Infinity/.test(s), d.escena);
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s), d.escena);
    assert.equal(s, P.dibujar(d, {}));
    assert.equal(s.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)[2], String(H));
    if (d.fin !== 'nada') assert.match(s, /data-prueba="si"/);
    const alt = P.alt(d, {});
    assert.ok(alt.length > 30 && !/NaN|undefined/.test(alt), `${d.escena}: «${alt}»`);
  }
});

test('todas las figuras de «Ondas mecánicas y sonido» con esta pieza: rótulos dentro y sin pisarse', () => {
  const def = require('../../../contenido/teoria/fisica/ondas-mecanicas.js');
  const figs = [];
  const juntar = (x, donde) => {
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x)) { x.forEach((y, i) => juntar(y, `${donde}[${i}]`)); return; }
    if (x.pieza === 'fis-cuerda' && x.datos) figs.push({ datos: x.datos, donde });
    for (const k of Object.keys(x)) if (k !== 'datos' && typeof x[k] === 'object') juntar(x[k], `${donde}.${k}`);
  };
  for (const idea of def.ideas) {
    juntar(idea, idea.id);
    for (const [m, n] of [['juega', 'dibujo']]) if (typeof idea[m][n] === 'function') {
      const c = idea[m].controles.find(k => k.min !== undefined);
      for (const v of c ? [c.min, c.max] : [undefined]) {
        const val = Object.fromEntries(idea[m].controles.map(k => [k.id, k.inicio]));
        if (c) val[c.id] = v;
        figs.push({ datos: idea[m][n](val).datos, donde: `${idea.id}.juega(${JSON.stringify(val)})` });
      }
    }
    for (const g of ['resuelve', 'ahoraTu']) for (let s = 0; s < 6; s++) {
      const caso = idea[g].generar(s);
      if (caso.dibujo && caso.dibujo.pieza === 'fis-cuerda') figs.push({ datos: caso.dibujo.datos, donde: `${idea.id}.${g}(${s})` });
    }
  }
  assert.ok(figs.length > 60, `pocas figuras: ${figs.length}`);
  for (const { datos, donde } of figs) {
    const pasos = Array.isArray(datos.pasos) ? datos.pasos.map((_, k) => ({ paso: k })) : [{}];
    for (const e of pasos) {
      revisarCajas(P.cajas(datos, e), `${donde} ${JSON.stringify(e)}`);
      const s = P.dibujar(datos, e);
      assert.ok(!/NaN|undefined|Infinity/.test(s), donde);
    }
  }
});
