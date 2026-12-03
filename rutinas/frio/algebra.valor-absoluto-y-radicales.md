# Lector en frío: «Valor absoluto y ecuaciones con radicales» (algebra.valor-absoluto-y-radicales)

Ronda 1, 3 dic 2026. Un lector nuevo miró solo las capturas: los ocho momentos de las cinco ideas a 390 px y 15 tarjetas de
ejemplos, tres por idea. Su informe completo quedó en el scratchpad de la sesión (`e12/algebra-cierre/informe-lector.md`).
Resumen: rehízo todas las cuentas y están bien, las tarjetas suben de nivel y sus ejercicios propios salen bien en las cinco
ideas. Fallaron un hecho que no ilustraba la regla (los monos), rótulos encimados y frases que no se entendían.

## Lo que señaló

- **Idea 4, «En el mundo».** En (x/4 − 2)² + 3 = x el 4 sí cumple la ecuación; se descarta solo por la historia, y no hay
  raíz. Con la regla («comprueba en la de partida») marcaba «4 o 28».
- **Idea 4.** Regla: «−2 ✗», «y = x» y «y = −√(x + 6)» encimados sobre la recta, y la frase «la ecuación elevada la cumple
  también quien cumple la de la raíz negativa». Juega: «el punto naranja es la raíz» (¿solución o raíz cuadrada?). Lee:
  los dos rectángulos grises junto a la loseta. Mira: Nox «Las formas cambian; la igualdad tiene que seguir siendo cierta».
- **Ideas 4 y 5.** La «x» del eje cae debajo de la gráfica, lejos de la flecha.
- **Ideas 2 y 4, «Ahora tú».** Repiten la trampa del lado negativo (∅) en vez del caso que acaba de mostrar el resuelto.
- **Idea 1.** La figura de la regla decía «|x − a| = a − x» sin «si x < a». «Así se resuelve»: la distancia entre 8 y 9,
  demasiado fácil, con un Dato que no usa y los números repetidos en el dibujo. «En el mundo»: que el 5 a. C. es el −4 quedaba
  escondido.
- **Idea 2.** La regla nombra «dos barras iguales» sin ejemplo; Vitruvio sin dibujo.
- **Idea 3, Juega.** La misión pide ≤ y el control arrancaba en <; «pintado en tinta» no se entiende.
- **Idea 5.** El objeto redondo sobre un palo (el árbol) no se reconoce; la curva no arrancaba en (1, 0); los números «1» y
  «2» pegados a la curva.
- **Tarjetas.** 11 (ejemplo 4.8): faltaba x² + x − 2 = 0. 15 (ejemplo 5.14): «la C toma lo de adentro» y la E con «menor
  que 4» donde es «4 o menos». 06 (ejemplo 2.14): la explicación de la A, enredada.
- **Tarjetas sin dibujo** (las 15): no es falla. La unidad trae figura en 5 de 75 ejemplos (los de objeto: termómetro,
  paradero, bolsa, loseta, terreno); Inecuaciones, con `calidad: 2`, trae 6 de 75, y las demás de álgebra con `calidad: 2`
  van de 7 a 20 de 90 (`rutinas/frio/algebra.inecuaciones.md`).

## Correcciones de la ronda 1

Cada cosa con su prueba al final de `contenido/teoria/algebra/valor-absoluto-y-radicales.test.js` («Auditoría y lector en
frío») o en `nucleo/kit/piezas/alg-absoluto.test.js`; las de la teoría fallan con la versión anterior.

| Qué señaló | Qué se hizo |
|---|---|
| Los monos | El hecho dice que el 5 cumple la ecuación y que lo descarta la historia; escrito con raíz, x/5 − 3 = √(x − 1), el 5 es una solución extraña. La pregunta va con x/4 − 2 = √(x − 3): el 4 da −1 ≠ √1 = 1. Revisado qué dice Bhaskara (detalle en la auditoría, A1). |
| Regla de la idea 4 | Rótulos movidos: «y = x» arriba a la derecha; «−√(x + 6)» corto, a la izquierda, bajo la rama; «−2 ✗» sobre la rama punteada, a la izquierda del punto (el punto queda sin rótulo encima de la recta). Igual en Mira y en la revelación. Frase nueva: «el cuadrado borra el signo, y la ecuación elevada se cumple también si el otro lado es el opuesto de la raíz». |
| «El punto naranja es la raíz» | «el punto naranja marca cuánto vale √(x + 7), y el turquesa, cuánto vale x + 1». No puse «la solución», como sugería la nota: el punto naranja no es la solución, es el valor del lado izquierdo para el x que se prueba. |
| Rectángulos grises | Tres losetas iguales (las de los lados eran de otro tamaño y no se leían como losetas), y Lee dice «un piso de losetas cuadradas iguales». |
| Nox en Mira 4 | «Al elevar pueden aparecer candidatos de más. Veamos cuál sirve.» Mira, paso 3: «con −2, el lado derecho es el opuesto de la raíz. El −2 es una solución extraña: cumple la elevada, pero no la de partida». |
| La «x» del eje | **No corregido: fuera de alcance.** La pone la pieza compartida `ejes` debajo de los números, en todas las unidades. Probé un rótulo propio junto a la flecha, pero la pieza no dibuja un rótulo sin trazo, y un trazo encima del eje se notaba. Pide una opción nueva en `nucleo/kit/piezas/ejes.js`: queda para la sesión. |
| «Ahora tú» de las ideas 2 y 4 | Una variante por semilla, la misma para «Ahora tú» y «Así se resuelve»: si el resuelto abre dos casos, «Ahora tú» también; la trampa del lado negativo sale en las dos a la vez (1 de cada 5 rondas). |
| Idea 1, regla | La figura dice «\|x − a\| = a − x si x < a». |
| Idea 1, «Así se resuelve» | El número que se resta es negativo (el Dato se usa) y la distancia va de 3 a 10 (la primera ronda pide ahora la distancia entre −5 y −1); los puntos sin rótulo, porque el eje ya los numera. |
| Idea 1, «En el mundo» | Una línea a la vista: «1 a. C. → 0 · 2 a. C. → −1 · 3 a. C. → −2». |
| Idea 2, dos barras | Mira suma un paso: \|x − 4\| = \|x\|, el primer caso falso y el segundo da 2, el punto a la misma distancia del 0 y del 4. |
| Vitruvio | Dibujo nuevo (`alg-absoluto`, objeto `sombras`, de prueba): la varilla vista desde arriba, la circunferencia, las sombras de las 10 a. m. y las 2 p. m. y el norte en medio. |
| Idea 3, Juega | El control arranca en «≤ 3» (la misión no queda cumplida: x empieza en 6). Consigna: «el que no, queda sin color». |
| Idea 5 | Sin el árbol (queda la casita y el terreno). La curva arranca justo en (1, 0) en todas las figuras de raíz. El juego y la regla sin los números junto a la curva; el eje x muestra todos sus números. |
| Tarjeta 11 | Paso nuevo: x² + x − 2 = 0, y el producto en su propio renglón. |
| Tarjeta 15 | C: «resuelve \|x\| ≤ 5: se queda con los x cercanos al 0, al revés de lo pedido»; E: «la raíz a lo más 4». |
| Tarjeta 06 | A: «el 3 está a 8 del 11, y el 11 a 8 del 3: ninguno está a la misma distancia de los dos». |

Capturas nuevas en `e12/algebra-cierre/despues/` (scratchpad de la sesión).
