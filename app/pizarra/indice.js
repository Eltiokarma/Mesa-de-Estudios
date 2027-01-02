/* Las lecciones de pizarra: quién da cada una, en qué curso vive, de qué tema es y qué hay que traer para abrirla (docs/pizarra-viva.md).
 * Es lo único que carga el salón; el lector, el 3D de la lección y su contenido llegan recién al abrir una.
 *   Pizarras.de(curso) · Pizarras.del(unidad) · Pizarras.por(id) · Pizarras.traer(id, script) → Promise · Pizarras.voz(id) → archivo o null
 * Las de muestra (`muestra`) son de un curso que todavía está en preparación, y pasan dentro de un mundo: todo lo suyo viene en
 * mundos/<id>.js (docs/leccion-en-el-salon.md). No cuentan en el avance de ningún curso.
 * La voz: pizarra/voz/voces.json dice qué lecciones tienen grabación ({ "rosa": "rosa.js" }). Sin entrada, la lección va con subtítulos. */
(function (root) {
'use strict';
const l = (id, curso, unidad, quien, nombre, corto, tema, mas = ['sin-voz']) => ({ id, curso, unidad: unidad.includes('.') ? unidad : `${curso}.${unidad}`, quien, nombre, corto, tema, mas });
const TILO = ['mundo-carrito', 'guion-tilo'];
// Las que salen de la pizarra y pasan en un lugar (app/mundos/<id>.js). Sin 3D, y en modo plano, se ven en la pizarra.
const MUNDOS = ['rosa', 'doble', 'rampa', 'nico', 'huevo', 'globos', 'farol', 'reloj', 'agua', 'reflejo', 'cuadrado', 'letreros', 'angulos', 'onda', 'conectores'];
const LISTA = [
  l('rampa', 'fisica', 'trabajo-y-energia', 'Tilo', 'El cajón en la rampa', 'La rampa', 'Trabajo y energía', ['guion-tilo']),
  l('rosa', 'fisica', 'trabajo-y-energia', 'Tilo', 'El carrito de Rosa', 'Rosa', 'Trabajo y energía', TILO),
  l('doble', 'fisica', 'trabajo-y-energia', 'Tilo', 'Rosa, con el doble', 'El doble', 'Trabajo y energía', TILO),
  Object.assign(l('energia', 'fisica', 'trabajo-y-energia', 'Tilo', 'El carrito sin motor', 'La montaña rusa', 'Conservación de la energía', []), { sinPizarra: true }),
  l('nico', 'fisica', 'razonamiento-matematico.planteo-de-ecuaciones', 'Tilo', 'Las monedas de Nico', 'La combi', 'Planteo de ecuaciones', ['guion-tilo']),
  l('agua', 'quimica', 'reacciones-y-balance', 'Bruna', 'El agua, átomo por átomo', 'El agua', 'Balance de ecuaciones', ['sin-voz', 'guion-agua']),
  l('reflejo', 'algebra', 'inecuaciones', 'Nox', 'Cuando el orden se da la vuelta', 'El orden', 'Inecuaciones'),
  l('cuadrado', 'aritmetica', 'mcd-y-mcm', 'Luma', 'El cuadrado más grande que entra justo', 'El cuadrado', 'Máximo común divisor'),
  l('angulos', 'geometria', 'triangulos', 'Neri', 'Los tres ángulos, en una recta', 'Los ángulos', 'Triángulos', ['sin-voz', 'guion-angulos']),
  l('onda', 'trigonometria', 'funciones-trigonometricas', 'Mara', 'La altura del punto que gira', 'La altura', 'Seno de un ángulo'),
  l('letreros', 'razonamiento-matematico', 'verdades-y-mentiras', 'Faro', 'Dos que se contradicen', 'Los letreros', 'Verdades y mentiras', ['sin-voz', 'guion-letreros']),
  l('conectores', 'razonamiento-verbal', 'conectores', 'Iris', 'Hacia dónde va la idea', 'Los conectores', 'Conectores', ['sin-voz', 'guion-conectores-voz']),
  // Con voz grabada y objetos que salen de la pizarra
  l('huevo', 'quimica', 'estequiometria', 'Bruna', 'El huevo de Milagros', 'El huevo', 'Reactivo limitante', ['objetos', 'cosas-huevo', 'guion-huevo']),
  l('globos', 'quimica', 'geometria-molecular', 'Bruna', 'Los globos de Nilda', 'Los globos', 'Geometría molecular', ['objetos', 'cosas-globos', 'guion-globos']),
  l('farol', 'geometria', 'poliedros', 'Neri', 'El farol de Lucio', 'El farol', 'Poliedros', ['objetos', 'cosas-farol', 'guion-farol']),
  l('reloj', 'razonamiento-matematico', 'cronometria-y-calendarios', 'Faro', 'El reloj de doña Justa', 'El reloj', 'Relojes y calendarios', ['objetos', 'cosas-reloj', 'guion-reloj']),
  // De muestra: su curso todavía no está en el catálogo
  Object.assign(l('cebolla', 'biologia', 'membrana-y-transporte', 'Kaira', 'La cebolla y la sal', 'La cebolla', 'Ósmosis', []), { muestra: true, pregunta: 'Le echas sal a la cebolla y al rato hay agua en el plato. ¿De dónde salió?' }),
  Object.assign(l('comas', 'lenguaje', 'oracion-adjetiva', 'Iris', 'Dos comas', 'Las comas', 'Explicativas y especificativas', []), { muestra: true, pregunta: 'Elena quiere mandar dos cajas y su nota manda seis. ¿Qué dicen las comas?' }),
];
// `sinPizarra`: no tiene versión de pizarra. En modo plano se lee en texto.
for (const q of LISTA) { q.sinPizarra = !!(q.muestra || q.sinPizarra); q.mundo = q.sinPizarra || MUNDOS.includes(q.id); }
const COMUN = ['/nucleo/personaje.js', '/nucleo/personaje-guion.js', '/nucleo/letra-de-mano.js', '/nucleo/pizarra-viva.js', '/nucleo/pizarra-magica.js', '/nucleo/pizarra-vista.js', '/app/sala/aula-personajes.js', '/app/pizarra/kit.js'], FIN = ['/app/pizarra/escenario.js', '/app/pizarra/lector.js'];
let voces = null, listas = {};
const por = id => LISTA.find(q => q.id === id) || null, archivos = (id, enMundo) => { const q = por(id); return q && (q.sinPizarra || enMundo && q.mundo) ? ['/app/mundos/abrir.js', ...(id === 'comas' ? [] : ['/app/mundos/comun.js']), ...(q.mas.includes('guion-tilo') ? ['/app/pizarra/guion-tilo.js'] : []), `/app/mundos/${id}.js`] : q ? [...COMUN, ...q.mas.map(f => `/app/pizarra/${f}.js`), `/app/pizarra/leccion-${id}.js`, ...FIN] : []; };
const api = {
  LISTA, por, archivos, de: curso => LISTA.filter(q => q.curso === curso), del: unidad => LISTA.filter(q => q.unidad === unidad),
  voz: id => (listas[id] ? `/app/pizarra/voz/${listas[id]}` : null),
  /** Trae lo que la lección necesita, en orden. Si no se sabe qué tiene voz, va con subtítulos. */
  /** `enMundo`: la versión que pasa en un lugar, si la lección la tiene. */
  traer: (id, script, enMundo) => Promise.all([voces || (voces = fetch('pizarra/voz/voces.json').then(r => (r.ok ? r.json() : {})).then(v => { listas = v || {}; }, () => { voces = null; })), ...archivos(id, enMundo).map(script)]),
};
root.Pizarras = api; if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
