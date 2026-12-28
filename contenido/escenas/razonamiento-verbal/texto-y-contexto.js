/*
 * Texto y contexto en 3D: el texto en su soporte de verdad y, en la repisa, quién escribe, para quién, dónde y cuándo.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.texto-y-contexto'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'emisor-destinatario': [[/Les reenvío/, 'celular'], [/Estimados padres/, 'mama'], [/viernes 12/, 'calendario:viernes 12'], [/plan de seguridad/, 'persona'], [/Los espero/, 'profesora'], [/fichas del paseo/, 'ficha'], [/Repártanlas/, 'alumnos']],
    'deicticos': [[/no atendemos/, 'puertacerrada'], [/Volvemos/, 'reloj:8:00'], [/local de la junta/, 'casa'], [/9 de junio/, 'calendario:jun 9'], [/Te reenvío/, 'calendario:mayo 14'], [/Mañana recojo/, 'mochila']],
    'registro': [[/dire!|directora:/, 'sobre'], [/permiso/, 'reloj:11:00'], [/dentista/, 'muela'], [/Buenos días/, 'sol'], [/fiebre/, 'fiebre'], [/tareas/, 'cuaderno'], [/Mateo/, 'alumno'], [/Carmen/, 'mama']],
    'misma-frase': [[/mamá entra/, 'mama+cama'], [/son las diez/, 'reloj:10:00'], [/música/, 'parlante'], [/amigo le/, 'amigos'], [/guardián/, 'parque'], [/papas fritas/, 'papasfritas'], [/llama al mozo/, 'manoalzada'], [/tiene sal/, 'sal']],
  };
  // Lo que daría la respuesta: espera en su caja cerrada hasta que el alumno conteste.
  const GUARDA = {
    'emisor-destinatario': { juega: {}, predice: {} },
  };
  return va()(M, q, { reglas: COSAS[q.idea], guarda: GUARDA[q.idea] }).escena();
});
