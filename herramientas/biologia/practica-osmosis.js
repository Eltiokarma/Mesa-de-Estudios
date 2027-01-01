/* Seis preguntas propias para después de la lección, cada una con la razón de cada alternativa. `motor` dice qué cálculo la respalda (lo revisa leccion-osmosis.test.js).
   Las malas salen de ideas erróneas documentadas en alumnos (docs/biologia-osmosis.md, «Ideas erróneas»). */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.PracticaOsmosis = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
return [
  { id: 'lechuga', preg: 'Unas hojas de lechuga marchitas pasan media hora en agua fresca y quedan firmes. ¿Qué pasó en sus células?', ok: 'c', ops: [
    ['a', 'La pared absorbió agua y se puso más gruesa', 'La pared deja pasar el agua, pero no se engorda con ella. La firmeza viene de adentro: la célula llena la aprieta.'],
    ['b', 'El agua entró y ya no pudo salir', 'La membrana deja cruzar el agua en los dos sentidos. Entró más de la que salió, pero nunca dejó de salir.'],
    ['c', 'Entró más agua de la que salió, y la célula volvió a apretar su pared', 'Adentro hay más partículas disueltas que en el agua fresca, así que entra más agua. Al llenarse, la célula aprieta su pared y la hoja queda firme.'],
    ['d', 'Las partículas de adentro salieron hacia el agua', 'Los azúcares y las sales de la célula casi no cruzan la membrana. Lo que cruza es el agua.']], motor: { fn: 'cebolla', de: 16, a: 0, espera: 'crece' } },
  { id: 'mar', preg: 'Un náufrago bebe agua de mar, que tiene más partículas disueltas que su sangre. ¿Qué les pasa a sus glóbulos rojos si la sangre se vuelve más salada?', ok: 'b', ops: [
    ['a', 'Se hinchan hasta romperse', 'Eso ocurre cuando afuera hay menos partículas que adentro. Aquí hay más afuera.'],
    ['b', 'Pierden agua y se encogen', 'Con más partículas afuera, sale más agua de la que entra. El glóbulo se encoge.'],
    ['c', 'No cambian, porque la sal no cruza la membrana', 'Justamente porque la sal no cruza, queda de un solo lado y cambia cuánta agua sale y cuánta entra.'],
    ['d', 'Se llenan de sal', 'La sal casi no cruza la membrana. Lo que cambia es la cantidad de agua.']], motor: { fn: 'globulo', de: 9, a: 14, espera: 'baja' } },
  { id: 'equilibrio', preg: 'Una célula lleva un buen rato en una solución y su tamaño ya no cambia. ¿Qué está haciendo el agua?', ok: 'a', ops: [
    ['a', 'Cruza la membrana, tanta hacia adentro como hacia afuera', 'El tamaño no cambia porque lo que entra y lo que sale son iguales, no porque el agua esté quieta.'],
    ['b', 'Dejó de cruzar, porque ya se igualó', 'Que nada cambie a la vista no significa que nada se mueva. El agua sigue cruzando en los dos sentidos.'],
    ['c', 'Solo entra, pero muy despacio', 'Si solo entrara, la célula seguiría creciendo.'],
    ['d', 'Solo sale, y la pared la repone', 'La pared no fabrica ni guarda agua para la célula. Además, el agua cruza en los dos sentidos.']], motor: { fn: 'cruces', args: [.45, .45], espera: 'iguales' } },
  { id: 'vasos', preg: 'Pones tres tiritas iguales de cebolla en vasos con 0, 10 y 30 gramos de sal por litro. ¿En cuál se despega la membrana de la pared?', ok: 'c', ops: [
    ['a', 'En los tres', 'Con 0 gramos la célula está llena: afuera hay menos partículas que adentro.'],
    ['b', 'En los de 10 y 30', 'Con 10 gramos todavía hay más partículas adentro. En la cebolla, la membrana empieza a despegarse entre 12 y 17 gramos por litro.'],
    ['c', 'Solo en el de 30', 'Solo ahí hay más partículas afuera que adentro. Es lo que viste al mover la sal.'],
    ['d', 'Solo en el de 0', 'Sin sal afuera entra más agua de la que sale, y la membrana queda apretada contra la pared.']], motor: { fn: 'cebolla', separa: [30], junta: [0, 10] } },
  { id: 'pared', preg: 'Una célula de cebolla y un glóbulo rojo caen en agua pura. La primera resiste y el segundo se rompe. ¿Por qué?', ok: 'd', ops: [
    ['a', 'La pared no deja entrar el agua', 'La pared tiene huecos por donde el agua pasa. A las dos células les entra agua.'],
    ['b', 'La cebolla no tiene partículas disueltas', 'Tiene azúcares y otras cosas disueltas. Por eso mismo le entra agua.'],
    ['c', 'El glóbulo rojo no tiene membrana', 'Sí la tiene, y es la que se rompe. Lo que no tiene es pared.'],
    ['d', 'La pared casi no se estira, y su presión hace salir tanta agua como la que entra', 'Con esa presión la célula deja de crecer. El glóbulo rojo no tiene quién lo apriete, y sigue hinchándose.']], motor: { fn: 'pura' } },
  { id: 'jamon', preg: 'Las bacterias que malogran la carne tienen membrana y pared. ¿Por qué se conserva mejor la carne muy salada, como el charqui?', ok: 'b', ops: [
    ['a', 'La sal entra en las bacterias y las revienta', 'La sal casi no cruza la membrana. Y con más partículas afuera, el agua sale: no hay cómo reventarlas.'],
    ['b', 'Las bacterias pierden agua, y así casi no pueden crecer', 'Afuera hay más partículas que adentro, sale más agua de la que entra, y sin agua suficiente casi no crecen. La pared no lo impide.'],
    ['c', 'La pared de las bacterias no deja que pierdan agua, y se ahogan', 'La pared evita que una célula reviente, pero no que pierda agua.'],
    ['d', 'La sal jala el agua de la carne y la destruye', 'Nada jala el agua ni la destruye: sale de las células más de la que entra, y luego se escurre o se seca.']], motor: { fn: 'cebolla', de: 0, a: 30, espera: 'baja' } },
];
});
