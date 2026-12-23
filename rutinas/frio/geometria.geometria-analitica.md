# Lectura en frío: geometria.geometria-analitica

23 dic 2026. Un lector que no conocía la unidad vio las capturas en celular y tema claro: los momentos de las seis ideas en página entera y 18 tarjetas de ejemplos (n.º 3, 8 y 14 de cada idea; «tarjeta 01» a «tarjeta 18» en el orden de las ideas). Las cuentas le salieron bien. Sus notas llegaron por mensaje a la sesión del auditor y se copian aquí.

## Lo que lo trabó

1. Idea 1, «Ahora tú»: Neri pregunta «¿Qué fracción te piden?» en un problema de distancia.
2. Idea 3, «Así se resuelve» y «Ahora tú»: el dato «|−7| = 7 y |7| = 7» no tiene que ver con las cuentas (salen −26 y −10).
3. Idea 5, «Juega»: piden comparar PF con PD y no hay D en el dibujo; la directriz no tiene rótulo (tampoco en «Mira» ni en «La regla»).
4. Idea 5, «La regla» contra los Datos: en una p puede ser negativa y en la otra el menos va aparte.
5. Idea 6, «Lee»: los circulitos con palito no se reconocen y uno queda pisado por la cuerda; no se ven estacas ni el palo.
6. Ideas 1, 3 y 4, «Lee»: sin el texto no se reconocen el muelle, la isla, la tubería ni la estaca.
7. Rótulos tachados por un eje o por la cuadrícula: (1; 1) en «Mira» de la idea 2, (1; 3) en «La regla» de la idea 2, C(1; −4) en «La regla» de la idea 4.
8. Idea 1, «La regla»: «AP : PB = 3 : 1» se parte y el «1» queda solo.
9. Tarjeta 06 (la vela): «A las 2 h» y «¿A qué hora de haberla encendido se acaba?» confunden.
10. Tarjeta 07: el título «Un punto de la recta» regala la respuesta. Tarjeta 13: el Dato la regala.
11. Tarjeta 12: el Dato completa cuadrados con 10x, que no es el número del problema.
12. Tarjeta 18: el enunciado parte la suma de fracciones en dos líneas.
13. Tarjetas 04, 05 y 08: en el texto la x va en color y la y no.
14. Tarjeta 05: «cada vez que x avanza 1, y cambia eso» se lee raro.

## Correcciones de la ronda 1 (23 dic, el auditor)

| N.º | Qué se hizo |
|---|---|
| 1 | La voz dice ahora «Busca los avances de A a B. ¿Piden una distancia, un punto o una razón?» |
| 2 | El dato dice «|−7| = 7 y |7| = 7: el valor absoluto quita el signo»: es un ejemplo de la operación, no un número del problema |
| 3 | El pie de la perpendicular lleva la letra D en «Juega» y en «Mira», y la recta punteada lleva el rótulo «directriz» en «Juega», «Mira» y «La regla» |
| 4 | La regla dice «el número que va con la letra sin cuadrado es 4p; con signo menos, abre hacia el lado contrario»: p es siempre una distancia, como en los Datos |
| 5 | La planta que quedaba bajo la cuerda se movió. El dibujo sigue marcado como de prueba: las estacas y el palo los decide Gerson |
| 6 | Sin cambio: los seis dibujos de «Lee» son de prueba (`data-prueba`) y van en la lista para Gerson |
| 7 | Los tres rótulos pasaron al lado libre (abajo a la derecha del punto) |
| 8 | «A(2; 1), B(10; 5)» y «AP : PB = 3 : 1» van en renglones separados |
| 9 | «A las 2 horas de encenderla mide 14 cm y a las 5 horas, 8 cm. ¿Cuántas horas después de encenderla se acaba?» |
| 10 | La tarjeta 07 se llama «Reemplazar el punto». En la 13, el Dato ya no trae y² = −4px: dice «Un signo menos delante del número abre la curva hacia el lado contrario» |
| 11 | El dato empieza con «Por ejemplo,»: muestra cómo es un cuadrado completo, con otros números a propósito (el paso no se regala) |
| 12 | Sin cambio en la unidad: el corte del renglón lo decide la app (`app/`), anotado en el informe del auditor |
| 13 | La y también va en turquesa en la prosa cuando es la variable («la y», «con y», «eje y», «y vale», «y sube», «y sola»); la «y» que une no se colorea, con prueba |
| 14 | «La pendiente es el número que va con x: lo que cambia la y cuando x avanza 1» (la frase rara la había agregado el auditor) |

Pruebas: `contenido/teoria/geometria/geometria-analitica.test.js` en verde después de los cambios, y las cuentas rehechas otra vez (2 400 preguntas, 0 fallas).
