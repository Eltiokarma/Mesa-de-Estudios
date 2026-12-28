/*
 * Analogías en 3D: el texto en su soporte de verdad y, en la repisa, cada pareja, con sus dos cosas de verdad, para ver la relación y no solo el tema.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.analogias'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'relacion-no-tema': [[/^CARPINTERO/, 'carpintero+serrucho'], [/^PESCADOR/, 'pescador+red'], [/carpintero : taller/, 'carpintero+techado'], [/cirujano/, 'enfermera+bisturi'], [/carpintero : mesa/, 'carpintero+mesa'], [/árbol : madera/, 'arbol+leña'], [/carpintero : madera/, 'carpintero+leña'], [/costurera/, 'mama+vestido'], [/trucha : lago/, 'trucha+lago'], [/tejedora/, 'mama+telar'], [/cliente/, 'persona+mesa']],
    'parte-o-clase': [[/^cóndor/, 'condor+ave'], [/^dedo/, 'dedo+mano'], [/^mesa/, 'mesa+mueble'], [/^pétalo/, 'petalo+flor'], [/^trucha/, 'trucha+pez'], [/^ÁRBOL/, 'arbol+bosque'], [/eucalipto/, 'arbol+maceta'], [/abeja/, 'abeja+enjambre'], [/hoja : rama/, 'hojita+rama'], [/leña/, 'leña+fuego']],
    'clase-y-causa': [[/^HUMO/, 'humo+fuego'], [/^SISMO/, 'sismo+derrumbe'], [/^chispa/, 'chispa+incendio'], [/^incendio/, 'incendio+chispa'], [/^fiebre/, 'fiebre+virus'], [/^virus/, 'virus+fiebre'], [/^golpe/, 'golpe+moreton'], [/^moretón/, 'moreton+golpe'], [/^llanto/, 'llanto+pena'], [/^pena/, 'pena+llanto'], [/^lunes/, 'calendario:lunes+calendario:martes'], [/^martes/, 'calendario:martes+calendario:lunes'], [/lluvia : barro/, 'lluvia+barro'], [/barro : lluvia/, 'barro+lluvia'], [/noche/, 'luna+sol'], [/leña/, 'leña+chimenea']],
    'sinonimo-antonimo': [[/^TIBIO/, 'tibia+caliente'], [/cansado/, 'alegre+cansado'], [/contento/, 'alegre+contento'], [/risueño/, 'alegre+risueno'], [/triste/, 'alegre+triste'], [/^aguacero/, 'lluvia+lluviapoca'], [/^llovizna/, 'lluviapoca+lluvia'], [/termómetro/, 'fiebre+enfermera'], [/pobre/, 'monedauna+monedas']],
    'puente-justa': [[/^CANTANTE/, 'cantante+nota'], [/^MINERO/, 'minero+mina'], [/^profesor/, 'profesora+colegio'], [/^enfermo/, 'cama+hospital'], [/^chofer/, 'persona+combi'], [/^cocinero/, 'abuelaolla'], [/^hospital/, 'hospital+enfermera'], [/guitarrista/, 'persona+guitarra'], [/pescador/, 'pescador'], [/bailarín/, 'bailarin'], [/correr/, 'corre']],
  };
  // Lo que daría la respuesta: espera en su caja cerrada hasta que el alumno conteste.
  const GUARDA = {
    'relacion-no-tema': { juega: { deja: 1 }, predice: { deja: 1 } },
    'parte-o-clase': { juega: { ve: 'i' }, predice: { deja: 1 } },
    'clase-y-causa': { juega: { deja: 1, ve: 'i' }, predice: { deja: 1 } },
    'sinonimo-antonimo': { juega: { ve: 'i' }, predice: { deja: 1 } },
    'puente-justa': { juega: {}, predice: { deja: 1 } },
  };
  return va()(M, q, { reglas: COSAS[q.idea], guarda: GUARDA[q.idea] }).escena();
});
