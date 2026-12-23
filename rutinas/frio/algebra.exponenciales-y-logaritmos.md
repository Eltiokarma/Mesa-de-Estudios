# Lector en frío: algebra.exponenciales-y-logaritmos

Fecha: 23 dic 2026. Celular, tema claro. Seis ideas (momentos 1 Lee a 7 Ahora tú) y 18 tarjetas de ejemplos. De Lee, Mira y «Así se resuelve» solo vi la primera tarjeta o el primer paso (no lo cuento como falla). Rehíce las cuentas visibles: los resultados están bien; lo que falla es una frase, varios rótulos y algunos dibujos.

## Parte 1: momentos

### Idea 1: Cada paso multiplica por b
- **Lee.** Árbol de personas (1, 3, 9) con «× 3» al costado. Se entiende sin leer. Piden solo leer.
- **Juega.** Curva de y = bˣ, dos círculos, botones de b (2, 3, 1/2) y barra de x. b = factor (morado), x = exponente (naranja), y = altura (verde). Misión: salida 1/9 (sale con b = 3, x = −2). El círculo morado en (1; 2) no tiene rótulo: no sé que mueve b. Aprendí que cada paso de x multiplica la salida por b.
- **Predice.** Tabla x, x², 2ˣ. En x = 10: 100 contra 1024, o sea B. Claro.
- **Mira.** Tabla casi vacía, paso 1 de 4. Nox dice «mira la última columna» y todavía está en blanco. La tabla salta de 6 a 10; si en esa fila el «cambio» es ×16, choca con «siempre es el mismo factor» (no vi ese paso). Aprendí que en x = 3 todavía gana x².
- **La regla.** Curva y b^(x+1) = b · bˣ. **Una frase está mal para 0 < b < 1:** «con exponentes muy negativos se acerca a 0». Con base 1/2 es al revés: se acerca a 0 con exponentes muy grandes, y lo dice justo después de hablar de esas bases. Si la memorizo, fallo.
- **En el mundo.** PCR, sin dibujo. 2⁶ = 64 (B). Claro.
- **Así se resuelve / Ahora tú.** f(−3) con 2ˣ y con 6ˣ (A, 1/216). El recuadro de exponente negativo alcanza.
- Ejercicio mío: 5 bacterias que se triplican cada hora; a las 4 horas hay 5 · 3⁴ = 405.

### Idea 2: El logaritmo es un exponente
- **Lee.** Rectángulo con 8 piezas, cada una con un circulito. **No reconozco ni torta ni bandeja**: parece un tablero de puertas o cajones.
- **Juega.** Tabla M, N y M · N con su log₂; barras m y n. M = 2ᵐ, N = 2ⁿ, log₂ = el exponente del 2. Misión: producto 64 con distintos (16 · 4). Aprendí que al multiplicar se suman los exponentes.
- **Predice.** log₂(8 + 8) = log₂ 16 = 4 (D). Claro y buena trampa.
- **Mira.** Paso 1: 2³ = 8, log₂ 8 = 3. Claro.
- **La regla.** Producto suma, cociente resta, potencia baja. 5, 1 y 12 están bien.
- **En el mundo.** Magnitud de sismos; 7 contra 4 es 1000 veces (A). Claro. La fuente dice «magnitud y energía» y el texto no habla de energía.
- **Así se resuelve / Ahora tú.** log₄ 16 y log₅ 25 (C, 2). Fácil.
- Ejercicio mío: log₃ 81 + log₃ 9 = 4 + 2 = 6.

### Idea 3: El número e aparece solo
- **Lee.** Barra «un año» partida en dos tramos de 6 meses, cada uno «× 1,05». Se entiende, pero la tarjeta 1 dice que al año hay S/ 110 (× 1,1) y el dibujo muestra dos veces × 1,05: el dibujo parece de una tarjeta posterior.
- **Juega.** Tabla n / al final, botones de n. n = en cuántas partes va el año. Misión: pasar de S/ 2,70 (n = 365). Aprendí que partir más el año da un poco más.
- **Predice.** Se acerca a 2,718 (C). 2,6130 y 2,7146 están bien.
- **Mira.** Paso 1; columna «gana» vacía aunque Nox manda mirarla.
- **La regla.** e ≈ 2,718, ln, ln(e³) = 3, e^(ln 5) = 5. En «Vale si» aparecen r y t sin decir que r va como decimal (10 % = 0,1).
- **En el mundo.** Cifra de Google, sin dibujo. Es e · 10⁹ (B), pero **el texto ya dice «con la coma corrida nueve lugares»**: la pregunta sale regalada.
- **Así se resuelve / Ahora tú.** ln(e⁸ · e⁵) = 13 (C). Nox pregunta «¿deshacer una e, o repartir un interés?» y no entiendo a qué viene lo del interés.
- Ejercicio mío: ln(e⁹ ÷ e²) = 9 − 2 = 7.

### Idea 4: La función logarítmica
- **Lee.** Dos «máquinas»: 3 entra a 2ˣ y sale 8; 8 entra a log₂ y sale 3. Se entiende muy bien. Aquí el 3 (exponente) es naranja y el 8 (potencia) verde.
- **Juega.** Curva cortada bˣ, curva llena log_b x, recta y = x. x = número que recibe el log (naranja), y = exponente (verde), b morado. **Los colores quedan al revés que en Lee** (ahora el exponente es verde y la potencia naranja).
  - Pide mover «el punto lleno», pero los dos puntos son huecos (supongo que es el de la curva llena).
  - La cuenta «2¹ = 2 · log₂ 2 = 1» se lee como una multiplicación y parece falsa. El «·» separa dos ideas y no se nota.
  - Las cuadrículas de x y de y no miden igual, así que las curvas no se ven como espejo en y = x.
  - Aprendí que el log es el camino de vuelta.
- **Predice.** Dominio de log₂(x − 3): ⟨3; +∞⟩ (D). Claro.
- **Mira.** Puntos (4; 0), (5; 1), (7; 2). Correctos, pero en la pantalla no está escrita la función: «lo de adentro» me obliga a recordar que era x − 3.
- **La regla.** Curva con (1; 0) y (4; 2). No dice que es base 2; habla del reflejo en y = x y de «todas estas curvas», pero dibuja una sola y sin la recta.
- **En el mundo.** Cuarto de −20 decibeles. 10 · log₁₀(1/100) = −20 bien; sonido igual a la referencia da 0 (A). Me gustó.
- **Así se resuelve / Ahora tú.** Corte con el eje x: x + 6 = 1 da −5; x − 6 = 1 da (7; 0) (D). Claro.
- Ejercicio mío: ¿dónde corta log₅(2x − 8) al eje x? 2x − 8 = 1, x = 4,5; dominio x > 4.

### Idea 5: Hallar el exponente que falta
- **Lee.** Tabla horas / mg (240, 120, 60, 30). Clarísima.
- **Juega.** Curva 2ˣ y recta a la altura c; x = dónde se cortan. Misión: corte entre 3 y 4 sin ser entero (c entre 9 y 15, por ejemplo 10). La línea «2ˣ = 4 · x = log₂ 4 = 2» **se lee como «4 por x»**: me confundió de verdad. Aprendí que no todo exponente sale entero.
- **Predice.** Solo x = 3 (B): −3 deja argumentos negativos. Claro.
- **Mira.** Paso 1, tabla vacía. Se sigue: x² − 1 = 2³.
- **La regla.** x ≈ 3,32 para 2ˣ = 10. Bien.
- **En el mundo.** Cafeína: 4 p. m. más 10 horas son las 2 a. m.; 1/8 a las 15 horas (B). Bien.
- **Así se resuelve / Ahora tú.** 4^(x+2) = 64; 5^(x+1) = 25, x = 1 (C).
- Ejercicio mío: 3^(2x−1) = 27, 2x − 1 = 3, x = 2.

### Idea 6: Qué exponentes pasan del límite
- **Lee.** Barras 1, 2, 4, 8, 16 por etapa y línea cortada en 8. Se entiende; la línea no tiene rótulo pero el texto basta.
- **Juega.** Curva, recta, tramo naranja con las x que cumplen. Misión: «pon la recta a la altura 1/3», pero la barra se llama **«borde»** y muestra x, no la altura. Tengo que adivinar que es b = 3 y borde = −1. Aprendí que la solución es un tramo.
- **Predice.** (1/2)ˣ > 4 da x < −2 (B). Buena.
- **Mira.** Tabla de (1/2)ˣ. Clara.
- **La regla.** Dos curvas rotuladas; con base menor que 1 se voltea el signo. Claro. La última frase del «Vale si» (si el otro lado es 0 o negativo...) la releí dos veces.
- **En el mundo.** «5 log» en jugos; 1 de 10 000 son 4 log, no cumple (B). Claro.
- **Así se resuelve / Ahora tú.** 5^(x+1) > 125 da ⟨2; +∞⟩ (B).
- Ejercicio mío: (1/3)ˣ ≥ 9 da x ≤ −2.

## Parte 2: tarjetas

Todas las respuestas y las explicaciones de las alternativas que rehíce están bien.

| NN | Piden / ¿alcanza? / ¿sigo? | Dibujo, «Datos» y rarezas |
|----|---------------------------|---------------------------|
| 01 | Si (2/5)ˣ crece. Sí. Sí. | «Datos» regala la respuesta. |
| 02 | Pueblo a 12 años: 8000. Sí. Sí. | Bien. |
| 03 | Sal que queda: C. Sí. Sí. | «A» son gramos y también la alternativa A: «La A usa...» confunde. |
| 04 | Rondas para 16 trozos: 4. Sí. Sí. | No parece torta. La lupa queda pegada al «Resuelto». |
| 05 | log₂ 72 − log₂ 9 = 3. Sí. Sí. | Bien. |
| 06 | Tres logaritmos: 2 (C). Sí. Sí. | Bien; «El 2 sube como exponente» se entiende. |
| 07 | e^(ln 12) = 12. Sí. Sí. | Bien. |
| 08 | S/ 2000 semestral: 2420. Sí. Sí. | Bien; no dice que r va como decimal. |
| 09 | Diferencia: S/ 4 (E). Sí. Sí. | Bien, aunque casi repite la 08. |
| 10 | log₃ 9: 2. Sí. Sí. | El 2 está a la vista en el dibujo: respuesta regalada. Además el 2 es naranja en el dibujo y verde en la respuesta. |
| 11 | 3 + log₂ x = 0: 1/8. Sí. Sí. | Bien. |
| 12 | Base: 2 (A). Sí. Sí. | La mejor de razonar. |
| 13 | ¿2ˣ = −4? No. Sí. Sí. | «Datos» es la respuesta. |
| 14 | x = 11. Sí. Sí. | Bien. |
| 15 | log_x 36 = 2: 6 (B). Sí. Sí. | x es naranja en el enunciado y morada en la respuesta. |
| 16 | 5ˣ > −2: todos. Sí. Sí. | «Datos» casi es la respuesta. |
| 17 | log₂ x < 4: ⟨0; 16⟩. Sí. Sí. | Bien. |
| 18 | (m − 2)ˣ decrece: ⟨2; 3⟩ (D). Sí. Sí. | Buena. |

- **Se entienden mejor:** 05, 02, 17.
- **Peor:** 10, 13 y 01 (casi no hay que pensar).
- **¿Suben los niveles?** Sí en las ideas 1, 2, 4 y 6. En la 3 (la 14 repite la cuenta de la 8) y en la 5 (la 14 no es más difícil que la 8) suben poco.
- **«Datos»:** casi siempre ayuda (05, 06, 11, 17). Regala la respuesta en 01, 13 y 16; en 10 la regala junto con el dibujo.

## Lo que me trabó

1. Idea 1, La regla: «con exponentes muy negativos se acerca a 0» es falso para 0 < b < 1.
2. Idea 4, Juega: la línea «2¹ = 2 · log₂ 2 = 1» parece una multiplicación falsa.
3. Idea 5, Juega: «2ˣ = 4 · x = log₂ 4 = 2» se lee «4 por x».
4. Idea 4, Lee contra Juega y La regla (y tarjeta 10): los colores de exponente y potencia se cruzan.
5. Idea 4, Juega: pide «el punto lleno» y los dos puntos son huecos.
6. Idea 4, Juega: escalas distintas en x y en y; no se ve el espejo en y = x.
7. Idea 4, Mira: la función log₂(x − 3) no está escrita en la pantalla.
8. Idea 4, La regla: curva sin base rotulada; habla de reflejo y «todas estas curvas» con una sola y sin la recta.
9. Idea 6, Juega: la misión pide una altura y la barra mueve el «borde» (x).
10. Idea 2, Lee (y tarjeta 04): el dibujo no se reconoce como torta ni bandeja.
11. Idea 3, En el mundo: «la coma corrida nueve lugares» responde la pregunta.
12. Idea 3, Lee: dibujo de dos × 1,05 junto a la tarjeta que habla de × 1,1.
13. Idea 3, La regla y tarjetas 08 y 09: r sin decir que va como decimal.
14. Idea 3, Ahora tú: la pista de Nox sobre «repartir un interés» despista.
15. Idea 1, Juega: el círculo morado no dice que mueve b.
16. Ideas 1 y 3, Mira: Nox manda mirar una columna que en el paso 1 está vacía.
17. Idea 1, Mira: el salto de x = 6 a x = 10 puede contradecir «siempre el mismo factor» (no vi el paso).
18. Tarjeta 03: «A» es a la vez los gramos y una alternativa.
19. Tarjetas 01, 10, 13, 16: la respuesta sale regalada por «Datos» o por el dibujo.
20. Tarjeta 15: x cambia de naranja a morado en la respuesta.

## Correcciones de la ronda 1 (23 dic, el auditor, en la misma pasada que su auditoría)

Detalle y pruebas en `rutinas/auditoria/algebra.exponenciales-y-logaritmos.md`.

| # | Qué se hizo |
|---|---|
| 1 | Corregido (grave): la regla dice «se acerca a 0 hacia el lado donde la curva baja», que vale con b mayor que 1 y con b entre 0 y 1 |
| 2, 3 | Corregido: las lecturas ya no unen dos igualdades con « · » («2¹ = 2, así que log₂ 2 = 1»; «2ˣ = 4 cuando x = log₂ 4 = 2»; también la de la idea 1) |
| 4 | Se conserva la decisión del constructor (el color sigue a la letra) y ahora se avisa en la tarjeta 2 de Lee. Queda para Gerson |
| 5 | Corregido: «el punto de la curva llena» |
| 6 | Corregido: la ventana tiene la misma escala en los dos ejes y y = x queda a 45° |
| 7 | Corregido: el paso 1 de Mira escribe la función |
| 8 | Corregido: la regla dibuja y = x, 2ˣ y log₂ x, con rótulos |
| 9 | Corregido: la consigna y la misión nombran el «borde» y dicen que la recta sube o baja con él |
| 10 | Corregido: torta redonda, vista desde arriba, con sus cortes (sigue como dibujo de prueba) |
| 11 | Corregido: el párrafo ya no cuenta los lugares de la coma |
| 12 | Corregido: la tarjeta 1 lleva su propio dibujo (un año de una parte, × 1,1) |
| 13 | Corregido: «r va como decimal» en el «Vale si» y en el dato de los ejemplos |
| 14 | Corregido: «Mira primero qué piden: un exponente de e o un total de dinero» |
| 15 | Corregido: el punto violeta lleva el rótulo (1; b) |
| 16 | Corregido: las voces de Mira de las ideas 1 y 3 ya no mandan a una columna vacía |
| 17 | Sin cambio: el último paso dice «× 2, 4 veces»; no contradice el factor fijo |
| 18 | Corregido: son 50 gramos, no «A gramos» |
| 19 | Sin cambio: son de nivel 1 y piden reconocer la regla; el nivel sube en las siguientes. Anotado como menor |
| 20 | Corregido: la x de la respuesta va en naranja, como en el enunciado |

Además, la idea 6 cambió su «En el mundo» (de la norma de jugos de EE. UU. al pH del agua potable del Perú): esa pantalla no la vio el lector en su versión nueva.
