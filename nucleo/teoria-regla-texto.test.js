// La regla y su condición son texto plano (10 dic, etapas 16 y 17): el lector (app/teoria.js, reglaHTML) las muestra
// con esc(), y un arreglo con nodos de ecuación salía como «[object Object]» (física, «Corriente eléctrica y circuitos»,
// idea 1; química, «Ácidos y bases», tres reglas). El validador lo marca en toda unidad, tenga o no calidad 2.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('./teoria.js');
const Kit = require('./kit/kit.js');

Kit.registrar({
  id: 'prueba-regla-texto',
  dibujar: d => `<svg viewBox="0 0 100 40"><circle cx="20" cy="20" r="${d.r}" fill="var(--c-i)"/></svg>`,
  alt: d => `Un círculo de radio ${d.r}.`,
});

const r = { v: 'c-i', t: 'r' };
const idea = (id, regla) => ({
  id, titulo: 'Radio', temas: ['Radio atómico'], pieza: 'prueba-regla-texto',
  juega: {
    consigna: 'Cambia el radio y mira cómo crece el círculo.', minimo: 2,
    controles: [{ id: 'r', etiqueta: 'Radio', min: 10, max: 30, paso: 1, inicio: 15, unidad: 'pm', decimales: 0, color: 'c-i' }],
    dibujo: v => ({ datos: { r: v.r }, estado: {} }), lectura: v => [r, ` = ${v.r} pm`],
  },
  predice: {
    pregunta: '¿Qué círculo es más grande, el de radio 10 o el de radio 20?',
    dibujo: { datos: { r: 10 } }, revelar: { datos: { r: 20 } },
    opciones: [{ id: 'g', texto: 'El de radio 20', correcta: true }, { id: 'c', texto: 'El de radio 10', error: 'al-reves', siFuera: 'Sería cierto si el radio menor diera el círculo mayor.' }],
  },
  mira: { datos: { r: 20 }, pasos: [{ texto: 'Un radio mayor aleja el borde del centro.' }, { texto: 'Por eso el círculo crece.' }] },
  regla,
  ahoraTu: {
    generar: s => {
      const a = 10 + (s % 9), b = a + 5;
      return {
        pregunta: `Un círculo tiene radio ${a} pm. ¿Cuál es más grande, ese o uno de radio ${b} pm?`,
        opciones: [{ id: 'si', texto: `El de ${b} pm`, correcta: true }, { id: 'no', texto: `El de ${a} pm`, error: 'al-reves', siFuera: 'Sería cierto si un radio menor diera un círculo mayor.' }],
        solucion: { texto: 'El radio mayor da el círculo mayor.' },
      };
    },
  },
});
const SANA = { texto: 'Un radio mayor da un círculo mayor.', ecuacion: [r, ' crece'], condicion: 'los dos círculos se dibujan a la misma escala.' };
const unidad = regla => ({ unidad: 'quimica.prueba-regla-texto', version: '0.1.0', estado: 'borrador', requiere: [], ideas: [idea('radio', regla), idea('otro', SANA)] });
const problemas = regla => T.problemas(unidad(regla), { semillas: 4 }).filter(p => /\[object Object\]|texto plano/.test(p));

test('una regla con texto y condición en texto plano pasa', () => {
  assert.deepEqual(problemas(SANA), []);
});

test('un texto de regla con un nodo de letra se marca', () => {
  const p = problemas(Object.assign({}, SANA, { texto: ['La rapidez ', { v: 'c-i', t: 'v' }, ' es pequeña.'] }));
  assert.equal(p.length, 1);
  assert.match(p[0], /idea 1 \(radio\) regla.*texto de la regla es texto plano/);
});

test('una condición con un nodo de letra se marca', () => {
  const p = problemas(Object.assign({}, SANA, { condicion: ['el radio ', r, ' es positivo.'] }));
  assert.equal(p.length, 1);
  assert.match(p[0], /condición de la regla es texto plano/);
});

test('ninguna unidad del catálogo trae la regla o su condición como arreglo', () => {
  const fs = require('node:fs'), path = require('node:path');
  const raiz = path.join(__dirname, '..', 'contenido', 'teoria');
  const malas = [];
  for (const curso of fs.readdirSync(raiz)) {
    const dir = path.join(raiz, curso);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir).filter(n => n.endsWith('.js') && !n.endsWith('.test.js'))) {
      const def = require(path.join(dir, f));
      for (const id of (def.ideas || [])) {
        const rg = id.regla || {};
        if (rg.texto !== undefined && typeof rg.texto !== 'string') malas.push(`${def.unidad} · ${id.id}: texto`);
        if (rg.condicion !== undefined && typeof rg.condicion !== 'string') malas.push(`${def.unidad} · ${id.id}: condición`);
      }
    }
  }
  assert.deepEqual(malas, []);
});
