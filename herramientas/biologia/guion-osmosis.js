/* «La cebolla y la sal»: lo que dice Kaira. Ya está grabado: cuándo suena cada palabra está en guion-osmosis-voz.js, que sale de la grabación (herramientas/teoria-mundos/voz-a-guion.py). Si cambia un texto, hay que volver a grabar esa frase.
   [id, parte, cara, subtítulo, { aire }]; `aire` son los segundos callados después, para que la idea se asiente. La idea entera, en una oración: el agua sale de la célula porque afuera hay más partículas disueltas que no pueden cruzar la membrana.
   Se cuida (fuentes en docs/biologia-osmosis.md): nada «jala» el agua, el agua nunca se detiene, la pared deja pasar la sal y la membrana no. */
(function (root, fabrica) { const n = typeof module === 'object' && module.exports, api = fabrica(n ? require('./guion-osmosis-voz.js') : (root.TIEMPOS_VOZ || {}).osmosis); if (n) module.exports = api; else root.GuionOsmosis = api; })(typeof self !== 'undefined' ? self : this, function (VOZ) {
'use strict';
const FRASES = [
  // 0 · Dos platos
  ['a1', 0, 'calma', 'Para la salsa criolla, la cebolla se corta y se le echa sal. Al rato hay agua en el plato, y nadie se la puso.'],
  ['a2', 0, 'curioso', 'Soy Kaira, y hoy vas a averiguar de dónde sale. Aquí tienes dos platos con la misma cebolla, bien escurrida.'],
  ['a3', 0, 'explica', 'A uno le vas a echar sal. Al otro no, para tener con qué comparar.'],
  ['a4', 0, 'calma', 'Pasan quince minutos. El plato sin sal sigue casi igual. En el plato con sal, la cebolla se ablandó y hay un charquito.', { aire: .6 }],
  ['a5', 0, 'curioso', '¿De dónde salió esa agua?'],
  ['qdentro', 0, 'alegria', 'Sí, estaba dentro de la cebolla. Falta lo más raro: por qué sale.'],
  ['qsal', 0, 'explica', 'La sal desaparece a la vista, pero sigue siendo sal: no se vuelve agua. Esa agua estaba dentro de la cebolla.'],
  ['qaire', 0, 'explica', 'La sal sí junta humedad del aire, pero en quince minutos es muy poquita. Esa agua estaba dentro de la cebolla.'],
  ['qns', 0, 'calma', 'Está bien no saberlo todavía. Esa agua estaba dentro de la cebolla.'],
  ['a6', 0, 'piensa', 'La cebolla es casi toda agua, así que agua tenía. Lo raro es que saliera sola, sin que nadie la exprimiera. Para ver por qué, hay que entrar.', { aire: .6 }],
  // 1 · Dentro de la cebolla
  ['b1', 1, 'explica', 'Este es un pedacito de su piel morada, agrandado unas mil veces. Cada cuartito alargado es una célula.'],
  ['b2', 1, 'curioso', 'Vamos a meternos en una, antes de que le llegue la sal.', { aire: .4 }],
  ['b3', 1, 'explica', 'Ya estamos junto a ella. Lo morado es agua con color, y ocupa casi toda la célula.'],
  ['b4', 1, 'explica', 'Los puntos amarillos son azúcares y otras cosas disueltas en esa agua. A todo lo que está disuelto le diremos partículas.', { aire: .7 }],
  ['b5', 1, 'explica', 'A esa agua la envuelve la membrana, una piel delgadísima. El agua la cruza. Los azúcares y la sal, casi nunca.', { aire: .8 }],
  ['b6', 1, 'explica', 'Por fuera está la pared, que es firme. Tiene huecos, y por ahí sí pasan el agua y la sal.', { aire: .7 }],
  ['b7', 1, 'curioso', 'Ahora llega la sal de tu plato. Se disolvió en el poquito de jugo que moja el corte, pasa la pared y no cruza la membrana.'],
  ['b8', 1, 'sorpresa', 'Mira la membrana: se despega de la pared y se encoge con todo lo que envuelve. La célula está perdiendo agua.', { aire: .8 }],
  ['b9', 1, 'piensa', 'El agua sale cruzando la membrana. Vamos a acercarnos muchísimo más, hasta ver sus moléculas una por una.'],
  // 2 · En la membrana
  ['c1', 2, 'explica', 'Esta es la membrana, vista de costado. A la izquierda queda el interior de la célula, y a la derecha, lo de afuera.'],
  ['c2', 2, 'explica', 'Las bolitas celestes son agua. Empecemos sin sal, con las mismas partículas disueltas adentro y afuera.'],
  ['c3', 2, 'curioso', 'Lo dejé todo quieto a propósito. Cuando lo suelte, ¿qué hará el agua?'],
  ['wigual', 2, 'alegria', 'Así es. Mírala: cruza sin parar, en los dos sentidos.'],
  ['wpara', 2, 'explica', 'Muchos piensan eso. Pero mírala: cruza sin parar, en los dos sentidos.'],
  ['wsale', 2, 'explica', 'Saldría más si hubiera una diferencia, y aquí no la hay. Mírala: cruza sin parar, en los dos sentidos.'],
  ['wns', 2, 'calma', 'Pues la soltamos y miramos. Cruza sin parar, en los dos sentidos.'],
  ['c4', 2, 'explica', 'Contemos un ratito. Salen ocho y entran ocho. El agua no se detiene, pero la célula queda igual.', { aire: .5 }],
  ['c5', 2, 'curioso', 'Ahora ponemos la sal afuera. Sus partículas chocan con la membrana y rebotan, porque casi nunca logran cruzar.'],
  ['c6', 2, 'piensa', 'Fíjate en una partícula de sal. Al rebotar, aparta de la membrana un poco del agua que iba a entrar a la célula.', { aire: .4 }],
  ['c6b', 2, 'explica', 'Las partículas de adentro hacen lo mismo con el agua que iba a salir. Pero hay más partículas afuera, y por eso entra menos agua.', { aire: .4 }],
  ['c7', 2, 'explica', 'Contemos otra vez. Salen ocho y solo entran tres. De a poquitos, la célula va perdiendo agua.', { aire: .5 }],
  ['c8', 2, 'explica', 'Así que nadie jala el agua. Cruza sola, en los dos sentidos. Solo que entra menos de la que sale.', { aire: .7 }],
  ['c9', 2, 'calma', 'A eso se le llama ósmosis: el agua cruza una membrana, y pasa más hacia el lado con más partículas disueltas.', { aire: .8 }],
  // 3 · En tus manos
  ['d1', 3, 'curioso', 'Volvamos a la célula entera. Ahora la sal de afuera la pones tú.'],
  ['m1', 3, 'alegria', 'La membrana se despegó de la pared. Hay más partículas afuera que adentro, así que salió más agua de la que entró.'],
  ['m2', 3, 'alegria', 'La célula se llenó otra vez. Con tan poca sal afuera, hay más partículas adentro, y entra más agua de la que sale.'],
  ['d2', 3, 'piensa', 'Adentro todavía hay más partículas que afuera. Y aun así, la célula ya no crece más. ¿Qué la detiene?', { aire: .8 }],
  ['d3', 3, 'explica', 'La pared. Deja pasar el agua, pero casi no se estira y aprieta a la célula. Con esa presión sale tanta agua como la que entra.', { aire: .8 }],
  ['d4', 3, 'calma', 'Por eso una lechuga marchita suele revivir en agua: sus células se llenan y vuelven a apretar sus paredes.'],
  // 4 · Una célula sin pared
  ['e1', 4, 'explica', 'Con dos preguntas puedes adivinar qué le pasa a otra célula. La primera: ¿dónde hay más partículas, adentro o afuera? Hacia ese lado pasa más agua.', { aire: .7 }],
  ['e2', 4, 'explica', 'La segunda: ¿tiene pared? Si le entra agua, la pared evita que reviente. Si le sale, la pared no lo impide.', { aire: .8 }],
  ['e3', 4, 'curioso', 'Probemos con una célula tuya: un glóbulo rojo, de los que llevan oxígeno por tu sangre.', { aire: .4 }],
  ['e4', 4, 'explica', 'Adentro lleva agua con muchas partículas disueltas. Tiene membrana, pero no tiene pared.'],
  ['e5', 4, 'curioso', 'Lo vamos a poner en agua pura, sin nada disuelto. ¿Qué le va a pasar?'],
  ['xrompe', 4, 'alegria', 'Se rompe, sí. Mira cómo pasa.'],
  ['xpara', 4, 'explica', 'Eso haría la célula de cebolla, porque tiene pared. Este no tiene. Mira qué pasa.'],
  ['xencoge', 4, 'explica', 'La cebolla se encogió porque había más partículas afuera. Aquí hay más adentro. Mira qué pasa.'],
  ['xns', 4, 'calma', 'Hazle las dos preguntas: dónde hay más partículas, y si tiene pared. Ahora mira qué pasa.'],
  ['e6', 4, 'explica', 'Adentro hay más partículas, así que entra más agua de la que sale. Se hincha y se pone redondo.', { aire: .4 }],
  ['e7', 4, 'sorpresa', 'Como no hay pared que lo detenga, la membrana se rompe y se derrama lo que tiñe de rojo la sangre.', { aire: .8 }],
  ['e8', 4, 'explica', 'Por eso el suero que te ponen en la vena no es agua sola. Lleva nueve gramos de sal por litro.'],
  ['e9', 4, 'calma', 'Con esa sal hay casi las mismas partículas adentro y afuera. Entra tanta agua como la que sale, y el glóbulo queda igual.'],
  // 5 · La respuesta
  ['f1', 5, 'calma', 'Volvamos a tu plato. Ese charquito estaba dentro de las células de la cebolla.'],
  ['f2', 5, 'explica', 'Afuera, con la sal, quedaron más partículas que adentro, y salió más agua de la que entró. Las células ya no aprietan sus paredes: por eso se ablandó.', { aire: .7 }],
  ['f3', 5, 'complice', 'Cuando veas algo salado y agua, pregunta primero dónde hay más partículas.'],
];
return { FRASES, frases: FRASES.map(([id, p, cara, sub, mas]) => Object.assign({ id, p, cara, sub }, VOZ[id], mas)) };
});
