# Lector en frío: algebra.matrices-y-determinantes

3 dic 2026, ronda 1. Un lector nuevo, solo con capturas a 390 px (`--entera --lector`), sin el código: los momentos de
las seis ideas y las tarjetas 3, 8 y 14 de cada una (18). Capturas: `/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e14/algebra-cierre/lector/`. Su informe va tal cual (con un nivel
más en los títulos); al final, «Correcciones de la ronda 1». La auditoría del contrato está en
`rutinas/auditoria/algebra.matrices-y-determinantes.md`.

## Informe del lector


Soy alumno de 5.º de Juliaca y no conozco la app. Miré solo PNG: 48 pantallas de momentos (6 ideas × 8) y las 18 tarjetas de `lector/`. Las `claro-cel-ej-*` no las abrí porque el método no las pide. De Lee y de Mira solo veo la primera tarjeta o el primer paso; lo digo aquí una vez y no lo cuento como falla. De «Así se resuelve» solo veo el paso 1.

Rehíce todas las cuentas: productos, determinantes, inversas y rangos. **No encontré ninguna cuenta equivocada.**

Sobre la notación de una línea con «;»: la pude leer sin dudar en todas. El «;» separa filas, y `[6; 8]` o `[7; 3]` son columnas. Pero **nadie lo explica**. Lo deduje en La regla de la idea 1, porque al lado del dibujo de A está escrito `A = [7, 4, 6; 2, 0, 5]`. La primera vez que aparece es antes, en las opciones del Predice de la idea 1, sin dibujo al lado. Además, `(4; 1)` dentro de paréntesis es un punto o columna, y `[4, 1]` entre corchetes es una fila. Las que más me costaron fueron la 3 × 3 con letras de la tarjeta 06 (`[1, a, 4; 2, 5, b; c, 7, 9]`) y la de Sarrus de la tarjeta 12: tuve que copiarlas en papel.

### Parte 1: momentos

#### Idea 1. Elementos y orden (casillas)
- **Lee:** un anaquel de 2 repisas × 3 compartimentos (leche, fideos, arroz) con paquetitos y números 7, 4, 6 / 2, 0, 5. Lo reconozco como anaquel, y los paquetitos cuadran con los números.
- **Juega:** muevo fila i y columna j. Aprendí que a₁₂ es la casilla de fila 1, columna 2. Bien.
- **Predice:** aᵢⱼ = 2i + j en 2 × 3. Me da [3, 4, 5; 5, 6, 7], la A. Las opciones usan el «;» sin que nadie lo haya explicado (D es una 3 × 2 y solo se nota si ya sabes qué es el «;»).
- **Mira:** seis casillas vacías y la explicación de i y j. Aprendí que primero va la fila y después la columna.
- **La regla:** la suma A + B = [9, 7, 6; 6, 5, 6] y 2B = [4, 6, 0; 8, 10, 2] están bien. B aparece por primera vez aquí, pero se entiende.
- **En el mundo:** foto = matriz de brillos, con tope en 255. [60, 230; 250, 10] + 20 da [80, 250; 255, 30]: uno solo se quema, la B. Bien.
- **Así se resuelve / Ahora tú:** a₁₂ = −3 y a₁₂ = −2 (D). Aquí la matriz se da «de filas [..], [..] y [..]», no con «;». Hay dos notaciones para lo mismo.
- **Mi ejercicio:** si aᵢⱼ = i·j en 3 × 3, ¿cuánto vale a₂₃ + a₃₁? 6 + 3 = 9.

#### Idea 2. Transpuesta, traza y tipos
- **Lee:** el anaquel pasa al cuaderno con las filas como columnas. Se ve bien.
- **Juega:** botones rectangular, cuadrada, triangular y diagonal, y A o Aᵀ. La pantalla arranca en «rectangular», con la misión de transponer la triangular, y eso está bien.
- **Predice:** ¿cuál es igual a su transpuesta? [1, 3; 3, 4], la D.
- **Mira:** usa justo esa matriz [1, 3; 3, 4]. Aprendí que la fila pasa a columna.
- **La regla:** define transpuesta, traza y simétrica. **No define «triangular» ni «diagonal»**, aunque están en el título («tipos») y en los botones del Juega. ¿Qué es una matriz triangular? No lo sé.
- **En el mundo:** amistades de Facebook. Con 6 personas y diagonal 0, se guardan 6·5/2 = 15 (B). Bien.
- **Así se resuelve:** traza 3 + 2 + 8 = 13. **Ahora tú:** 3 + 1 − 4 = 0 (B). El Nox del Ahora tú habla de transponer («cada fila pasa a columna; la diagonal se queda»), pero la pregunta es de traza: no ayuda.
- **Mi ejercicio:** la traza de Aᵀ si A = [2, 7; −1, 5]: es la misma diagonal, 2 + 5 = 7.

#### Idea 3. Fila por columna
- **Lee:** una tabla de pedido de pan (colegio A: 4 y 2; colegio B: 3 y 5) y un cartel de precios (S/ 6 y S/ 8). Se entiende. El cartel de precios tiene un punto negro arriba que no sé qué es (¿un clavo?).
- **Juega:** sliders de filas y columnas de A y B. Al inicio dice «AB no existe: 2 ≠ 3». El Nox dice «Mira los números de en medio» y no entendí qué números son: ¿los de en medio de «3 × 2 · 3 × 2»? Eso no se ve escrito así en la pantalla.
- **Predice:** AB = [2, 1; 4, 3] (lo comprobé). BA = [3, 4; 1, 2], la D.
- **Mira:** en BA, las filas son de B. Aprendí que el orden cambia el resultado.
- **La regla:** 4·6 + 2·8 = 40 y 3·6 + 5·8 = 58. Bien: es la cuenta del pan.
- **En el mundo:** Leontief. 0,2·20 + 0,4·5 = 4 + 2 = 6 soles (B). Bien, aunque hay que adivinar que 20 es de la agricultura y 5 de la industria.
- **Así se resuelve:** 3 × 2 por 3 × 4 no existe. **Ahora tú:** 3 × 3 por 3 × 1 da 3 × 1 (C). Ninguno de los dos tiene dibujo.
- **Mi ejercicio:** [1, 0; 2, 1]·[3; 4] = [3; 10].

#### Idea 4. El determinante es un área
- **Lee:** una reja plegable de rombos. La reconozco.
- **Juega:** flechas col 1 = (3; 1) y col 2 = (1; 2). det = 3·2 − 1·1 = 5, coherente con el dibujo.
- **Predice:** columnas (4; 1) y (2; 3) dan 12 − 2 = 10 (A).
- **Mira:** el rectángulo de 6 × 4 = 24 al que se le quitan las esquinas. Aprendí que el área se saca restando lo que sobra.
- **La regla:** det [4, 2; 1, 3] = 10 y det(2A) = 4·10 = 40, bien. En el dibujo, la etiqueta **«área 10» queda encimada con «col 1»**. Nombra la «regla de Sarrus» pero no la muestra, y el Nox dice «Aspa en 2 × 2», una palabra que nadie explicó.
- **En el mundo:** topógrafo. (20·15 − 8·5)/2 = 130 bien, y (30·20 − 10·5)/2 = 275 (B).
- **Así se resuelve:** 3·7 − (−1)·6 = 27. **Ahora tú:** 42 − 1 = 41 (A). El Nox dice «Baja menos sube», que es críptico si no sabes de qué diagonales habla.
- **Mi ejercicio:** el área con columnas (5; 0) y (2; 4) es 5·4 − 2·0 = 20.

#### Idea 5. La inversa deshace a A
- **Lee:** el cartel de casa de cambio, con dos círculos (uno naranja y otro violeta) que no sé qué representan. El resto es solo texto.
- **Juega:** A = [2, 1; 1, 1] y armo M. La inversa es [1, −1; −1, 2] (det 1).
- **Predice:** A = [4, 2; 3, 2], det 2, inversa [1, −1; −3/2, 2] (C).
- **Mira:** 4·1 + 2·(−3/2) = 1. Bien. Aprendí que la inversa se comprueba multiplicando.
- **La regla:** adj [2, −2; −3, 4] dividido entre 2. Bien.
- **En el mundo:** cifrado de Hill. [2, 4; 3, 6] tiene det 0, no sirve (C).
- **Así se resuelve:** −k + 10 = 0, k = 10. **Ahora tú:** −2k − 16 = 0, k = −8 (C).
- **Mi ejercicio:** la inversa de [2, 1; 5, 3]: det 1, queda [3, −1; −5, 2].

#### Idea 6. Rango: filas que aportan
- **Lee:** tres bolsas con etiquetas de gramos. Reconozco las bolsas, pero el dibujo no muestra los granos: solo la etiqueta. La bolsa 3 es la bolsa 1 más la bolsa 2.
- **Juega:** F3 = x·F1 + y·F2 + «ajuste». **No entendí qué es el «ajuste»** ni a qué elemento se suma. Tampoco se dice que la matriz va en cientos de gramos (100 g pasa a ser 1). La escalonada [1, 2, 3; 0, −3, −6; 0, 0, 0] está bien.
- **Predice:** [1, 2, 3; 2, 4, 6; 1, 0, 1] tiene rango 2 (B).
- **Mira:** «se hacen ceros debajo». El Nox dice «como en Gauss» y no sé quién es Gauss ni a qué método se refiere.
- **La regla:** pone F2 − 2F1 = [0, 0, 0] y F3 − F1 = [0, −2, −2], pero en la escalonada del dibujo la fila de ceros sale **abajo**: cambiaron el orden de las filas sin decirlo. También menciona «matriz ampliada» y «sistema tiene solución», que nunca se explican ni se practican.
- **En el mundo:** luces RGB. [1, 0, 0] + [0, 1, 1] = [1, 1, 1], así que la tercera sale de las otras dos (A). Bien.
- **Así se resuelve:** rango 1. **Ahora tú:** rango 1 (D).
- **Mi ejercicio:** el rango de [1, 2; 3, 6; 0, 1] es 2.

### Parte 2: tarjetas

| N.º | ¿Qué piden? | ¿Me alcanza? | ¿Sigo el Resuelto? | Dibujo | Raro |
|---|---|---|---|---|---|
| 01 | suma 2 × 2 | sí, si sé el «;» | sí; [5, 5; 6, 4] | no hay | el «;» no se explica |
| 02 | A − B | sí | sí; [−2, −3; 7, −2] | no hay | — |
| 03 | 2X + A = B, suma de X | sí | sí; 7. «4,5 divide solo B» me costó: es B/2 − A | no hay | — |
| 04 | orden de Aᵀ | sí | sí; 2 × 4 | no hay | — |
| 05 | A + Aᵀ | sí | sí; [4, 4; 4, 0] | no hay | — |
| 06 | simétrica, a + b + c | sí | me pierdo en «a = a₂₁ = 2»: la **a** incógnita y la **a** de aᵢⱼ son la misma letra | no hay | 3 × 3 con letras en una línea, difícil |
| 07 | elemento (1, 1) de AB | sí | sí; 8 | no hay | — |
| 08 | A² | sí | sí; [7, 2; 3, 6], aunque no dice a qué lugar va cada cuenta | no hay | — |
| 09 | (1, 2) de A³ | sí | escribe A² y A³ enteras sin cuentas, y después explica solo un elemento: el resultado sale antes que la cuenta | no hay | — |
| 10 | área con columnas (3; 0), (1; 2) | sí | sí; 6 | ayuda; con base 3 y altura 2 casi regala el 6 | — |
| 11 | det(2A) | sí | sí; 20 | no hay | — |
| 12 | Sarrus con x | solo en palabras: «bajan hacia la derecha» sin dibujo de las diagonales que se repiten | me pierdo en «bajan: x·x·1 + 1·1·0 + 0·2·1»: no sé de dónde salen esos tríos. También salta de x² − x − 2 = 4 a (x − 3)(x + 2) = 0 sin pasar por x² − x − 6 = 0 | no hay; aquí haría falta | matriz 3 × 3 en una línea |
| 13 | adjunta | sí (el dato es la fórmula) | sí; [1, −2; −3, 7] | no hay | — |
| 14 | A·X = B | sí | sí; X = [1; 2] (comprobé A·X = [7; 3]) | no hay | — |
| 15 | det(2A⁻¹) | falta det(A⁻¹) = 1/det A: hay que armarlo con det(AB) y det I | me pierdo en la línea 1, «det(A⁻¹) = 1/4», que no dice de dónde sale | no hay | el dato det(Aᵀ) sobra |
| 16 | rango de una ya escalonada | sí | sí; 2 | no hay | — |
| 17 | rango de 1…9 | sí | sí; [0, −3, −6], [0, −6, −12], rango 2 | no hay | — |
| 18 | rango de una 3 × 4 | sí | sí; F3 = F1 + F2, rango 2 | no hay | — |

- **Las 3 que mejor se entienden:** 10, 17 y 01 (o 07).
- **Las 3 que peor:** 12 (Sarrus), 15 (det de la inversa) y 06 (letra **a** repetida).
- **Niveles:** cada idea va de la tarjeta 3 a la 8 y a la 14, y sí suben de verdad (de directo, a dos pasos, a examen con alternativas).
- **Recuadro «Datos»:** casi siempre ayuda. En la 13 la fórmula es casi la respuesta. En la 12 no alcanza (Sarrus en palabras, sin dibujo). En la 15 falta justo la propiedad clave.

### Lo que me trabó
- General (todas las ideas): el «;» dentro de [ ] para separar filas nunca se explica; aparece primero en las opciones del Predice de casillas (pantalla 3).
- casillas, Así se resuelve y Ahora tú (pantallas 7 y 8): la matriz se da «de filas [..], [..] y [..]», con otra notación que la del «;».
- tipos-traza-transpuesta, La regla (pantalla 5): no define matriz triangular ni diagonal, aunque están en el título y en los botones del Juega.
- tipos-traza-transpuesta, Ahora tú (pantalla 8): el Nox habla de transponer y la pregunta es de traza.
- fila-por-columna, Juega (pantalla 2): «Mira los números de en medio», no sé cuáles.
- fila-por-columna, Lee (pantalla 1): un punto negro sobre el cartel «Precios» sin sentido.
- determinante-area, La regla (pantalla 5): la etiqueta «área 10» queda encimada con «col 1».
- determinante-area, La regla y Ahora tú (pantallas 5 y 8): «Sarrus», «aspa» y «Baja menos sube» se nombran sin enseñarse.
- inversa-adjunta, Lee (pantalla 1): los dos círculos (naranja y violeta) del cartel de la casa de cambio no dicen qué son.
- rango, Juega (pantalla 2): no sé qué es el «ajuste» ni por qué 100 g pasa a ser 1.
- rango, Mira (pantalla 4): «como en Gauss», sin saber qué es.
- rango, La regla (pantalla 5): la escalonada cambia el orden de las filas sin decirlo; también menciona «matriz ampliada» sin explicarla.
- Tarjeta 06: la incógnita **a** y el elemento aᵢⱼ usan la misma letra («a = a₂₁»).
- Tarjeta 09: A² y A³ aparecen sin sus cuentas, y el resultado sale antes que la cuenta del elemento.
- Tarjeta 12: Sarrus sin dibujo de las diagonales; no sé de dónde salen los tríos, y falta el paso x² − x − 6 = 0.
- Tarjeta 15: «det(A⁻¹) = 1/4» sin justificar; el recuadro «Datos» no da det(A⁻¹) = 1/det A.
- Tarjetas 06 y 12: las 3 × 3 escritas en una línea con «;» se leen, pero hay que copiarlas en papel para no perderse.

## Correcciones de la ronda 1

Cada una con su prueba en `contenido/teoria/algebra/matrices-y-determinantes.test.js` («lector en frío (ronda 1)» y,
las que ya había visto el auditor, el bloque «Correcciones del cierre»). Capturas de lo cambiado:
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e14/algebra-cierre/despues/`.

| Lo que trabó | Qué se hizo |
| --- | --- |
| El «;» nunca se explica; dos notaciones | Lee de casillas, tarjeta «Una matriz»: comas dentro de una fila, «;» entre filas, y que una matriz grande se da «de filas [7, 4, 6] y [2, 0, 5]». Los Datos de la Predice lo recuerdan. La forma «de filas» se queda: una 3 × 3 en un renglón no cabe a 390 px. El aᵢⱼ pasó a «Qué mirar al jugar» (tope de 4 tarjetas). |
| Triangular y diagonal sin definir | «Qué mirar al jugar» de la idea 2 las define. |
| Nox de «Ahora tú» (idea 2) habla de transponer | «Mira qué piden: traza, transpuesta o simétrica.» |
| «Mira los números de en medio» | «Compara las columnas de A con las filas de B.» |
| Punto negro en «Precios» | Fuera (era un clavo). |
| «área 10» encima de «col 1» | «col 1» baja junto a su punta cuando la figura lleva el rótulo del área. |
| Círculos de la casa de cambio | Dicen «S/» y «US$». |
| Sarrus, aspa, «Baja menos sube» | Lee de la idea 4 define el aspa; la Mira tiene dos pasos con los seis productos de Sarrus y sus cuentas; la voz de «Ahora tú» dice «Los productos que bajan menos los que suben». |
| Tarjeta 12: falta x² − x − 6 = 0 | Agregado. |
| Tarjeta 12: dibujo de las diagonales | **Pendiente:** hace falta un objeto nuevo en `alg-matriz` (las diagonales de Sarrus sobre la matriz). Hoy la Mira las nombra y la solución lista los tríos. |
| Gauss | La voz dice «como al resolver sistemas» (Gauss es de «Sistemas de ecuaciones», que esta unidad pide). |
| Matriz ampliada sin explicar | La Mira de la idea 6 la presenta y compara los dos rangos (auditoría, M3). |
| La escalonada cambia el orden de las filas | La condición de la regla dice que las filas de ceros se dejan abajo. |
| «Ajuste» y 100 g → 1 | Controles «veces F1», «veces F2», «ajuste del último número»; la consigna lo dice, y «Qué mirar al jugar» avisa que las filas van en cientos de gramos. |
| Tarjeta 06: a y aᵢⱼ | x, y, z (auditoría, m2). |
| Tarjeta 09: A² y A³ sin cuentas | Las cuatro cuentas de A², después el elemento (1, 2) de A²·A. |
| Tarjeta 15: det(A⁻¹) = 1/4 sin justificar | «A·A⁻¹ = I, así que det A · det(A⁻¹) = det I = 1», con 4 · det(A⁻¹) = 1. |
| Leontief: de quién son 20 y 5 | «Si la agricultura produce 20 soles y la industria 5…». |
| Colegio A y B | San Juan y Santa Rosa (auditoría, M4). |

No se tocó: la tarjeta 13 (el dato de la adjunta es casi la respuesta, pero es de nivel 1 y es la receta), el dato
det(Aᵀ) que sobra en la tarjeta 15 (es el mismo renglón de propiedades de las otras tarjetas) y la tarjeta 08 (dice
«fila por columna» antes de las cuatro cuentas, en orden).
