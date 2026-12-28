/*
 * Lectura en inglés en 3D: el texto en su soporte de verdad y, en la repisa, lo que nombra cada oración en inglés, sin traducirla.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.lectura-en-ingles'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'palabras-que-enganan': [[/meets in the school library/, 'estante'], [/Thursday/, 'calendario:Thursday'], [/dictionary/, 'diccionario+lapiz'], [/arrive on time/, 'reloj:8:00'], [/fell in front/, 'alumnos']],
    'palabras-pequenas': [[/students/, 'examen'], [/results are here/, 'hoja'], [/bread/, 'pan'], [/four every/, 'reloj:4:00']],
    'main-idea': [[/reading corner/, 'estante'], [/comics/, 'historieta'], [/more students/, 'alumnos'], [/Saturday meeting/, 'puertacon:Room 4'], [/painted/, 'brocha'], [/start at ten/, 'reloj:10:00']],
    'stated-or-not': [[/Juliaca with/, 'abuela'], [/walk to school/, 'alumno'], [/medicine/, 'estetoscopio'], [/Open from/, 'museo'], [/Entrance/, 'carne']],
    'infer': [[/left at/, 'bus+reloj:8:00'], [/at 8:15/, 'reloj:8:15'], [/never waits/, 'nina'], [/fridge/, 'refrigeradora'], [/Heat it/, 'microondas'], [/home at seven/, 'reloj:7:00']],
  };
  // Lo que daría la respuesta: espera en su caja cerrada hasta que el alumno conteste.
  const GUARDA = {
    'palabras-que-enganan': { juega: {} },
  };
  return va()(M, q, { reglas: COSAS[q.idea], guarda: GUARDA[q.idea] }).escena();
});
