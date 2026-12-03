# Lector en frío: «Cortes, pesadas y balanzas» (razonamiento-matematico.cortes-y-pesadas)

3 dic 2026. Un lector en frío, que hizo de alumno de 5.º de Juliaca, miró las capturas: 6 ideas con sus momentos y 18
tarjetas de ejemplos (tres por idea). Las capturas se sacaron con `--entera --lector`. Las cuentas que hizo están todas
bien.

Lo que más le trabó:
- **Pesas en los dos platillos.** El enunciado pide «solo al frente», pero los Datos y Faro explican cómo restar junto
  al saco.
- **Regla de apilar.** El texto dice «filas y columnas aparte», pero la fórmula usa el total (T = 12); con 3 × 5 darían
  respuestas distintas.
- **Dibujos que contradicen.** La tarjeta 09 dibuja 4 bolsas y el enunciado dice 9; «15 cm» y «6 m» van sobre la soga
  entera, pintada toda del color del trozo.
- **Colores que cambian.** El mango pasa de gris a violeta y el saco de naranja a violeta al resolver.
- **Datos que regalan o no calzan.** c = n en el collar, 2 a la c con «3 cortes», 3³ = 27 con 27 canicas, «en el montón
  queda el resto» en la Predice de sacar; «T: tarjetas» con chocolates, «saco» con queso, «1 kg = 1000 g» que sobra, n
  sin definir con los árboles.
- **Lo que no se enseñó.** 2 a la k en «En el mundo» de pesadas; dos formas de la misma relación al sacar; 26,5 y pesas en
  platillos opuestos sin explicar; cómo se arma un peso restando.
- **Objetos.** Las papayas parecen huevos, el mango parece manzana y no está en la leyenda, los árboles parecen postes.
- **Faro.** Habla del «primer corte» cuando el paso 1 es dividir; en Lee y en «Ahora tú» su burbuja sale sin el zorro.

## Correcciones de la ronda 1

### Prioritarias

| Lo que señaló | Cómo quedó | Archivo |
| --- | --- | --- |
| «Solo al frente» con Datos y Faro que restan | Los Datos de «hasta qué peso» dependen del caso: en los dos platillos, dónde va cada pesa; solo al frente, «cada pesa suma o se queda afuera». El paso «regla» de «Así se resuelve» también. La voz de «Ahora tú» pasa a «Mira dónde pueden ir las pesas». Prueba: con «solo al frente», ningún dato dice «junto» ni «resta». | `cortes-y-pesadas.js` (pesas-en-dos-platillos), `.test.js` |
| «Una pesa de 1, 3, 9, 27…» suena a una sola | «Con una pesa de cada valor, 1, 3, 9, 27… kg, se mide todo peso entero hasta la suma de todas.» | ídem, regla |
| «Una pesa junto al saco ayuda al saco» | «La pesa junto al saco carga su mismo platillo.» | ídem, juega |
| Regla de apilar con dos caminos | Una sola regla: en una tira, el menor c con 2 a la c que alcanza; en una cuadrícula, ese c para filas y para columnas, y se suman; el texto dice que el total engaña (3 × 5 pide 5, aunque 16 alcance a 15). La ecuación es la del dibujo: c = 2 + 2 = 4. El ejemplo 10 (5 × 6, nivel 2) agrega el paso que distingue los dos caminos (el total pediría 5; son 6). Comprobado: con piezas que se reacomodan y apilan, el mínimo es ⌈log₂ f⌉ + ⌈log₂ m⌉ (cada corte baja a lo más en 1 ese número de la pieza más grande). | ídem (apilar) |
| Tarjeta 09: 4 bolsas dibujadas, 9 en el enunciado | La pieza dibuja más de cuatro sacos como uno con su «×9» (y «×8» en el ejemplo 10). Prueba: el dibujo trae tantos sacos o bolsas como el enunciado. | `rm-pesadas.js`, `cortes-y-pesadas.js` |
| «15 cm» y «6 m» sobre la soga entera | El largo del trozo va en una cota turquesa sobre ese trozo (dato `trozo` = d ÷ L); sin cortes, la soga queda en tinta. Si el trozo sale de menos de 40 px se dibuja de 40 y la figura dice «El dibujo no está a escala». Prueba en la pieza. | `rm-pesadas.js`, figCortes y ejemplos de cortes |
| Mango y saco cambian a violeta | Cada objeto tiene color fijo en toda la unidad; el papel «seguro» solo pinta su número («×12», «40 kg»). Prueba en la pieza. | `rm-pesadas.js` |
| Datos que regalan | Cortes: fuera «c = n − 1 / c = n» y «postes = n + 1» de todos los Datos; entra «Tramo: el espacio entre dos postes vecinos. Tramos = largo ÷ distancia». «Cuántas piezas con c cortes»: Datos «c: cortes» y «Apilando, un corte recto atraviesa todas las piezas de la pila» (sin 2 a la c). Canicas: fuera la tabla de potencias de 3, también de la Predice (queda «la distinta pesa más»). Predice de sacar: «Sacar: se echa en un platillo hasta equilibrar las pesas del otro» (ya no dice qué queda). Prueba: ninguna de esas líneas vuelve. | `cortes-y-pesadas.js`, `.test.js` |
| Datos que no calzan | «T: cuántas piezas hay que separar»; queso, canela y arroz con «Cada pesa va al frente del queso (suma), junto al queso (resta) o afuera»; fuera «1 kg = 1000 g»; los árboles con «Tramo» (sin n). Dos enunciados de «cuántos pesos» dicen ahora «de un saco». Prueba: «tarjetas», «saco» y «1 kg = 1000 g» solo donde el enunciado los trae. | ídem |
| 2 a la k sin enseñar (Dorfman) | El párrafo dice «cada pesada deja un tercio y se multiplica por 3; cada prueba deja la mitad y se multiplica por 2»; el porqué, «cinco veces la mitad lleva de 32 a 1». Sin potencias de 2 escritas. | ídem (minimo-de-pesadas, mundo) |
| Dos formas de la misma relación al sacar | Datos y ejemplo 8 usan solo a = (M − p) ÷ 2, la de la regla. | ídem (sacar-una-cantidad) |
| Tarjeta 15: «24, 26,5 o 7» y pesas opuestas | «Una sola da montones como 24 kg, 7 kg o 43 kg, y ninguno es 18»; el ejemplo 12, «3 kg y 37 kg, o dos montones que no son kilos enteros». La convención (pesas en cualquier platillo) queda dicha en Datos. | ídem |
| Tarjeta 10: no muestra cómo se resta | Segundo paso: «Un saco de 2 kg: la de 3 al frente y la de 1 junto al saco. Uno de 5 kg: la de 9 al frente, y las de 3 y 1 junto al saco», con 2 = 3 − 1 y 5 = 9 − 3 − 1. «Así se resuelve» de ese tipo da los mismos ejemplos. | ídem |
| Hojas y páginas mezcladas | La línea dice «3 dobleces: 2 × 2 × 2 = 8 hojas», y aparte: «Cada hoja tiene dos caras, y cada cara es una página: las 8 hojas de un pliego en octavo dan 16 páginas». El porqué de la pregunta ya no agrega páginas. | ídem (apilar, mundo) |
| Faro habla del primer corte en Mira | «Primero se cuentan los trozos.» | ídem (cortes, mira) |

### Después

| Lo que señaló | Cómo quedó | Archivo |
| --- | --- | --- |
| Papayas como huevos | Media papaya abierta: cáscara, pulpa y cuatro pepas negras. Sigue marcada `data-prueba`. | `rm-pesadas.js` |
| Mango como manzana, sin leyenda | Riñón ladeado con tallo y hoja; entra en la leyenda del juego («todos los mangos pesan igual»). Sigue marcado `data-prueba`. | `rm-pesadas.js`, juega de sustituir |
| Árboles como postes | `arbol: true` dibuja tronco y copa (en línea y en contorno cerrado); el texto alternativo dice «árboles». Sigue marcado `data-prueba`. | `rm-pesadas.js`, ejemplo 8 de cortes |
| Burbuja de Faro sin el zorro en Lee y «Ahora tú» | **No corregido aquí: es de la app** (`app/teoria.js` monta la mascota; en Predice sí sale). Queda para la sesión. | — |

Las mismas líneas de Datos se cambiaron en la práctica `rm-cortes-ideas` (generador y papel, regenerado con
`herramientas/papel-generador.js`).

Además, de la revisión de las lecciones 1 y 5: las cuentas que estaban dentro de la prosa de Lee, la regla, Mira y «En
el mundo» se dicen en palabras (la ecuación sigue en su campo), y los «Vale si» de cortes, apilar, pesas y sacar quedan
solo con condiciones (salen las notas).

Capturas después de corregir: `scratchpad/e12/rm-cierre/despues/` (138, sin pantallas de error ni repetidas).
