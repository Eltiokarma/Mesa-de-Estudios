/*
 * Cohesión y coherencia en 3D: el texto en su soporte de verdad y, en la repisa, aquello que cada oración nombra, retoma o deja callado.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.cohesion-y-coherencia'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'no-contradiccion': [[/biblioteca abre de lunes a sábado|biblioteca abre de lunes a viernes|todos los días/, 'estante'], [/domingo no|abre también los domingos/, 'calendario:domingo'], [/lunes no/, 'calendario:lunes'], [/sábado no|solo los sábados/, 'calendario:sábado'], [/devuelven/, 'mesalibros']],
    'referente': [[/^Rosa, el pan/, 'horno+canasta'], [/dorado/, 'pan'], [/casa de tu abuela/, 'casa'], [/Ella te espera/, 'abuela'], [/directora pidió/, 'profesora'], [/lunes se revisarán/, 'calendario:lunes']],
    'repetir-sustituir-callar': [[/vive en la puna/, 'vicuna'], [/ichu/, 'pasto'], [/recorre/, 'cerros'], [/guardaparque/, 'turista'], [/mi tía vende papa/, 'sacopapa+sacochuno'], [/Atendemos/, 'reloj:6:00']],
    'conocido-y-nuevo': [[/red de caminos|esos caminos corrían/, 'caminoinca'], [/chasquis llevaban|vivían en casitas/, 'chasqui'], [/mensajes viajaban|Esos mensajes/, 'cusco'], [/puentes de soga|Esos puentes/, 'puentesoga'], [/gobernaban/, 'cusco'], [/llamas/, 'llamacarga'], [/quinua crece/, 'panoja'], [/Aguanta heladas/, 'helada'], [/granos se comen/, 'sopa']],
    'incluir': [[/camión/, 'camion'], [/cajas de libros|recibió libros donados|libros donados/, 'cajalibros'], [/abrió las cajas/, 'alumnos'], [/páginas sueltas|necesitaba arreglo|todos estaban rotos/, 'libroroto'], [/estantes/, 'estante'], [/cuadernos de Matemática/, 'cuaderno'], [/equipo de la biblioteca/, 'alumnos']],
  };
  // Lo que daría la respuesta: espera en su caja cerrada hasta que el alumno conteste.
  const GUARDA = {
    'referente': { juega: { deja: 1, ve: 'f' } },
  };
  return va()(M, q, { reglas: COSAS[q.idea], guarda: GUARDA[q.idea] }).escena();
});
