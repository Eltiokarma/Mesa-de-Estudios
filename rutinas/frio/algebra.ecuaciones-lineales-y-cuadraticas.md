# Lector en frío: «Ecuaciones de primer y segundo grado» (algebra.ecuaciones-lineales-y-cuadraticas)

Ronda 1, 1 dic 2026. Un lector nuevo miró solo las capturas (momentos de las seis ideas a 390 px y las tarjetas 3, 8 y 14
de cada idea). Su informe completo quedó en el scratchpad de la sesión
(`e10/algebra-cierre/informe-lector.md`). Resumen: todas las cuentas que rehízo están bien; lo que falla es claridad,
dibujo y texto. Las respuestas a «¿qué aprendiste?» coinciden con el `aprendizaje` de las seis ideas.

## Lo que señaló

- balanza: «Trabada: todavía no se suelta» no se entiende a la primera; «x ×5» (una caja con «×5») en vez de cinco
  cajas; la pista «mira si las x se van» en un ejercicio donde no se van.
- planteo: «A = 4 es 2 veces M = 2» enredado; la tabla de Predice (A = 8, C = 2, con las dos ecuaciones) deja probarlas y
  regala la respuesta; la letra cambia de M (mesas) a C (computadoras); la regla mezcla el dibujo de edades con el ejemplo
  de las computadoras.
- dividir-entre-x: la etiqueta «1 y −2» sobre el punto; la «x» suelta de la recta; el salto de x(x + 2) = 24 a x² = kx;
  Nox habla de «ese paso» antes de que exista; en la regla, el punto de «dividiendo: solo 3» tapa «x = 3» y la «o» queda
  sola al final del renglón.
- completar-cuadrado: la regla salta a la fórmula general sin mostrar cómo; a, b y c del mismo color; el «Vale si»
  habla de √d y no de la fórmula.
- discriminante: «Δ = 100 − 4 · 9» sin x² − 10x + A = 0 ni a, b y c; «el 0 de la ecuación del marco» cuando esa ecuación
  no tiene 0; los rótulos 5 y 7 tapan la curva y las punteadas no dicen qué área son; Nox habla de una k que no existe.
- suma-producto: el largo (2) más corto que el ancho (5) al abrir el juego; las cabeceras de Mira pegadas; «Vale si Vale
  sin calcular…».
- Tarjetas: 06 (2.14) el dibujo no muestra jardín ni vereda y salta 14x + 28 − 12x; 08 (3.8) junta dos pasos y la
  factorización se parte; 09 (3.14) «al lado se le agregan 3 m» es ambiguo; 12 (4.14) el 25/4 en verde y no en violeta;
  13 (5.3) el «< 0» se parte; 15 (5.14) «La A toma la mitad de 8» parece usar la respuesta; 18 (6.14) «son 7 y 3» sin
  decir cómo.

## Correcciones de la ronda 1

Pruebas nuevas al final de `ecuaciones-lineales-y-cuadraticas.test.js` («Lector en frío, ronda 1», 6 pruebas).
Capturas después de corregir: `e10/algebra-cierre/despues/` del scratchpad.

| Señalado | Qué se hizo |
|---|---|
| balanza, «Trabada» | El rótulo dice «Está trabada: todavía no la soltamos», en Predice y en la balanza de «Ahora tú». Los apoyos punteados son de la pieza compartida `balanza` y no se tocaron (queda para la sesión si hace falta más). |
| balanza, «x ×5» | La pieza dibuja una por una hasta 4 cajas. El generador de `balanza` pide de 3 a 4 cajas (antes de 3 a 7) y el ejemplo 1.15 pasa a 4 cajas y 2 kg contra 1 caja y 17 kg (mismas respuestas: x = 5, 20 kg). Prueba en 200 semillas y en los ejemplos. |
| balanza, Nox | «Quita lo mismo de los dos platillos hasta dejar las cajas solas». |
| planteo, letras | El juego cuenta computadoras (una por mesa) con C, como Predice; leyenda, control, consigna, misión y lectura («A = 4 alumnos: 2 por cada una de las C = 2 computadoras»). La ecuación A = pC no se escribe en el juego: con p = 4 sería la respuesta de Predice. |
| planteo, Predice | Sin la tabla: el dibujo es una computadora con sus 4 alumnos; al revelar, 3 computadoras y 12 alumnos. Pregunta, correcta e ids sin cambio. |
| planteo, regla | La ecuación de la regla es la de su dibujo (edades): «en 12 años, madre = 2 · hijo ⇒ 3x + 12 = 2(x + 12)», con sus llaves; el «Vale si» habla del «doble» y del «4 por cada». |
| dividir-entre-x, juego | Rótulo del punto «x² = 1; kx = −2». La tarjeta «Qué mirar» presenta x² = kx (en su línea) como una ecuación más simple antes del tablero. La «x» de la recta es de la pieza `recta` (compartida): no se tocó. |
| dividir-entre-x, Nox en Mira | «Vamos a resolver x² = 3x sin dividir entre x». |
| dividir-entre-x, regla | El punto «dividiendo: solo 3» pasa a la fila 2 (no tapa «x = 3»); la ecuación va en tres renglones (ax² + bx + c = 0 · x(x − 3) = 0 · x = 0 o x = 3), sin la «o» sola. |
| completar-cuadrado | Mira deduce la fórmula en cuatro pasos con letras (dividir entre a, sumar (b/2a)², sacar la raíz con ±, despejar); los tres pasos numéricos se juntaron para no pasar de 7. La regla escribe ax² + bx + c = 0 y la fórmula en dos líneas y dice que a, b y c son los coeficientes; el «Vale si» habla de a ≠ 0 y de dónde sale el ±. a, b y c siguen en naranja: es el color fijo de los coeficientes (§5b); la letra dice cuál es. |
| discriminante, juego | Arriba de la figura: «x² − 10x + A = 0: a = 1, b = −10, c = A» con el área elegida; la lectura, «Δ = (−10)² − 4 · 1 · A = …». |
| discriminante, Mira | Paso nuevo: x(10 − x) = 21 ⇒ x² − 10x + 21 = 0; el siguiente dice «Si ese 0 se cambia por y…». |
| discriminante, rótulos | El eje x numera cada unidad; los puntos 3, 7 y 5 van sin rótulo; cada parábola dice su A (21, 25, 27). |
| discriminante, Nox | «Lee a, b y c con su signo, y mira el signo de Δ». |
| suma-producto | El juego abre con largo 5 y ancho 2; cabeceras de Mira cortas («cuenta», «raíces», «ecuación»); el «Vale si» empieza por «a ≠ 0…» y dice que la ecuación armada con s y p tiene a = 1. |
| Tarjeta 06 | Dos rectángulos lado a lado: el jardín (12 por x) y el jardín con la vereda (14 por x + 2); el resuelto muestra 14x + 28 − 12x = 50. |
| Tarjeta 08 | Dos pasos: restar 15, y factorizar. |
| Tarjeta 09 | «Un jardín es cuadrado. Si cada uno de sus lados se alarga 3 m, sigue cuadrado…»; «Un lado no puede ser negativo» (y «un ancho no puede ser negativo» en toda la unidad). |
| Tarjeta 12 | Sin cambio, a propósito: 25/4 es la esquina que se agrega, y la esquina va en turquesa en toda la idea (color fijo por magnitud, §5b). Lo que se ve verde es ese turquesa. Decidido por la sesión, Gerson revisa después. |
| Tarjeta 13 | «Δ = −16 < 0» (y las otras respuestas de Δ) con espacios que no parten. |
| Tarjeta 15 | «La **A** toma la mitad del 8 de −8x». |
| Tarjeta 18 | Paso nuevo con (10 + 4)/2 = 7 y (10 − 4)/2 = 3, y después k = 7 · 3. |

Al revisar las capturas de después apareció lo mismo que el «Vale si Vale» en otras tres reglas: la app antepone «Vale si»
y quita un «Si» inicial, así que «Si a = 0, la ecuación es de primer grado» se leía «Vale si a = 0, …» (lo contrario).
Las condiciones de las ideas 1, 2 y 5 empiezan ahora por lo que tiene que cumplirse («a ≠ 0: con a = 0…»), con prueba.
El rótulo «A = 25» de la regla de la idea 5 pasó abajo a la izquierda (encima del eje tapaba los puntos).

Quedan sin tocar, por ser de piezas compartidas: los apoyos de la balanza trabada y la «x» de la recta.
