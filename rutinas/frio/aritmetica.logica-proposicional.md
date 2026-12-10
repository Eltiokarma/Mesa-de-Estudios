# Lector en frío — Aritmética · Lógica proposicional

Ronda del 10 dic 2026. Leí como alumno de 5.º de Juliaca, solo mirando las capturas de `aud-aritmetica/final` (48 pantallas de momentos, 18 tarjetas de `lector/` y una muestra de las tarjetas `ej-*`).

Ninguna pantalla dice «No se pudo cargar el catálogo». No vi «[object Object]», «undefined» ni «NaN» en ningún texto. De Lee, Mira y «Así se resuelve» solo veo la primera tarjeta o el primer paso: lo digo aquí una vez y no lo cuento como falla.

Comprobé por mi cuenta todas las tablas de verdad que salen (∧, ∨, Δ, →, recíproca, ↔, p∨~p, q∧~q, ~(p∧q) contra ~p∨~q, contrarrecíproca, y las de las tarjetas 11 y 12). Todas están bien.

## Parte 1: momentos

### 1. Qué es una proposición
- **Lee:** una nota de papel («La caja tiene etiqueta.») sobre una caja con un rectángulo naranja. Reconozco la caja y la nota. La etiqueta la entiendo porque la nota la nombra. Me piden leer. Se entiende.
- **Juega:** la caja, la nota y unos botones para etiqueta, sello y nota. Hay una leyenda: etiqueta = rectángulo naranja, sello = círculo turquesa con visto. La misión es dejar una nota que afirme algo que no se cumpla. Aprendí que la nota puede afirmar y ser falsa, y que «¿Tiene sello la caja?» y «Ponle etiqueta» no afirman nada. Dudé con «Volver al inicio», que sale como un botón más dentro de la lista de notas, como si fuera una nota.
- **Predice:** una caja dentro de una funda rayada («la caja, dentro de su funda»). Sin la leyenda no sabría que lo gris rayado es una funda, pero el rótulo lo dice. Respondo C: es V o F aunque no se sepa cuál.
- **Mira (1/4):** la funda sola a la izquierda, con mucho espacio vacío. El texto dice que solo hay dos posibilidades. Aprendí que no saber no quita el valor de verdad.
- **Regla:** dos cajas, con y sin etiqueta: p = V, ~p = F y p = F, ~p = V. Se entiende p, ~p, V y F. El «Vale si» con «x + 2 = 5» está bien puesto.
- **En el mundo:** los números perfectos impares (Ochem y Rao). Las cuentas están bien: 1 + 2 + 3 = 6, y más de 10^1500 equivale a más de 1500 cifras. Respondo A.
- **Así se resuelve (paso 1):** I, II y III; II («Lima queda junto al Titicaca») es la proposición, y es falsa. Muy buen detalle.
- **Ahora tú:** E (Arequipa). B (x + 2 = 5) es buena trampa.
- **Ejercicio mío:** «¡Cierra la puerta!», «7 es par», «¿Llueve?». Solo «7 es par» es proposición, y es falsa.

### 2. Los conectivos «y» y «o»
- **Lee:** dos carteles de ventanilla. Se entiende.
- **Juega:** tres cajas, A (solo etiqueta), B (solo sello) y C (nada), y dos ventanillas. La misión pide la caja que no pasa por la del «o»: es C. Se entiende bien.
- **Predice:** una caja con las dos cosas. Respondo B, sí pasa. Las opciones salen de errores reales (el «o» exclusivo).
- **Mira (1/4):** la tabla vacía con columnas p, q, p∧q, p∨q y p Δ q. El símbolo **Δ aparece sin explicación** en este paso. El texto dice «cada caja es un caso», pero en el dibujo no hay cajas, solo la tabla.
- **Regla:** tabla correcta: ∧ = V F F F, ∨ = V V V F, Δ = F V V F.
- **En el mundo:** Shannon, serie y paralelo. Respondo A. No hay dibujo del circuito, y el ícono de la unidad sí lo tiene: un dibujo de los dos interruptores ayudaría mucho.
- **Así se resuelve:** con p = V y q = F, p∧q = F, ~p∨q = F∨F = F y pΔq = V.
- **Ahora tú:** con p = V y q = F, p∨q = V, ~p∧q = F y pΔ~q = VΔV = F. Respuesta C (V, F, F). Bien.
- **Ejercicio mío:** con p = F y q = V, p∧q = F, p∨q = V, pΔq = V y ~p∧q = V.

### 3. El condicional
- **Lee y Juega:** el cartel «Si tiene etiqueta, entonces tiene sello» y tres cajas con etiqueta. La misión (que solo B incumpla) se entiende. Aprendí que solo incumple la que tiene etiqueta y no tiene sello.
- **Predice:** una caja sin etiqueta y con sello. Respondo C: no incumple. Bien pensado: en el juego no salió este caso.
- **Mira (1/5):** las cajas A a D y la tabla p, q, p→q, q→p y p↔q. Aquí no se dice que p es «tiene etiqueta» y q es «tiene sello»; lo adivino por los colores.
- **Regla:** tabla correcta: p→q = V F V V, q→p = V V F V, p↔q = V F F V.
- **En el mundo:** las cartas de Wason. La respuesta es C (la E y el 7). No hay dibujo de las cuatro cartas; me habría servido.
- **Así se resuelve:** con p = F y q = F, p→q = V, p↔~q = F↔V = F y q→p = V, o sea V, F, V.
- **Ahora tú:** es **la misma estructura** que «Así se resuelve»: las mismas tres fórmulas y los mismos valores (p = F, q = F), solo con otra historia. La respuesta es C (V, F, V), igual que en el ejemplo. No me obliga a pensar nada nuevo.
- **Ejercicio mío:** con p = V y q = F, p→q = F, q→p = V y ~p→~q = F→V = V.

### 4. Tablas de verdad (tautología)
- **Lee y Juega:** las cuatro cajas posibles y cinco carteles. La misión (un cartel que no deje pasar a ninguna) se resuelve con «sello y no sello». Se entiende muy bien.
- **Predice:** una caja con etiqueta, sello y **cinta**. La cinta es una franja gris en la tapa; sin el texto no sabría qué es. Respondo D (8).
- **Mira (1/4):** las cuatro cajas, de nuevo con una rayita en la tapa (¿es cinta?), y 2 × 2 = 4. Entre las cajas y los controles queda un hueco blanco grande.
- **Regla:** tabla correcta: p∨~p = V V V V, p→q = V F V V, q∧~q = F F F F. La regla de 2^n está clara.
- **En el mundo:** el braille, 2^6 = 64. Bien.
- **Así se resuelve:** (p → r) ∧ [~q → (s ∨ r)] tiene 4 letras, así que 16 filas. **r y s salen sin color**, mientras p y q sí lo tienen.
- **Ahora tú:** (p→r) ∨ (q∧~p) tiene 3 letras, así que 8 (D). r sale otra vez sin color.
- **Ejercicio mío:** (p∧q) → (r∨~p) tiene 3 letras, así que 8 filas.

### 5. Equivalencias y De Morgan
- **Lee y Juega:** la nota «No es cierto que tenga etiqueta y sello» y tres notas para elegir. La misión se entiende. Aprendí que la nota de la encargada y «No tiene etiqueta o no tiene sello» van juntas.
- **Predice:** una caja con etiqueta y sin sello. Respondo A. Las opciones están muy bien pensadas: B y D son errores reales.
- **Mira (1/5):** la tabla con la fila V, F resaltada y ~(V∧F) = ~F = V. Tampoco se dice qué son p y q en esta pantalla.
- **Regla:** tabla correcta: ~(p∧q) = F V V V = ~p∨~q.
- **En el mundo:** la memoria NAND. Respondo C.
- **Así se resuelve:** la negación de «trae cuaderno y regla» es «no trae cuaderno o no trae regla».
- **Ahora tú:** E. En «Datos», la fórmula se parte feo: «· ~(p» al final de una línea y «∨ q) ≡ ~p ∧ ~q» en la siguiente. Pasa lo mismo en las tarjetas 13 y 15.
- **Ejercicio mío:** la negación de «Ana canta o baila» es «Ana no canta y no baila».

### 6. Todos y alguno
- **Lee, Juega, Predice y Mira:** seis cajas en el estante, un deslizador para cuántas tienen etiqueta y dos frases. Se entiende muy bien. En Predice la zona del dibujo tiene solo la nota y un hueco vacío. Respondo A (alguna no tiene).
- **Regla:** las cajas, «∀x ∈ A: P(x) es F: la caja 5 no cumple» y «∃x ∈ A: P(x) es V: la caja 1 cumple». **Nunca se dice qué es A (el estante) ni qué es P(x) («la caja x tiene etiqueta»).** Lo adivino, pero un alumno se puede trabar con la P(x). Las fórmulas se parten en dos líneas («∃x ∈ A: / ~P(x)»).
- **En el mundo:** Fermat y Euler. Comprobé que 2^32 + 1 = 4 294 967 297 = 641 × 6 700 417. Respondo C.
- **Así se resuelve:** en A = {1; 9; 11; 13; 14}, el contraejemplo es 14.
- **Ahora tú:** en A = {1; 5; 7; 8; 11}, 2x > 9 falla con x = 1 (2 < 9). Es B. El 4 es una buena trampa porque no está en A.
- **Ejercicio mío:** en A = {2; 4; 6; 9}, «∀x ∈ A: x es par» es falsa, con contraejemplo 9. Su negación es «∃x ∈ A: x es impar».

## Parte 2: tarjetas de ejemplos

Ninguna de las 18 tarjetas trae dibujo: solo enunciado, «Datos», «Resuelto» y respuesta. Por eso no puedo decir si el dibujo ayuda.

| # | Qué piden | ¿Todo a mano? | ¿Sigo el resuelto? | Raro |
|---|---|---|---|---|
| 01 (3) | ~p, con p = Titicaca entre Perú y Bolivia | Sí | Sí. F | — |
| 02 (8) | ~(~p), con p = «17 es primo» | Sí, define primo | Sí. V | — |
| 03 (14) | la negación de «cuesta más de 5 soles» | Sí | Sí. B | En el resuelto, p sale sin color en la segunda parte; el texto queda pegado al borde derecho |
| 04 (3) | V∨V | Sí | Sí. V | — |
| 05 (8) | «ni… ni…» en símbolos | Sí | Sí. ~p∧~q | En la fórmula, p y q pierden su color (todo morado) |
| 06 (14) | (p∧~q)∧r = V | Sí | Sí. E (V, F, V) | r sin color; «y / r.» queda partido |
| 07 (3) | ¿se cumplió lo del profesor? | Sí | Sí. No | — |
| 08 (8) | «ya que» en símbolos | Sí | Sí. q→p | La flecha sale chiquita y baja en la fórmula morada del resuelto |
| 09 (14) | «ya que» con tres partes | Sí | Sí. D | La flecha sale chiquita otra vez; r sin color |
| 10 (3) | filas de (p∨q)∧~p | Sí | Sí. 4 | — |
| 11 (8) | la clase de (p∨q)→p | Casi: el orden de filas (VV, VF, FV, FF) no está en «Datos» | Sí. V, V, F, V, contingencia (comprobado) | — |
| 12 (14) | cuáles son contingencias | Sí, mismo detalle de orden | Sí. C (comprobé I: F, V; II: V, V, F, V; III: tautología) | Las tres fórmulas van seguidas en un solo renglón y la III se parte («p / ∨ (q ∨ ~q)»): cuesta ver dónde empieza cada una |
| 13 (3) | ~(q∨r) sin paréntesis | Sí | Sí. ~q∧~r | El «~» queda solo al final de la línea; r sin color |
| 14 (8) | la contrarrecíproca equivale | Sí | Sí. V, F, V, V las dos (comprobado) | Dice «comprueba con la tabla», pero no hay tabla dibujada |
| 15 (14) | negar «si hay sol, hace calor» | Sí | Me pierdo un poco en «~(~p ∨ q) ≡ p ∧ ~q»: se salta el paso de De Morgan y ~~p = p, aunque está en «Datos». A | — |
| 16 (3) | contraejemplo en {3; 5; 7; 9} | Sí | Sí. 9 | — |
| 17 (8) | negar ∀x ∈ A: x² > 10 | Sí (A no se define, pero no hace falta) | Sí | — |
| 18 (14) | cuántas son verdaderas | Sí | Sí. B (2) | Las cuatro frases (I a IV) van corridas en el mismo párrafo |

- **Las que mejor se entienden:** 02, 07 y 16.
- **Las que peor se entienden:** 12 (enunciado corrido), 15 (salto en la cadena de equivalencias) y 11 (supone el orden de filas).
- **Niveles:** sí suben de verdad (3, 8 y 14 en cada idea): de un valor suelto a traducir frases y luego a varias fórmulas con distractores explicados.
- **«Datos»:** ayuda. No regala la respuesta, salvo en 08 y 09, donde «el antecedente va después de “ya que”» es casi la mitad del trabajo, aunque es justo lo que hay que enseñar.

## Lo que me trabó
- condicional, Ahora tú: es el mismo ejercicio que «Así se resuelve» (mismas fórmulas y mismos valores, p = F y q = F).
- cuantificadores, La regla: no se dice qué son A ni P(x); la fórmula de negación se parte en dos líneas.
- conectivos, Mira: Δ aparece sin explicar; el texto habla de cajas y el dibujo solo tiene la tabla.
- condicional y de-morgan, Mira: no se recuerda qué son p y q en esa pantalla.
- tautologia, Predice y Mira: la «cinta» (franja gris en la tapa) no se reconoce sin el texto.
- tautologia, Así se resuelve y Ahora tú; tarjetas 06, 09 y 13: r y s salen sin color, y p y q sí (regla «un color por variable»).
- tarjeta 05: en la fórmula del resuelto, p y q pierden su color.
- de-morgan, Ahora tú; tarjetas 13 y 15: la fórmula de De Morgan en «Datos» se parte a mitad («~(p / ∨ q)»).
- tarjetas 08 y 09: la flecha → sale chiquita y desalineada en la fórmula morada del resuelto.
- tarjetas 12 y 18: las frases I, II, III y IV van corridas en un solo párrafo; la III de la 12 se parte.
- tarjeta 13: el «~» queda solo al final de la línea del enunciado.
- tarjeta 15: el resuelto salta de ~(~p ∨ q) a p ∧ ~q sin mostrar De Morgan.
- tarjetas 11 y 12: el orden de las filas (VV, VF, FV, FF) se da por sabido.
- tarjeta 14: dice «comprueba con la tabla», pero no hay tabla.
- tarjetas 03, 06 y 18: el texto del resuelto toca el borde derecho de la tarjeta.
- proposicion, Juega (y los demás Juega): «Volver al inicio» está entre las opciones, como si fuera una nota más.
- conectivos (Shannon) y condicional (Wason), En el mundo: no hay dibujo del circuito ni de las cuatro cartas.
- las 18 tarjetas de ejemplos: ninguna trae dibujo.

## Correcciones de la ronda 1 (10 dic, auditor)

Cada una con su prueba en `contenido/teoria/aritmetica/logica-proposicional.test.js` (bloque «frío», 5 pruebas que fallan
con la versión anterior) o en `nucleo/kit/piezas/arit-encomienda.test.js`. Validador con `calidad: 2` simulada, 200
semillas: 0. Respuestas rehechas aparte otra vez (2400 casos, 0 diferencias).

| Lo que trabó | Qué se hizo |
| --- | --- |
| condicional (y conectivos): «Ahora tú» repetía las fórmulas de «Así se resuelve» | El motor saca las ternas de listas distintas para cada banco (`del(ternas, banco)`). `casos.json`: los 4 casos de terna y cumple que cambiaron se rehicieron a mano con su texto. |
| conectivos, Mira: Δ sin explicar en el paso 1; «cada caja es un caso» sin cajas | La cabecera de cada columna aparece con su primera celda (`tablaE` y la pieza, columna con `desde`): Δ se ve recién en el paso 4. El paso 1 dice «Cada fila de la tabla es una clase de caja». |
| condicional y de-morgan, Mira: no se recuerda qué son p y q | El paso 1 de cada una lo dice: p es «tiene etiqueta» y q, «tiene sello». |
| cuantificadores, regla: A y P(x) sin decir | La regla empieza «Con A un conjunto y P(x) una propiedad de sus elementos x…». |
| Fórmulas partidas (De Morgan en Datos; negación de la regla de cuantificadores; I, II, III de la tarjeta 12) | Espacios duros dentro de cada fórmula (`NB` en la unidad; en el motor, D_DM y los enunciados de «cuales» y «valores»). Se parte solo en «≡», en «·» o entre I, II y III. |
| Tarjetas 11–12: el orden de las filas se da por sabido | Los ejemplos que escriben columnas sin tabla dibujada traen en Datos «Orden de las filas, con p y q: V V, V F, F V, F F» (8 ejemplos de las ideas 4 y 5). |
| Tarjeta 05 (y 04, 08, 09): p y q pierden su color; la flecha sale chica en la fórmula violeta | Las fórmulas de los pasos del resuelto van con p naranja y q turquesa (`fx`); la respuesta sigue en violeta. Son 8 ecuaciones de las ideas 2 y 3. |
| Tarjeta 15: salta De Morgan | Dos pasos: el condicional como disyunción, y después De Morgan con ~(~p) = p. |
| Tarjeta 14: «comprueba con la tabla» sin tabla | Lleva la tabla de p → q y ~q → ~p con «?». |
| Tope nuevo de la regla (sesión, 10 dic): la del condicional tenía 64 palabras | Quedó en 60 («Su recíproca, q → p, es otra»; «es V si p y q valen igual»). Prueba propia: regla ≤ 60 y condición ≤ 45 en las seis ideas. |
| tautologia: la cinta no se reconoce | Mira 2 y los Datos de Predice dicen «la banda oscura que cruza la tapa». Sigue siendo dibujo de prueba (`data-prueba`): Gerson decide. |

**No se cambió, con motivo:**
- r y s en tinta (Así se resuelve, Ahora tú, tarjetas 06, 09, 13): es la regla de colores de la unidad (cabecera y
  propuesta: naranja y turquesa solo para p y q; r y s sin color seguro). Decisión anotada para Gerson.
- El «~» solo al final de la línea en la tarjeta 13 y el texto que toca el borde (03, 06, 18): lo arma la app con las fichas
  de color (`nucleo/ecuacion.js`, `app/teoria.js`); `herramientas/ecuaciones-ancho.js` corrida entera (86 pantallas, todos
  los momentos y las 6 ideas, Juega de la idea 4 incluido) no encuentra cortes. Para la app.
- I, II, III, IV en un solo párrafo (12, 18): el enunciado no admite saltos de línea; ahora no se parte dentro de una
  fórmula. Para la app (un formato de lista en el enunciado).
- «Volver al inicio» entre las opciones de Juega, tarjetas sin dibujo, sin dibujo del circuito ni de las cartas: de la app
  o para Gerson (vectores). «En el mundo» de Wason, Shannon y Fermat lo revisa el auditor de Álgebra (repetidos allá).
- Datos de 08 y 09 («el antecedente va después de “ya que”»): es la definición que se enseña; se deja.
