// Pruebas de la pieza «arit-proporcion» (Razones y proporciones): limpia, pura, de alto fijo, marcada como dibujo de
// prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números y no a ojo
// (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que la usan (Lee, el juego en
// toda su grilla, la predicción, «Mira» paso a paso, la regla, «En el mundo», los ejemplos, «Así se resuelve» y «Ahora tú»
// en 60 semillas). Además: los papeles de color y que nada de lo que se ve antes de responder trae violeta. Usa las cajas
// y las pruebas comunes de rm-pruebas.js (sin verde ni carmín, como esta pieza).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./arit-proporcion.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'jarras', max: 12, jarras: [{ alto: 12, lleno: 12, marcas: 1, papel: 'dato', rotulo: 'Jarra 1: 12 vasos' }, { alto: 12, lleno: 4, marcas: 1, papel: 'factor', rotulo: 'Jarra 2: 4 vasos' }] },
  { escena: 'jarras', max: 4, jarras: [{ alto: 4, lleno: '?', papel: 'dato', rotulo: 'Jarra: 1 L' }, { alto: 1.5, lleno: 1.2, forma: 'vaso', papel: 'factor', rotulo: 'Vaso: 250 mL' }], nota: 'El dibujo no está a escala.' },
  { escena: 'grupos', columnas: [{ titulo: 'Jarra chica', filas: [{ icono: 'vaso', n: 2, cap: 12, papel: 'dato', rotulo: '2 de jugo' }, { icono: 'vaso', n: 3, cap: 18, papel: 'factor', rotulo: '3 de agua' }] }, { titulo: 'Jarra grande', filas: [{ icono: 'vaso', n: '?', cap: 12, papel: 'dato', rotulo: 'jugo' }, { icono: 'vaso', n: 12, cap: 18, papel: 'factor', rotulo: '12 de agua' }] }] },
  { escena: 'paquetes', meta: 'Caja de 35 útiles', patron: [{ icono: 'lapiz', n: 2, papel: 'dato' }, { icono: 'lapicero', n: 5, papel: 'factor' }], cantidad: 5 },
  { escena: 'paquetes', patron: [{ icono: 'lapiz', n: 2, papel: 'dato' }, { icono: 'lapicero', n: 3, papel: 'factor' }], cantidad: '?', nota: '¿Cuántos lápices?' },
  { escena: 'etiquetas', tarjetas: [[{ icono: 'rosa', t: '2 rosas', papel: 'dato' }, ' por cada ', { icono: 'clavel', t: '3 claveles', papel: 'factor' }], [{ icono: 'clavel', t: '6 claveles', papel: 'factor' }, ' por cada ', { icono: 'lirio', t: '5 lirios' }]] },
  { escena: 'cintas', max: 26, cintas: [{ largo: 14, papel: 'dato', rotulo: 'Cinta corta: 14 cm', tramo: { de: 14, a: 20, papel: 'seguro', desde: 1 } }, { largo: 26, papel: 'factor', rotulo: 'Cinta larga: 26 cm', tramo: { de: 20, a: 26, papel: 'tenue' } }] },
  { escena: 'medidas', tipo: 'tiempo', barras: [{ largo: 4, papel: 'dato', rotulo: 'Canción: 3 min 20 s' }, { largo: 1.6, papel: 'factor', rotulo: 'Anuncio: 50 s' }], nota: 'El dibujo no está a escala.' },
  { escena: 'medidas', tipo: 'peso', max: 48, barras: [{ largo: 48, papel: 'dato', rotulo: 'Costal: 48 kg' }, { largo: 12, papel: 'factor', rotulo: 'Saquito: 12 kg' }] },
  { escena: 'medidas', tipo: 'largo', barras: [{ largo: 1.6, papel: 'dato', rotulo: 'Ancho: 300 m' }, { largo: 4, papel: 'factor', rotulo: 'Largo: 1,2 km' }] },
  { escena: 'viaje', de: 'Juliaca', a: 'Puno', ida: { t: '60 km/h', papel: 'dato' }, vuelta: { t: '40 km/h', papel: 'factor' } },
  { escena: 'mosaico', ancho: 9, alto: 4, nota: 'El cuadrado no está a escala.' },
  { escena: 'mosaico', ancho: 8, alto: 2, aEscala: true, lado: 'lado: 4 cm' },
  { escena: 'grupos', columnas: [{ titulo: 'En la reunión', filas: [{ icono: 'varon', n: 15, cap: 21, nuevos: 6, papel: 'dato', rotulo: '15 varones' }, { icono: 'mujer', n: 9, cap: 15, nuevos: 6, papel: 'factor', rotulo: '9 mujeres' }] }] },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/aritmetica/razones-y-proporciones.js');
  for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
  const out = [], add = (donde, pieza, dib, antes) => { if (dib && dib.datos && (dib.pieza || pieza) === P.id) out.push({ donde, datos: dib.datos, estado: dib.estado || {}, antes: !!antes }); };
  for (const idea of def.ideas) {
    const p = idea.pieza;
    for (const [i, t] of ((idea.lee && idea.lee.tarjetas) || []).entries()) add(`${idea.id} lee ${i + 1}`, t.pieza || p, t.dibujo, true);
    const j = idea.juega, base = Teoria.inicio(j);
    for (const v of Teoria.grilla(j.controles || [])) add(`${idea.id} juega ${JSON.stringify(v)}`, j.pieza || p, j.dibujo(Object.assign({}, base, v)));
    add(`${idea.id} predice`, idea.predice.pieza || p, idea.predice.dibujo, true);
    add(`${idea.id} revelar`, idea.predice.pieza || p, idea.predice.revelar);
    for (const [i, paso] of idea.mira.pasos.entries()) add(`${idea.id} mira ${i + 1}`, idea.mira.pieza || p, { datos: idea.mira.datos, estado: paso.estado });
    const fr = Teoria.figuraRegla(idea);
    add(`${idea.id} regla`, fr.pieza || p, fr);
    if (idea.mundo && idea.mundo.figura) add(`${idea.id} mundo`, idea.mundo.figura.pieza || p, idea.mundo.figura);
    for (const [i, e] of (idea.ejemplos || []).entries()) if (e.figura) add(`${idea.id} ejemplo ${i + 1}`, e.figura.pieza, e.figura, true);
    for (let s = 0; s < semillas; s++) {
      const a = idea.ahoraTu.generar(s);
      add(`${idea.id} ahora tú ${s}`, idea.ahoraTu.pieza || p, a.dibujo, true);
      if (a.solucion) add(`${idea.id} ahora tú ${s} solución`, idea.ahoraTu.pieza || p, a.solucion.dibujo);
      const r = idea.resuelve.generar(s);
      add(`${idea.id} resuelve ${s}`, idea.resuelve.pieza || p, r.dibujo, true);
      for (const [k, x] of r.pasos.entries()) add(`${idea.id} resuelve ${s} paso ${k + 1}`, idea.resuelve.pieza || p, x.dibujo);
    }
  }
  return out;
}
const TEORIA = deLaTeoria(60);
const TODAS = MUESTRAS.map((d, k) => ({ donde: `muestra ${k + 1}`, datos: d, estado: {} })).concat(TEORIA);

R.comunes(P, TODAS, { minTeoria: 100 });

test('papeles de color fijos y violeta solo en lo seguro', () => {
  assert.deepEqual(P.PAPELES, { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' });
  for (const { donde, datos } of TODAS) for (const c of [0, 5]) {
    const s = P.dibujar(datos, { corte: c }).replace(/<g class="kit-aparece" data-marca="seguro"[^>]*>.*?<\/g>/g, '');
    assert.ok(!/var\(--c-f\)/.test(s), `${donde}: violeta fuera de lo seguro`);
  }
});

test('lo que el alumno ve antes de responder no trae violeta', () => {
  const antes = TEORIA.filter(x => x.antes);
  assert.ok(antes.length > 20, `${antes.length}`);
  for (const { donde, datos, estado } of antes) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});

test('cada ícono se dibuja distinto', () => {
  const vs = ['vaso', 'lapiz', 'lapicero', 'rosa', 'clavel', 'lirio', 'varon', 'mujer', 'casa', 'combi'].map(x => P.icono(x, 20, 30, 'dato'));
  assert.equal(new Set(vs).size, vs.length);
});

test('jarras: todas a la misma escala (el alto dibujado es proporcional a lo que cabe)', () => {
  const s = P.dibujar({ escena: 'jarras', max: 12, jarras: [{ alto: 12, lleno: 0, papel: 'dato' }, { alto: 6, lleno: 0, papel: 'factor' }] }, {});
  const altos = [...s.matchAll(/<rect data-caja="si" x="[\d.]+" y="[\d.]+" width="[\d.]+" height="([\d.]+)" rx="5"/g)].map(m => +m[1]);
  assert.equal(altos.length, 2);
  assert.ok(Math.abs(altos[0] / altos[1] - 2) < 0.02, `${altos}`);
});

test('mosaico: el rectángulo tiene ancho × alto cuadraditos', () => {
  const s = P.dibujar({ escena: 'mosaico', ancho: 9, alto: 4 }, {});
  assert.equal((s.match(/stroke="var\(--c-o\)" stroke-width="1"/g) || []).length, 36);
});

// Auditoría (3 dic): un tiempo, un peso o un largo no se dibujan como jarra y vaso, sino con su objeto (reloj, pesa,
// regla) y una barra; las jarras quedan para los líquidos.
test('cada magnitud con su objeto: jarras solo para volúmenes', () => {
  const VOL = /\b(m?L|vasos?)\b/;
  for (const { donde, datos } of TEORIA) {
    if (datos.escena === 'jarras') for (const j of datos.jarras || []) assert.ok(!j.rotulo || VOL.test(j.rotulo), `${donde}: «${j.rotulo}» dibujado como jarra`);
    if (datos.escena === 'medidas') assert.ok(['tiempo', 'peso', 'largo'].includes(datos.tipo), `${donde}: medida sin tipo`);
  }
  const s = P.dibujar(MUESTRAS.find(d => d.escena === 'medidas' && d.tipo === 'tiempo'));
  assert.match(s, /data-objeto="medidas"/);
  assert.match(P.alt(MUESTRAS.find(d => d.tipo === 'tiempo')), /reloj/);
});
