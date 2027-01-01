/* Los dos salones y los cursos que ya tienen su sitio (docs/aula-mas-cursos.md). Es lo mismo que dice sala/aula/plano.json, en corto y
 * disponible desde el primer cuadro: lo usan la lista de cursos, la pantalla plana y las rutas. aula.test.js cuida que coincidan.
 *
 *   Salones.LISTA                  → [{ id, nombre, cursos }] en el orden en que se entra
 *   Salones.de(curso)              → 'ciencias' | 'letras' | null
 *   Salones.pendientes(catalogo)   → los que tienen sitio y todavía no tienen lecciones: [{ id, nombre, salon, pendiente: true, unidades: [] }]
 *   Salones.con(curso)             → el otro curso de su mismo sitio, o null
 */
(function (raiz) {
'use strict';
// Por filas, de la puerta al fondo: izquierda y derecha de quien entra.
const LISTA = [
  { id: 'ciencias', nombre: 'Salón de ciencias', cursos: ['aritmetica', 'geometria', 'algebra', 'trigonometria', 'razonamiento-matematico', 'fisica', 'biologia', 'quimica'] },
  { id: 'letras', nombre: 'Salón de letras', cursos: ['razonamiento-verbal', 'lenguaje', 'historia', 'literatura', 'geografia', 'filosofia', 'economia', 'psicologia', 'educacion-civica'] },
];
const NOMBRES = { biologia: 'Biología', lenguaje: 'Lenguaje', literatura: 'Literatura', historia: 'Historia', geografia: 'Geografía', economia: 'Economía', filosofia: 'Filosofía', psicologia: 'Psicología', 'educacion-civica': 'Educación Cívica' };
// La luz de cada curso, para la tiza.
const LUZ = { aritmetica: 'f5c56f', algebra: '9ccbff', 'razonamiento-matematico': 'e8dc7a', 'razonamiento-verbal': '86dbe0', geometria: 'ffb3bd', trigonometria: 'ffb58a', fisica: 'b9b4ff', quimica: '93dcb8', biologia: '8fe0ee', lenguaje: '86dbe0', literatura: 'ffb0b4', filosofia: 'b9b4ff', psicologia: 'f5b3e0', historia: 'ffbf8a', geografia: 'a4e0a6', economia: 'efd77a', 'educacion-civica': '9ccbff' };
const JUNTOS = [['razonamiento-verbal', 'lenguaje']];
const de = c => (LISTA.find(s => s.cursos.includes(c)) || {}).id || null;
// Un curso deja de estar pendiente solo: apenas el catálogo lo trae con unidades.
const pendientes = cat => LISTA.flatMap(s => s.cursos.filter(c => NOMBRES[c] && !(cat && cat.cursos.some(k => k.id === c && k.unidades.length))).map(id => ({ id, nombre: NOMBRES[id], salon: s.id, pendiente: true, unidades: [] })));
const con = c => { const j = JUNTOS.find(q => q.includes(c)); return j ? j.find(q => q !== c) : null; };
const api = { LISTA, NOMBRES, LUZ, de, con, pendientes, nombre: s => (LISTA.find(q => q.id === s) || LISTA[0]).nombre, otro: s => LISTA.find(q => q.id !== s).id };
raiz.Salones = api; if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
