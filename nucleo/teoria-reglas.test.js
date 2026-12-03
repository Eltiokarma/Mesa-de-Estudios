// Reglas de calidad 2 de la teoría (nucleo/teoria-reglas.js, Etapa 5, 19 nov 2026): cada regla con un caso que la viola
// y uno que la cumple. Las unidades de verdad se prueban en contenido/teoria/teoria.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('./teoria.js');
const R = require('./teoria-reglas.js');
const Kit = require('./kit/kit.js');

// Una pieza de prueba: escribe sus rótulos tal cual y, si se le pide, pinta con un color de variable.
Kit.registrar({
  id: 'prueba-reglas',
  dibujar: d => `<svg viewBox="0 0 10 10">${(d.rotulos || []).map(r => `<text x="1" y="5">${r}</text>`).join('')}${d.color ? `<path d="M0 0" stroke="var(--${d.color})"/>` : ''}</svg>`,
  alt: () => 'Una figura de prueba con sus rótulos.',
});
const fig = (...rotulos) => ({ pieza: 'prueba-reglas', datos: { rotulos } });
const f = (t, v = 'c-f') => ({ v, t });

const idea = (extra = {}) => Object.assign({ id: 'uno', titulo: 'Prueba', temas: ['x'], pieza: 'prueba-reglas' }, extra);
const unidad = (ideas, extra = {}) => Object.assign({ unidad: 'fisica.prueba', version: '0.1.0', calidad: 2, ideas: [].concat(ideas) }, extra);
const de = (regla, def, o = {}) => R.revisar(def, o, T).filter(h => h.regla === regla);
const predice = (pregunta, correcta, otras = ['otra cosa', 'ninguna'], extra = {}) => Object.assign({
  pregunta, opciones: [{ id: 'c', texto: correcta, correcta: true }, ...otras.map((t, i) => ({ id: `e${i}`, texto: t, siFuera: 'si…' }))],
}, extra);
// Un ejemplo de nivel 3 con alternativas; `resp` es la letra de la respuesta y `sol`, el texto del resuelto.
const ejAlt = (resp, sol = 'A, B, C, D y E: cada una sale de un error.', alts = ['7 m', '8 m', '9 m', '10 m', '11 m'], n = 0) => ({
  nivel: 3, titulo: `Caso ${n}`, enunciado: `Un lado mide ${n + 2} m. ¿Cuánto mide el otro?`, alternativas: alts, datos: ['1 m = 100 cm'],
  solucion: [{ texto: sol }], respuesta: [{ negrita: resp }, ', ', f(alts['ABCDE'.indexOf(resp)] || '8 m')],
});

test('glosario-predice: el glosario de la idea no trae el valor ni la frase que responde su Predice', () => {
  const con = (glosario, p) => unidad(idea({ lee: { tarjetas: [{ texto: 'Un doblez parte la hoja; la resultante suma.' }] }, predice: p }), { glosario });
  const hoja = predice('Una hoja se dobla 5 veces por la mitad. ¿Cuántas capas quedan?', '32 capas', ['10 capas', '25 capas']);
  const g = ejemplos => [{ termino: 'doblez', def: 'Plegar la hoja por la mitad.', simple: 'Partir la hoja en dos.', ejemplos }];
  // El valor, junto a los números de la pregunta.
  const mal = de('glosario-predice', con(g(['Un doblez deja 2 capas.', 'Con 5 dobleces quedan 32 capas.', 'El papel no se dobla más de 7 veces.']), hoja));
  assert.equal(mal.length, 1);
  assert.match(mal[0].donde, /glosario «doblez» \(ejemplo 2\)/);
  assert.deepEqual(de('glosario-predice', con(g(['Un doblez deja 2 capas.', 'Dos dobleces dejan 4 capas.', 'Una resma trae 32 paquetes.']), hoja)), [], 'el 32 solo, sin los números de la pregunta, no la delata');
  // Una respuesta de una sola cifra no se busca: está en cualquier ejemplo (falsos positivos en las unidades en proceso, 19 nov).
  const chica = predice('Una hoja se dobla 3 veces por la mitad. ¿Cuántas capas quedan?', '8 capas', ['6 capas', '3 capas']);
  assert.deepEqual(de('glosario-predice', con(g(['Un doblez deja 2 capas.', 'Con 3 dobleces quedan 8 capas.', 'x']), chica)), []);
  // La frase entera, en el `simple`.
  const vuelo = predice('Dos cóndores vuelan 300 m desde la plaza. ¿Dónde quedan?', 'Depende de hacia dónde vuela cada uno', ['En el mismo lugar']);
  const frase = [{ termino: 'resultante', def: 'La suma de dos flechas.', simple: 'Depende de hacia dónde vuela cada uno.', ejemplos: ['x', 'y', 'z'] }];
  assert.match(de('glosario-predice', con(frase, vuelo))[0].que, /la respuesta entera/);
  frase[0].simple = 'Lo que queda al juntar dos flechas.';
  assert.deepEqual(de('glosario-predice', con(frase, vuelo)), []);
});

test('antes-predice: Lee y el juego no traen la frase ni la cuenta que responde Predice', () => {
  const p = predice('Un terreno de 7 m de lado pierde dos franjas de 2 m. ¿Qué área queda?', '25 m²', ['45 m²', '21 m²']);
  const con = (lee, juega = {}) => unidad(idea({ predice: p, lee: { tarjetas: [{ texto: lee }, { texto: 'Otra tarjeta.' }] }, juega: Object.assign({ consigna: 'Mueve el lado.' }, juega) }));
  assert.match(de('antes-predice', con('Al quitar las franjas: 5 · 5 = 25 m² de terreno.'))[0].donde, /Lee tarjeta 1/);
  assert.match(de('antes-predice', con('El terreno.', { mision: { texto: 'Deja 9 m².', bien: 'Con 7 m quedarían 5 · 5 = 25 m².' } }))[0].donde, /misión/);
  assert.deepEqual(de('antes-predice', con('Un cuadrado de 5 m de lado tiene 5 filas de 5 cuadros.', { mision: { texto: 'Deja 9 m².', bien: 'Quedó un cuadrado de 3 m.' } })), []);
});

test('letras-datos: toda letra de Datos está dicha en el ejercicio o en la tabla de letras', () => {
  const con = (datos, enunciado = 'Una combi avanza 5 s a 12 m/s. ¿Dónde está?', extra = {}) => unidad(idea({ ejemplos: [{ nivel: 1, titulo: 'Uno', enunciado, datos, solucion: [{ texto: 'x' }], respuesta: [f('60 m')] }] }), extra);
  const mal = de('letras-datos', con(['Posición: x = x0 + v · t']));
  assert.equal(mal.length, 1);
  assert.match(mal[0].que, /«v», «t» sin decir qué son/, 'x está dicha por «Posición: x»; v y t, no');
  // Dichas en el mismo recuadro, en el enunciado, en def.letras, en el símbolo de un término del glosario o en el de una unidad que se pide.
  assert.deepEqual(de('letras-datos', con(['Posición: x = x0 + v · t', 'v: la velocidad; t: el tiempo'])), []);
  assert.deepEqual(de('letras-datos', con(['Posición: x = x0 + v · t'], 'Una combi va a v = 12 m/s durante t = 5 s. ¿Dónde está?')), []);
  assert.deepEqual(de('letras-datos', con(['Posición: x = x0 + v · t'], undefined, { letras: { v: 'velocidad', t: 'tiempo' } })), []);
  assert.deepEqual(de('letras-datos', con(['Posición: x = x0 + v · t'], undefined, { glosario: [{ termino: 'velocidad', simbolo: 'v' }, { termino: 'instante', simbolo: 't' }] })), []);
  assert.deepEqual(de('letras-datos', con(['Posición: x = x0 + v · t']), { letras: { v: 'velocidad', t: 'instante' } }), []);
  // Una identidad sobre letras cualesquiera, una glosa entre paréntesis y las unidades no piden nada.
  assert.deepEqual(de('letras-datos', con(['(a + b)² = a² + 2ab + b²', 'Rapidez: v = d / t (distancia entre tiempo)', '1 km = 1000 m y g = 10 m/s²', 'Razón 2 : 3: miden 2k y 3k, con k la medida de una parte.', 'La distancia recorrida, d, suma las áreas sin signo.'])), []);
  // Las partes de una ecuación también se leen: subíndice de letras (t_e) y componentes (A_x).
  const te = [[{ sub: [f('t', 'c-i'), 'e'] }, ' = ', { frac: ['D', [{ sub: ['v', 'A'] }, ' + ', { sub: ['v', 'B'] }]] }]];
  assert.match(de('letras-datos', con(te, 'Dos combis, A y B, salen a la vez.', { letras: { v: 'velocidad', t: 'tiempo' } }))[0].que, /«t_e», «D» sin decir/);
  assert.deepEqual(de('letras-datos', con([[{ sub: ['A', 'x'] }, ' = A cos θ, con θ medido desde el eje x']], 'Una fuerza de A = 50 N.')), []);
  // En química, las fórmulas y los subniveles no son letras de una fórmula.
  const q = unidad(idea({ ejemplos: [{ nivel: 1, titulo: 'Uno', enunciado: '¿Qué es el aire?', datos: ['Aire: N₂, O₂ y otros gases', 'Orden: 1s 2s 2p; caben 2 en un s', 'carga = Z − e⁻'], solucion: [{ texto: 'x' }], respuesta: [f('Mezcla')] }] }), { unidad: 'quimica.prueba', letras: { Z: 'protones' } });
  assert.deepEqual(de('letras-datos', q), []);
  // La tabla de letras tiene que ser { letra: «qué es» }.
  assert.match(de('letras-datos', con(['1 m = 100 cm'], undefined, { letras: ['v', 't'] }))[0].que, /la tabla de letras es/);
});

test('letra-repartida: en los ejemplos de nivel 3 y en «Ahora tú», ninguna letra pasa del 40 % ni falta (con 10 casos o más)', () => {
  const con = letras => unidad([0, 1].map(k => idea({ id: `i${k}`, ejemplos: letras.slice(k * 5, k * 5 + 5).split('').map((l, n) => ejAlt(l, undefined, undefined, k * 5 + n)) })));
  assert.match(de('letra-repartida', con('BBBBBACBBD'))[0].que, /la B es la correcta en 7 de 10 \(70 %/);
  assert.match(de('letra-repartida', con('ABCDABCDAB')).map(h => h.que).join('\n'), /la E nunca es la correcta en 10 casos/);
  assert.deepEqual(de('letra-repartida', con('ABCDEEDCBA')), []);
  assert.deepEqual(de('letra-repartida', con('BBBBB')), [], 'con menos de 10 casos no se mide');
  // «Ahora tú»: la letra es la que deja la app al barajar (T.ordenAhoraTu con la idea y la semilla).
  const ops = s => ['a', 'b', 'c', 'd'].map(id => ({ id, texto: `opción ${id} del caso ${s}`, siFuera: 'si…' }));
  const siempreA = s => { const o = ops(s); T.ordenAhoraTu(o, 'uno', s)[0].correcta = true; return { pregunta: `Caso ${s}`, opciones: o }; };
  const pareja = s => { const o = ops(s); o[0].correcta = true; return { pregunta: `Caso ${s}`, opciones: o }; };
  assert.match(de('letra-repartida', unidad(idea({ ahoraTu: { generar: siempreA } })))[0].que, /«Ahora tú»: la A es la correcta en 60 de 60/);
  assert.deepEqual(de('letra-repartida', unidad(idea({ ahoraTu: { generar: pareja } }))), []);
});

// Una alternativa se nombra por su letra o por su valor. Donde la figura tiene puntos A, B, C, ningún resuelto nombra
// una alternativa por su letra (Gerson, docs/etapa3/decisiones.md, «Letras de las alternativas»): ahí va el valor.
const triangulo = (respuesta, sol) => ({
  nivel: 3, titulo: 'El lado que falta', enunciado: 'En el triángulo ABC, AB = AC y M es el punto medio de BC. Si AB mide 17 cm, ¿cuánto mide AC?',
  alternativas: ['15 cm', '17 cm', '19 cm', '21 cm', '34 cm'], datos: ['Isósceles: dos lados iguales.'], solucion: [{ texto: sol }], respuesta,
});
const SOL_VALOR = 'AC = AB = 17 cm. 15 cm le resta 2; 19 cm y 21 cm le suman; 34 cm es el doble: confunde A con M.';

test('respuesta-letra: la respuesta dice cuál es su alternativa, por su letra o por su valor', () => {
  const con = e => unidad(idea({ ejemplos: [e] }));
  // Por su letra: «B, 8 m». Si la letra no es la de ese valor, falla.
  assert.deepEqual(de('respuesta-letra', con(ejAlt('B'))), []);
  const otra = ejAlt('B'); otra.respuesta = [{ negrita: 'C' }, ', ', f('8 m')];
  assert.match(de('respuesta-letra', con(otra))[0].que, /dice C y escribe «8 m», que es la alternativa B/);
  // Por su valor, sin letra: «8 m», y con puntos en la figura, «AC = 17 cm» (la A de AC no es una alternativa).
  const sin = ejAlt('B'); sin.respuesta = [f('8 m')];
  assert.deepEqual(de('respuesta-letra', con(sin)), []);
  assert.deepEqual(de('respuesta-letra', con(triangulo(['AC = ', f('17 cm')], SOL_VALOR))), []);
  // «C = 40 N» empieza por la letra de un vector, no por la de una alternativa: vale por su valor (que aquí es la A).
  const vector = Object.assign(ejAlt('A', 'A, B, C, D y E.', ['40 N', '50 N', '60 N', '70 N', '80 N']), { respuesta: ['C = ', f('40 N')] });
  assert.deepEqual(de('respuesta-letra', con(vector)), []);
  // El valor puede ir sin el signo de su unidad: «x = 40» con la alternativa «40°».
  const grados = Object.assign(ejAlt('A', 'A, B, C, D y E.', ['20°', '40°', '50°', '70°', '90°']), { respuesta: ['x = ', f('40')] });
  assert.deepEqual(de('respuesta-letra', con(grados)), []);
  // Ni letra ni valor de la lista, o el valor de dos alternativas: falla.
  assert.match(de('respuesta-letra', con(triangulo(['Mide lo mismo que ', f('AB')], SOL_VALOR)))[0].que, /no dice cuál es su alternativa/);
  assert.match(de('respuesta-letra', con(triangulo(['Entre ', f('15 cm'), ' y ', f('17 cm')], SOL_VALOR)))[0].que, /aquí calzan A y B/);
  // La letra que se deduce del valor entra en el reparto: diez veces «17 cm», la B, pasa del 40 %.
  const diez = [0, 1].map(k => idea({ id: `i${k}`, ejemplos: [0, 1, 2, 3, 4].map(n => Object.assign(triangulo(['AC = ', f('17 cm')], SOL_VALOR), { enunciado: `Caso ${k}${n}: ¿cuánto mide AC?` })) }));
  assert.match(de('letra-repartida', unidad(diez)).map(h => h.que).join('\n'), /la B es la correcta en 10 de 10/);
});

test('alternativa-sin-explicar: el resuelto nombra cada incorrecta, por su letra o por su valor', () => {
  const con = sol => unidad(idea({ ejemplos: [ejAlt('B', sol)] }));
  // Por su letra.
  assert.match(de('alternativa-sin-explicar', con('Se suma 3 + 5. La A resta en vez de sumar.'))[0].que, /no nombra las alternativas C \(«9 m»\), D \(«10 m»\), E \(«11 m»\)/);
  assert.deepEqual(de('alternativa-sin-explicar', con('A resta. C suma mal. D olvida la llevada. E duplica.')), []);
  assert.deepEqual(de('alternativa-sin-explicar', con('La A resta en vez de sumar; las demás no usan los dos lados.')), []);
  // La letra puede ir en negrita, como parte de la ecuación.
  const e = ejAlt('B'); e.solucion = [{ texto: ['Suma. ', { negrita: 'A' }, ' resta; ', { negrita: 'C' }, ' y ', { negrita: 'D' }, ' olvidan un lado; ', { negrita: 'E' }, ' duplica.'] }];
  assert.deepEqual(de('alternativa-sin-explicar', unidad(idea({ ejemplos: [e] }))), []);
  // Por su valor, sin ninguna letra de alternativa: una figura con puntos A, B, C.
  const tri = (resp, sol) => unidad(idea({ ejemplos: [triangulo(resp, sol)] }));
  assert.deepEqual(de('alternativa-sin-explicar', tri(['AC = ', f('17 cm')], SOL_VALOR)), []);
  // Las letras A, B y M del resuelto son puntos; aun así cuentan como nombradas (la regla no distingue), pero las que
  // no salen ni como letra ni como valor, fallan: aquí la D y la E.
  assert.match(de('alternativa-sin-explicar', tri(['AC = ', f('17 cm')], 'AC = AB = 17 cm. Con 15 cm se le resta 2; con 19 cm se le suma.'))[0].que, /no nombra las alternativas D \(«21 cm»\), E \(«34 cm»\), ni por su letra ni por su valor/);
  // Mezcla de las dos formas en un mismo resuelto.
  assert.deepEqual(de('alternativa-sin-explicar', con('Suma: 8 m. Con 7 m se resta; la C y la D olvidan un lado; 11 m duplica.')), []);
});

test('figura-respuesta: la figura de un ejemplo o de Predice no escribe el número que se pide', () => {
  const ej = figura => unidad(idea({ ejemplos: [{ nivel: 1, titulo: 'Uno', enunciado: 'Dos fuerzas de 5 N y 12 N forman 90°. ¿Cuánto mide la resultante?', datos: ['R² = A² + B²'], figura, solucion: [{ texto: 'x' }], respuesta: ['R = ', f('13 N')] }] }));
  assert.match(de('figura-respuesta', ej(fig('A = 5 N', 'B = 12 N', 'R = 13 N')))[0].que, /la figura escribe 13/);
  assert.deepEqual(de('figura-respuesta', ej(fig('A = 5 N', 'B = 12 N', 'R = ?'))), []);
  assert.deepEqual(de('figura-respuesta', ej(fig('0', '13', '26', '39', 'N'))), [], 'una marca de la escala no es la respuesta');
  const p = dibujo => unidad(idea({ predice: predice('Un terreno de 7 m de lado pierde dos franjas de 2 m. ¿Qué área queda?', '25 m²', ['45 m²', '21 m²'], { dibujo }) }));
  assert.match(de('figura-respuesta', p({ datos: { rotulos: ['7 m', '2 m', '25 m²'] } }))[0].que, /el dibujo de Predice escribe 25/);
  assert.deepEqual(de('figura-respuesta', p({ datos: { rotulos: ['7 m', '2 m', '?'] } })), []);
});

test('datos-respuesta: los Datos no traen «lo que se pregunta = la respuesta»', () => {
  const ej = datos => unidad(idea({ ejemplos: [{ nivel: 1, titulo: 'Uno', enunciado: 'En el triángulo 3-4-5, ¿cuánto vale cos 37°?', datos, solucion: [{ texto: 'x' }], respuesta: ['cos 37° = ', f('4/5')] }] }));
  assert.match(de('datos-respuesta', ej(['sen 37° = 3/5 y cos 37° = 4/5']))[0].que, /ya traen la respuesta \(«4\/5»\)/);
  assert.deepEqual(de('datos-respuesta', ej(['Coseno: cateto adyacente entre hipotenusa', 'Frente a 37° va el 3; frente a 53°, el 4'])), []);
  const at = datos => unidad(idea({ ahoraTu: { generar: s => ({ pregunta: `Caso ${s}: ¿cuántos metros hay en 1 km?`, datos, opciones: [{ id: 'c', texto: '1000 m', correcta: true }, { id: 'a', texto: '100 m', siFuera: 'x' }] }) } }));
  assert.match(de('datos-respuesta', at(['1 km = 1000 m']))[0].que, /60 de 60 semillas/);
  assert.deepEqual(de('datos-respuesta', at(['kilo: mil veces la unidad'])), []);
});

test('datos-consejo: una línea de Datos no es un consejo (el aviso de una letra que choca sí va)', () => {
  const con = datos => unidad(idea({ ejemplos: [{ nivel: 1, titulo: 'Uno', enunciado: '¿Cuántos metros son 2 km?', datos, solucion: [{ texto: 'x' }], respuesta: [f('2000 m')] }] }));
  assert.match(de('datos-consejo', con(['1 km = 1000 m', 'Recuerda pasar todo a metros antes de operar']))[0].que, /es un consejo, no un dato/);
  assert.equal(de('datos-consejo', con(['Ojo: los movimientos son independientes'])).length, 1);
  assert.deepEqual(de('datos-consejo', con(['1 km = 1000 m', 'Ojo: aquí T es el período y L, el largo del hilo'])), []);
});

test('resuelve-repite: «Así se resuelve» no trae un caso de «Ahora tú»', () => {
  const at = { generar: s => ({ pregunta: `Una puerta mide ${s + 2} m. ¿Cuántos centímetros son?`, opciones: [{ id: 'c', texto: 'x', correcta: true }, { id: 'a', texto: 'y', siFuera: 'z' }] }) };
  const con = enunciado => unidad(idea({ ahoraTu: at, resuelve: { generar: s => ({ enunciado: enunciado(s), pasos: [] }) } }));
  assert.match(de('resuelve-repite', con(s => `Una puerta mide ${s + 5} m. ¿Cuántos centímetros son?`))[0].que, /el mismo caso que «Ahora tú» \(semilla 3\)/);
  assert.deepEqual(de('resuelve-repite', con(s => `Un poste mide ${s + 5} m. ¿Cuántos decímetros son?`)), []);
  assert.deepEqual(de('resuelve-repite', con(s => `Una puerta mide ${s + 40} m. ¿Cuántos centímetros son?`)), [], 'solo cuentan los 12 primeros casos de «Ahora tú»');
});

test('leyenda-visible: cada letra y cada color de la leyenda se ve en el juego', () => {
  const con = (leyenda, rotulo, extra = {}) => unidad(idea({ juega: Object.assign({
    consigna: 'Gira la flecha.', controles: [{ id: 'a', etiqueta: 'Ángulo', min: 0, max: 90, paso: 30, inicio: 30 }],
    dibujo: v => ({ datos: { rotulos: [rotulo(v)], color: extra.pinta } }), leyenda,
  }, extra.juega || {}) }));
  assert.match(de('leyenda-visible', con([{ s: 'θ', t: 'el ángulo' }, { s: 'R', t: 'la resultante' }], v => `R = ${v.a}`))[0].que, /nombra «θ»/);
  assert.deepEqual(de('leyenda-visible', con([{ s: 'θ', t: 'el ángulo' }, { s: 'R', t: 'la resultante' }], v => `R = 5; θ = ${v.a}°`)), []);
  // Vale si se ve en otro caso del juego (aquí, solo al llegar a 90°) o en la etiqueta de un control.
  assert.deepEqual(de('leyenda-visible', con([{ s: 'E', t: 'sale si no cabe' }], v => (v.a === 90 ? 'E' : 'cabe'))), []);
  // Un color: tiene que pintarse en la figura, la lectura o un control.
  assert.match(de('leyenda-visible', con([{ s: 'naranja', t: 'lo que se muda' }], () => 'x'))[0].que, /nombra «naranja»/);
  assert.deepEqual(de('leyenda-visible', con([{ s: 'naranja', t: 'lo que se muda' }], () => 'x', { pinta: 'c-o' })), []);
});

test('las reglas entran en Teoria.problemas solo con calidad 2, y una excepción con fecha deja la falta como pendiente', () => {
  const base = require('../contenido/teoria/aritmetica/numeracion.js');
  for (const r of base.requiere || []) require(require('node:path').join(__dirname, '..', r));
  // Una letra sin decir en los Datos del primer ejemplo de la primera idea.
  const i0 = base.ideas[0], ej = i0.ejemplos.slice();
  ej[0] = Object.assign({}, ej[0], { datos: [].concat(ej[0].datos || [], ['w = k · z']) });
  const tocada = cal => Object.assign({}, base, { calidad: cal, ideas: [Object.assign({}, i0, { ejemplos: ej })].concat(base.ideas.slice(1)) });
  const deRegla = (def, o) => T.problemas(def, o).filter(p => /\[letras-datos\]/.test(p));
  assert.equal(deRegla(tocada(2)).length, 1, 'con calidad 2 la regla falla');
  assert.match(deRegla(tocada(2))[0], /«w», «k», «z» sin decir qué son/);
  assert.deepEqual(deRegla(tocada(1)), [], 'sin calidad 2 la regla no corre');
  assert.deepEqual(deRegla(tocada(2), { sinReglas: true }), []);
  // Con una excepción (unidad, idea, motivo y fecha) deja de fallar y pasa a la lista de pendientes.
  R.EXCEPCIONES.push({ regla: 'letras-datos', unidad: base.unidad, idea: i0.id, motivo: 'prueba', fecha: '2026-11-19' });
  try {
    assert.deepEqual(deRegla(tocada(2)), []);
    assert.ok(T.pendientes(tocada(2)).some(p => /\[letras-datos\].*pendiente desde 2026-11-19: prueba/.test(p)));
    assert.deepEqual(R.sobran(base, {}, T).filter(x => x.motivo === 'prueba').length, 1, 'en la unidad sin tocar, la excepción sobra');
  } finally { R.EXCEPCIONES.pop(); }
});

test('cada regla tiene su descripción y cada excepción, su regla, su unidad, su motivo y su fecha', () => {
  const usadas = new Set(R.EXCEPCIONES.map(x => x.regla));
  for (const r of usadas) assert.ok(R.REGLAS[r], `la excepción nombra una regla que no existe: ${r}`);
  for (const x of R.EXCEPCIONES) {
    assert.match(x.unidad || '', /^[a-z-]+\.[a-z0-9-]+$/, JSON.stringify(x));
    assert.ok(typeof x.idea === 'string' && typeof x.motivo === 'string' && x.motivo.length >= 10, JSON.stringify(x));
    assert.match(x.fecha || '', /^\d{4}-\d{2}-\d{2}$/, JSON.stringify(x));
  }
});

// igualdad-falsa (Etapa 6, 19 nov): las igualdades falsas que más repitieron los auditores de la Etapa 5.
test('igualdad-falsa: lee una igualdad entre números y dice si se cumple, con el redondeo que admite lo escrito', () => {
  const falsas = s => R.igualdadesDe(R.textoCuenta(s)).filter(h => h.falsa).map(h => h.texto);
  // Las que violan (auditorías de Divisibilidad A1, Movimiento circular M4 y M7, Ángulo trigonométrico M1).
  assert.deepEqual(falsas('Desde las unidades: −14, y −14 + 11 = 8.'), ['−14 + 11 = 8']);
  assert.deepEqual(falsas('x = 2 · 0,63 = 1,25'), ['2 · 0,63 = 1,25'], 'con el 0,63 que se ve, da 1,26');
  assert.deepEqual(falsas(['s = ', f('2π/3'), ' · 4 = ', f('2,67π m')]), ['2π/3 · 4 = 2,67π m'], 'con π escrita, el coeficiente va exacto');
  assert.deepEqual(falsas('θ = 5° = 5,56ᵍ'), ['5° = 5,56ᵍ'], 'pasar de unidad redondeando va con ≈');
  assert.deepEqual(falsas(['a = ', { sup: ['2π', '2'] }, ' · 0,25 = π² m/s²']), ['2π^(2) · 0,25 = π² m/s²'], 'sin paréntesis, 2π² es 2 · π²');
  assert.deepEqual(falsas('Bien la raíz: 2√9 = 3.'), ['2√9 = 3']);
  assert.deepEqual(falsas('180° − 50° = 120°'), ['180° − 50° = 120°']);
  const entrada = R.igualdadesDe('R = 5 · 1,73 = 8,66 m').find(h => h.falsa);
  assert.deepEqual(entrada.porEntrada, ['1,73'], 'cuadra solo si 1,73 está redondeado: el mensaje lo dice');
  // Las que cumplen: el resultado redondeado a sus decimales, ≈, π exacta, unidades, notación científica.
  for (const s of ['−14 + 22 = 8', '2 · 0,625 = 1,25', 's = 2π/3 · 4 = 8π/3 m', '2π/3 · 4 ≈ 2,67π m', 'a = √(2² + 4²) = 4,47 m/s²',
    '1 vuelta = 2π rad = 360°', 'θ = 5° ≈ 5,56ᵍ = π/36 rad', 'E = 4,5 × 10⁻³ · 9 × 10¹⁶ = 4,1 × 10¹⁴ J', '3 · 4 m = 12 m', '0,6 / 4/3 = 0,45',
    '5 ÷ (1 − 3/4) = 5 ÷ 1/4 = 20', '((16)/(160)) · 100 = 10 %', '(5)/(15) = 33,33 %', '((3)/(2)) = 1½', '120° = 2π/3', '7,07 · 1,41 = 10 m']) {
    assert.deepEqual(falsas(s), [], s);
  }
  assert.deepEqual(falsas(['a = ', { sup: [{ par: '2π' }, '2'] }, ' · 0,25 = π² m/s²']), []);
  // No se leen: un lado con letras o con una operación en palabras, unidades que no coinciden, dos números sueltos, lo
  // que alguien dice, una lista con «·», bases, cifras tapadas, operadores propios, razones y cambios de prefijo.
  for (const s of ['x − 3 = 4', 'x = −3: P(0) = 99', '2x + 3 = 7', 'opuesto a 60° = 8√3', '15 % de 200 = 30', 'sen 30° = 0,5', '3 por 4 = 13',
    '10,5 m + rectángulo 20,4 m = 30,9 m', '1 km = 1000 m', '30 m/s = (30 · 3600)/(1000) = 108 km/h', 'queda 5 = 9', '360° = 0°',
    'Un compañero dice que √((−5)²) = −5.', '2² = 4 · 3² = 9 · 5² = 25', '250 = 1054₍₆₎', '1/4 = 0,13 en base 6', '36 + 47 = 8☐',
    '2 ★ (−1) = 0', '2 : 3 = 4 : 6', 'v = 5 / (8,5×10²⁸ · 1,6×10⁻¹⁹ · 10⁻⁶) = 0,368 mm/s', '8000 + 6000 = 400 T', '33   ·   18 + 11 = 29']) {
    assert.deepEqual(falsas(s), [], s);
  }
});

test('igualdad-falsa: en el resuelto, «Ahora tú» en sus semillas, el siFuera y la lectura del juego en su grilla', () => {
  const at = suma => ({ generar: s => ({ pregunta: `Caso ${s}: ¿cuánto es ${s} + 3?`, opciones: [{ id: 'c', texto: String(s + 3), correcta: true },
    { id: 'a', texto: String(s + 4), siFuera: `Sumaste uno de más: ${s} + 3 = ${suma(s)}.` }], solucion: { texto: 'Se suma.', ecuacion: [`${s} + 3 = ${s + 3}`] } }) });
  const juega = lee => ({ consigna: 'Mueve el lado.', controles: [{ id: 'a', etiqueta: 'Lado', min: 1, max: 9, paso: 1, inicio: 2 }], lectura: v => [`Área: ${v.a} · ${v.a} = `, f(`${lee(v.a)} m²`)] });
  const ej = sol => ({ nivel: 1, titulo: 'Uno', enunciado: 'Un lado mide 4 m. ¿Cuánto mide el área?', datos: ['Área = lado · lado'], solucion: [{ texto: sol }], respuesta: [f('16 m²')] });
  const con = (suma, lee, sol) => unidad(idea({ ahoraTu: at(suma), juega: juega(lee), ejemplos: [ej(sol)] }));
  const mal = de('igualdad-falsa', con(s => (s === 7 ? 11 : s + 3), a => (a === 5 ? 24 : a * a), 'Área: 4 · 4 = 15 m².'));
  assert.equal(mal.length, 3);
  assert.match(mal.find(h => /ahoraTu/.test(h.donde)).que, /«7 \+ 3 = 11» no se cumple tal como se lee: la izquierda da 10 y la derecha, 11/);
  assert.match(mal.find(h => /lectura/.test(h.donde)).donde, /juega lectura caso \{"a":5\}/);
  assert.match(mal.find(h => /ejemplo 1/.test(h.donde)).que, /«4 · 4 = 15 m²»/);
  assert.deepEqual(de('igualdad-falsa', con(s => s + 3, a => a * a, 'Área: 4 · 4 = 16 m².')), []);
  // Varias semillas con la misma falta dan una sola línea por sitio, con la cuenta de las demás.
  const varias = de('igualdad-falsa', con(s => s + 4, a => a * a, 'x'));
  assert.equal(varias.length, 1);
  assert.match(varias[0].que, /y 59 igualdades falsas más en el mismo sitio/);
});

// texto-crudo (3 dic 2026): lo que los lectores de las etapas 10 a 12 encontraron una y otra vez en los textos generados.
test('texto-crudo: restos de código, «_» y «^» sin convertir, coeficiente 1, dos signos y plurales con 1', () => {
  const crudo = t => R.crudosDe(t).map(h => h.trozo);
  // Lo que falla.
  assert.deepEqual(crudo(['B, ', { v: 'c-o', t: String({}) }]), ['[object Object]']);
  assert.deepEqual(crudo(`Quedan ${undefined} m`), ['undefined']);
  assert.deepEqual(crudo(`v = ${0 / 0} m/s`), ['NaN']);
  assert.deepEqual(crudo('con tan 53° = 4/3, que es a_c entre a_T'), ['a_c']);
  assert.deepEqual(crudo('x^2 + 1 = 5'), ['x^2']);
  assert.deepEqual(crudo('Una vuelta avanza 2π · 0,5 = 1π m.'), ['1π']);
  assert.deepEqual(crudo('Bien la casilla de x. Pero b(x − 1) da −1b.'), ['−1b']);
  assert.deepEqual(crudo('x² − 1x − 56 = 0'), ['1x']);
  assert.deepEqual(crudo('Sale 1·x²'), ['1·x']);
  assert.deepEqual(crudo('Suman 4 + −4 = 0'), ['+ −']);
  assert.deepEqual(crudo('d = −3 − −2 = −1'), ['− −']);
  assert.deepEqual(crudo('Cubo de 2: 1 × 1 × 1 = 1 ladrillos'), ['1 ladrillos']);
  assert.deepEqual(crudo('Con buena suerte, las 1 primeras serían rojas.'), ['1 primeras']);
  // Lo que está bien.
  for (const t of ['El 1s del hidrógeno; orden: 1s 2s 2p', 'El número 1a83 es múltiplo de 9', ['a3', { sub: ['', '(6)'] }, ' + 1a', { sub: ['', '(4)'] }],
    '1x + 1x = 2x', 'x = 1x: el coeficiente 1 no se escribe', 'Entre 1x, 2x y 3x', '12 = 3·vA + 1·vB', '(−10)² − 4 · 1 · k = 0', 'x − 5 = 1 · x − 5',
    ['x', { sup: ['', 'm + 1'] }, 'y', { sup: ['', '5'] }], ['E = ', { frac: ['−3', '5'] }, ' + ', { frac: ['−4', '5'] }], 'x − (−3)', '10π m', '0,1π',
    'tiene n + 1 términos', 'su exponente más 1 opciones', '5, 2 y 1 sueltos', '−1 y +1 alternados', 'con la 1 ves mejor', 'Con ℓ = 1 contarías el siguiente',
    '1 mes, 1 lunes, el resto 1 es par', '0,1 litros', '1 000 metros', 'Completa: 2 Na + Cl₂ → __ NaCl.', ['v', { sub: ['', 'máx'] }, ' = ω · A']]) {
    assert.deepEqual(crudo(t), [], JSON.stringify(t));
  }
});

test('texto-crudo: mira «Ahora tú» y «Así se resuelve» en sus semillas, la lectura del juego y el glosario', () => {
  const at = mal => ({ generar: s => ({ pregunta: `Caso ${s}: ¿cuántos quedan?`, opciones: [{ id: 'c', texto: `${s + 2}`, correcta: true },
    { id: 'a', texto: `${s + 3}`, siFuera: mal && s === 1 ? 'Quedan 1 caramelos.' : 'Contaste uno de más.' }], solucion: { texto: 'Se cuentan.' } }) });
  const rs = mal => ({ generar: s => ({ enunciado: `Caso ${s + 20}: ¿cuánto vale x?`, datos: ['x + 1 = 3'], pasos: [{ tipo: 'pide', texto: 'Piden x.' },
    { tipo: 'regla', texto: 'Paso el 1.' }, { tipo: 'cuentas', texto: mal && s === 4 ? 'Quedan 1x = 2.' : 'Queda x = 2.' }], respuesta: 'x = 2' }) });
  const juega = mal => ({ consigna: 'Mueve el lado.', controles: [{ id: 'a', etiqueta: 'Lado', min: 1, max: 9, paso: 1, inicio: 2 }], lectura: v => [`${v.a} ${mal || v.a !== 1 ? 'fotos' : 'foto'}`] });
  const con = (mal, glo) => unidad(idea({ ahoraTu: at(mal), resuelve: rs(mal), juega: juega(mal) }), { glosario: [{ termino: 'rapidez máxima', def: glo, simple: 'La mayor.', ejemplos: [] }] });
  const hs = de('texto-crudo', con(true, 'La mayor rapidez: v_máx = ω · A.'));
  assert.equal(hs.length, 4, hs.map(h => h.donde).join('\n'));
  assert.match(hs.find(h => /ahoraTu/.test(h.donde)).que, /plural con 1.*«1 caramelos»/);
  assert.match(hs.find(h => /resuelve/.test(h.donde)).que, /coeficiente 1.*«1x»/);
  assert.match(hs.find(h => /lectura/.test(h.donde)).donde, /juega lectura caso \{"a":1\}/);
  assert.match(hs.find(h => /glosario/.test(h.donde)).que, /«_» crudo.*«v_máx»/);
  assert.deepEqual(de('texto-crudo', con(false, 'La mayor rapidez del vaivén: vale ω · A.')), []);
});

// distractor-valor (3 dic 2026): lo que la explicación de un distractor dice que da su error es el valor de esa opción.
test('distractor-valor: la frase del error termina en el valor de su opción, nunca en el de la correcta', () => {
  const v = t => R.valoresDelError(t).map(x => x.n);
  // La frase del error: verbo del alumno o «eso/así da», hasta el fin de la frase o donde empieza otra idea.
  assert.deepEqual(v('Sumaste 3 + 4 = 7.'), ['7']);
  assert.deepEqual(v('Usaste el diámetro: da 26 cm. Piden el radio.'), ['26']);
  assert.deepEqual(v('Las barras no se reparten; así sale −9.'), ['−9']);
  // No es la frase del error: el paso bueno («Bien X = N»), la corrección tras «pero», un dato («h² = 144»), una condición.
  for (const t of ['Bien 24 ÷ 3 = 8. Pero ese ya es el número de términos: no se suma 1.', 'Bien la idea. Pero la raíz doble pide su cuadrado: 6² = 36.',
    'Usaste h² = 144 como si fuera la altura; falta sacar la raíz.', 'Sumaste 3 + 4 como si jalaran hacia el mismo lado, lo que solo pasa con θ = 0°.',
    'Así sale en base 10, con 10 + 1 = 11. Aquí la base es 4.', 'La fórmula está bien, pero b sale 2 veces y no 5, así que b sale 1 vez.']) {
    assert.deepEqual(v(t), [], t);
  }
  const at = (siFuera, texto = '9') => ({ generar: s => ({ pregunta: `Caso ${s}: un lado mide 4 cm y otro 3 cm. ¿Cuánto suman?`,
    opciones: [{ id: 'c', texto: '7', correcta: true }, { id: 'a', texto, siFuera }, { id: 'b', texto: 'No se puede', siFuera: 'Sí se puede: se suman.' }],
    solucion: { texto: 'Se suman.' } }) });
  const con = (siFuera, texto) => unidad(idea({ ahoraTu: at(siFuera, texto) }));
  // Otro valor.
  const otro = de('distractor-valor', con('Multiplicaste: 4 · 3 = 12.'));
  assert.equal(otro.length, 1);
  assert.match(otro[0].que, /la opción «9» se explica con otro valor: «Multiplicaste: 4 · 3 = 12» da 12/);
  assert.match(otro[0].que, /y \d+ casos más en el mismo sitio/, "una línea por sitio, con la cuenta de las semillas");
  // El valor de la correcta, como si fuera el suyo.
  const buena = de('distractor-valor', con('Sumaste 4 + 3 = 7.'));
  assert.match(buena[0].que, /con el valor de la correcta: «Sumaste 4 \+ 3 = 7» da 7, que es la respuesta correcta/);
  // El signo, si la opción es una sola cantidad.
  assert.match(de('distractor-valor', con('Restaste al revés: 3 − 12 = −9.'))[0].que, /signo contrario/);
  // Lo que está bien: el valor de la opción, la corrección tras «pero», un número de la pregunta, una opción sin números.
  for (const sf of ['Sumaste uno de más: 4 + 3 + 2 = 9.', 'Bien 4 + 3 = 7. Pero no se suma 2.', 'Contaste los dos lados: da 4.']) assert.deepEqual(de('distractor-valor', con(sf)), [], sf);
  assert.deepEqual(de('distractor-valor', con('Sumaste 4 + 3 = 7.', 'Ninguno')), []);
  // Predice y la pregunta de «En el mundo» también se miran.
  const P = { pregunta: '¿Cuánto suman 4 y 3?', opciones: [{ id: 'c', texto: '7', correcta: true }, { id: 'a', texto: '12', siFuera: 'Así da 1.' }] };
  assert.equal(de('distractor-valor', unidad(idea({ predice: P }))).length, 1);
});

// El ícono de la unidad (app/dibujos/<curso>.js) se ve en la cabecera y en el mapa antes de predecir (revisiones de la
// Etapa 7): no escribe la respuesta de una Predice ni de una misión. o.icono reemplaza el ícono de verdad.
test('icono-respuesta: el ícono de la unidad no escribe la respuesta de Predice ni de la misión', () => {
  const svg = (...ts) => `<svg class="dib" viewBox="0 0 160 120">${ts.map(t => `<text x="1" y="5" font-size="16">${t}</text>`).join('')}</svg>`;
  const ic = (def, ...ts) => de('icono-respuesta', def, { icono: svg(...ts) });
  // El texto: «Fe₂O₃» con «Fe³⁺», cuando Predice da Fe₂O₃ (también con la fórmula partida en <tspan>).
  const oxido = unidad(idea({ predice: predice('El hierro con carga 3+ se une al oxígeno. ¿Qué fórmula sale?', 'Fe₂O₃', ['FeO', 'Fe₃O₂']) }));
  const mal = ic(oxido, 'Fe³⁺', 'Fe₂O₃');
  assert.equal(mal.length, 1);
  assert.match(mal[0].donde, /idea 1 \(uno\) predice/);
  assert.match(mal[0].que, /el ícono de la unidad \(app\/dibujos\/fisica\.js\) escribe «Fe₂O₃», que es la respuesta de Predice/);
  assert.equal(ic(oxido, 'Fe<tspan dy="4">₂</tspan>O₃').length, 1, 'con <tspan> también');
  assert.deepEqual(ic(oxido, 'Fe³⁺', 'O²⁻'), [], 'las cargas de la pregunta no son la respuesta');
  assert.deepEqual(ic(oxido, 'Fe'), [], 'un símbolo suelto no cuenta');
  // El número: un «12» cuando la Predice da 12; no uno de una cifra, ni uno que dio la pregunta, ni una marca de escala.
  const num = (correcta, pregunta = 'Una caja tiene 3 filas de 4 latas. ¿Cuántas latas hay?', otras = ['7 latas', '34 latas']) => unidad(idea({ predice: predice(pregunta, correcta, otras) }));
  assert.match(ic(num('12 latas'), '12')[0].que, /escribe «12»/);
  assert.match(ic(num('12 latas'), 'x', '× 12')[0].que, /escribe «12»/, 'dentro de un texto más largo');
  assert.deepEqual(ic(num('12 latas'), '0', '12', '24', '36'), [], 'el 12 es una marca de la escala');
  assert.deepEqual(ic(num('12 latas', '¿Cuántas latas hay en 12 cajas de una lata?'), '12'), [], 'el 12 lo dio la pregunta');
  assert.deepEqual(ic(num('12 latas', undefined, ['12 cajas', '7 latas']), '12'), [], 'una opción incorrecta también dice 12: no distingue la correcta');
  assert.deepEqual(ic(num('2 latas', 'Una caja tiene 1 fila de 2 latas. ¿Cuántas latas hay?', ['1 lata', '0 latas']), '2', '1', '0'), [], 'números chicos');
  // La respuesta entera dentro de un texto del ícono, y una palabra que la pregunta ya dijo.
  const fact = unidad(idea({ predice: predice('¿Qué factor comparten x² + 5x + 6 y x² + 3x?', 'x + 3', ['x + 2', 'x']) }));
  assert.match(ic(fact, '(x+3)(x+2)')[0].que, /escribe «x \+ 3»/);
  const pal = unidad(idea({ predice: predice('¿Qué conector va: «Llovió, ___ salimos»?', 'pero', ['porque', 'además']) }));
  assert.match(ic(pal, 'pero')[0].que, /escribe «pero»/);
  assert.deepEqual(ic(pal, 'espero'), [], 'solo palabras enteras');
  // La misión: lo que dice su `bien`, que no estaba en su texto.
  const mis = bien => unidad(idea({ juega: { consigna: 'Mueve la carga.', mision: { texto: 'Arma la fórmula del hierro con el oxígeno.', bien } } }));
  assert.match(ic(mis('Quedó Fe₂O₃: seis cargas por lado.'), 'Fe₂O₃')[0].donde, /misión/);
  assert.deepEqual(ic(mis('Las cargas se cancelan.'), 'Fe₂O₃'), []);
});

// La regla corre con el ícono de verdad: lo lee de app/dibujos/ en Node.
test('icono-respuesta: el ícono de una unidad se lee de app/dibujos/<curso>.js', () => {
  assert.match(R.iconoDe('fisica.vectores'), /^<svg class="dib"[\s\S]*<text[^>]*>R<\/text>/);
  assert.equal(R.iconoDe('fisica.no-existe'), '');
});
