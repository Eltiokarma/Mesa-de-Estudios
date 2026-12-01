# Lector en frío: aritmetica.sucesiones-y-series

Ronda 1 (1 dic), con el método de `docs/metodo/unidad/4-lector-frio.md`; capturas `--entera --lector` del servidor del
auditor (puerto 4512; primer estado de cada momento). Un lector nuevo, sin código, con los 48 momentos y las 18 tarjetas
de ejemplos (n.º 3, 8 y 14 de cada idea). Capturas en
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e10/aritmetica-cierre/lector/`.
Su informe va abajo tal cual; después, lo que se corrigió.

## Informe del lector

Soy un alumno de 5.º de Juliaca y no conocía la app. Miré solo las capturas de celular en modo claro. De «Lee» vi solo la primera tarjeta, y de «Mira» y «Así se resuelve» solo el primer paso. Lo digo aquí una vez y no lo cuento como falla.

### Parte 1: momentos

### Idea 1. Progresión aritmética (la gradería)
- **Lee.** Veo una gradería de coliseo con filas de cajitas: 6, 8, 10 y 12 asientos, y la fila 1 abajo. Entiendo que cada fila tiene 2 asientos más. Las cajitas parecen cajones más que asientos, pero el texto las nombra y se entiende.
- **Juega.** Tengo tres deslizadores: a₁ (primera fila), d (cuánto aumenta) y n (número de filas). La misión pide 8 filas y que la última tenga 30. Duda: la leyenda dice «Fila 5: 4 + 4 × 2 = 12 (4 aumentos)». Hay dos «4» que significan cosas distintas (a₁ y n − 1) y al comienzo me confundieron.
- **Predice.** La fila 1 tiene 12 asientos, d = 3 y la última tiene 57. ¿Cuántas filas hay? Respondo 16 (C). En el dibujo, con tantas filas, los asientos se aplastan en una línea de puntitos y ya no se pueden contar.
- **Mira.** 57 − 12 = 45, que son 15 saltos de 3, así que hay 16 filas. Aprendí que la cantidad de saltos es una menos que la cantidad de filas.
- **La regla.** Tres fórmulas: aₙ = a₁ + (n − 1)d, el término desde otro término y la cantidad de términos. La llave de «saltos» ayuda. Las 16 filas siguen dibujadas como líneas de puntitos.
- **En el mundo.** Tallas de zapatos. 45 − 39 = 6 saltos, así que son 4 cm (A). Se entiende.
- **Así se resuelve.** a₅ = 77 y a₁₂ = 112, así que d = 5 y a₆₉ = 397. (Solo vi el paso 1.)
- **Ahora tú.** En 10, 19, 28, … el término a₁₈ es 10 + 17·9 = 163 (C).
- **Mi ejercicio.** En una fila de butacas, la 1.ª tiene 15 y cada fila tiene 4 más. ¿Cuántas tiene la fila 20? 15 + 19·4 = 91.

### Idea 2. Suma con el rectángulo (copia girada)
- **Lee.** La gradería de 3, 5, 7 y 9. Una serie es sumar los términos. Se entiende.
- **Juega.** Botones «Sin copia / Con copia» y la copia girada forma un rectángulo. La misión pide un bloque de 6 filas de 20 (a₁ + aₙ = 20). Falla: la leyenda «asientos sin pintar / la copia girada» está descuadrada; la etiqueta se parte y el texto queda lejos de su muestra.
- **Predice.** 3, +4, …, 39 son 10 filas y la suma es (3 + 39)·10/2 = 210 (B). Las opciones engañan bien (420 se olvida de dividir entre 2).
- **Mira.** El bloque mide 3 + 39 = 42 por 10 filas, y nos quedamos con la mitad. Aprendí que la suma es la mitad del rectángulo que forma con su copia. El mensaje de Luma, «Filas, bloque, mitad.», es muy telegráfico.
- **La regla.** Sₙ = (a₁ + aₙ)n/2 y 1 + … + n. Clara.
- **En el mundo.** El ordenamiento por selección hace 499 500 comparaciones. Falla: el título dice «cuesta unas cuatro veces más» y con eso ya regala la respuesta de la pregunta (2000 datos, unos 2 millones, B). Además solo hay 3 opciones.
- **Así se resuelve.** En 6, 10, 14, …, la suma de los términos del lugar 5 al 20 da 832. (Solo vi el paso 1.)
- **Ahora tú.** 7 + … + 119 = 1071 (C).
- **Mi ejercicio.** 4 + 7 + 10 + … + 61: n = 20 y S = (4 + 61)·20/2 = 650.

### Idea 3. Sumas notables y el signo Σ
- **Lee.** Una pirámide de «cubitos de chocolate» en 3D. Falla: solo el piso de abajo es naranja; los de arriba son cajas transparentes, como de vidrio, y no parecen chocolate. Tampoco se pueden contar los 9 cubitos del piso de abajo porque el centro queda tapado.
- **Juega.** Giro la pirámide y cambio los pisos. La misión pide la pirámide más baja con más de 50 cubitos: con 5 pisos hay 55. La leyenda de n, n² y Sₙ está bien.
- **Predice.** Con 10 pisos hacen falta 385 cubitos (C).
- **Mira.** 55 + (36 + 49 + 64 + 81 + 100 = 330) = 385. Aprendí que la suma de cuadrados crece rápido y tiene fórmula. Con 10 pisos el dibujo se vuelve un bloque de vidrio y cuesta ver qué es qué.
- **La regla.** Cinco fórmulas con Σ. El párrafo es denso: en una sola tirada explica qué es Σ, las cinco sumas y las reglas de mezcla.
- **En el mundo.** Kepler y la pila de naranjas. Una base de 6 × 6 da 91 (A). Me gustó.
- **Así se resuelve.** 7² + … + 18² = 2109 − 91 = 2018. El dibujo de la pirámide de 10 pisos no tiene que ver con el ejercicio de 7 a 18: sobra.
- **Ahora tú.** 1 + 3 + … + 95: son n = 48 términos, así que la suma es 2304 (B).
- **Mi ejercicio.** 1² + … + 6² = 6·7·13/6 = 91.

### Idea 4. Diferencias que se vuelven constantes (la alcancía)
- **Lee.** Rosa pone 1, 2, 5 y 10 monedas. Las pilas de rectángulos parecen ladrillos o cajas, no monedas.
- **Juega.** Hay deslizadores de a₁, d y δ (un símbolo nuevo, pero la leyenda lo explica). Duda: la misión dice «que el día 6 junte 28». No sé si «junte» es lo que pone ese día o todo lo que lleva acumulado. Además, la fila de «1» debajo de los +1, +2… no tiene rótulo en el dibujo; solo aparece explicada en la leyenda.
- **Predice.** 2, 5, 10, 17, 26: el día 10 pone 101 (A).
- **Mira.** Es una tabla con las filas término, aumento y crece. Falla: la tabla de 10 columnas va apretada y la fila «aumento» tiene una banda gris que se encima con el rótulo («aumento» se pega al 3). Aprendí que, si los aumentos crecen igual, puedo seguir la tabla sumando.
- **La regla.** Falla: las fórmulas se parten en dos líneas. «+ δ» queda al final de una línea y la fracción (n − 1)(n − 2)/2 baja a la siguiente, y parece otra fórmula. Con Sₙ pasa lo mismo. «Con 2 y 6 en los divisores» es vago.
- **En el mundo.** La máquina de Babbage. 151 − 131 = 20, el siguiente aumento es 22 y el valor es 173 (D). Bien.
- **Así se resuelve.** En 29, 35, 42, 50, … el término a₂₄ es 29 + 23·6 + 23·22/2 = 29 + 138 + 253 = 420. (Solo vi el paso 1.)
- **Ahora tú.** 15, 21, 31, 45, 63: el siguiente es 85 (D).
- **Mi ejercicio.** 1, 4, 9, 16, …: los aumentos son 3, 5, 7… y crecen de 2 en 2. a₈ = 1 + 7·3 + 2·7·6/2 = 64.

### Idea 5. Cada término multiplica por r (la cadena de avisos)
- **Lee.** Muñequitos por nivel: 1, 2, 4, 8, con «×2». Se reconoce que son personas.
- **Juega.** La misión pide que el último nivel tenga 54 (a₁ = 2, r = 3, n = 4). Bien.
- **Predice.** 1 + 3 + 9 + 27 + 81 = 121 (C).
- **Mira.** Falla: el nivel 5 tiene 81 muñequitos diminutos encimados, que no se distinguen. Además, Luma dice «después, el truco de la copia», pero en esta idea esa copia no se muestra. Aprendí que de un nivel al siguiente se multiplica por r, y que hasta el lugar n se multiplica n − 1 veces.
- **La regla.** La explicación de «restar a la suma su copia multiplicada por r» es abstracta y no hay dibujo que la muestre.
- **En el mundo.** Los colores de 8 bits (255). Con HDR10 el valor más alto es 1023 (C). Me gustó.
- **Así se resuelve.** a₂ = 10 y a₅ = 80, así que r³ = 8, r = 2 y a₇ = 320. El dato «2 × 2 × 2 = 8» casi regala r.
- **Ahora tú.** 4, 12, 36, …: a₆ = 4·3⁵ = 972 (A).
- **Mi ejercicio.** 3 + 6 + 12 + … hasta 6 términos: 3(2⁶ − 1)/(2 − 1) = 189.

### Idea 6. Sumar sin fin sin pasarse
- **Lee.** Una tira de chocolate sobre una recta de 0 a 3, con trozos de 1, ½, … y un recuadro punteado que llega hasta 2. No dicen cuánto mide la tira entera, así que no sé qué es ese recuadro punteado.
- **Juega.** Elijo la razón (½, ⅓, ⅔) y los trozos. Duda: la misión es con r = ⅓, pero el texto habla de «la raya», y con ½ la raya está en 2. No se avisa que la raya se mueve cuando cambio r (con ⅓ tendría que estar en 1,5).
- **Predice.** En 1 − 1 + 1 − … las sumas parciales saltan entre 1 y 0 (A). Pregunta buena.
- **Mira.** Una tabla compara r = −1 con r = ½. La fila r = −1 tiene la misma banda gris con números de contorno raro que en la idea 4. Nadie dijo antes que 1 − 1 + 1… es geométrica con r = −1. Aprendí que la suma solo se acerca a un número si la razón está entre −1 y 1.
- **La regla.** S∞ = a₁/(1 − r) con |r| < 1, y el aviso de que 1 + ½ + ⅓ + … crece sin tope. Muy clara, y el dibujo de la tira llegando a 2 ayuda.
- **En el mundo.** El copo de Koch. 6/(1 − ⅔) = 18 cm² (A). El texto es largo pero interesante.
- **Así se resuelve.** 45 + 30 + 20 + … tiene r = ⅔, así que S = 135. (Solo vi el paso 1.)
- **Ahora tú.** 48 + 36 + 27 + …: r = ¾ y S = 192 (A).
- **Mi ejercicio.** 10 + 5 + 2,5 + … = 10/(1 − ½) = 20.

### Parte 2: tarjetas de ejemplos (comprobé todas las cuentas)

| # | Idea, nivel | Qué piden | ¿Tengo todo? | Dónde me pierdo | Dibujo | Rareza |
|---|---|---|---|---|---|---|
| 01 | 1, n3 | Asientos de la fila 7 | Sí | En ninguna parte (21) | Ayuda, no regala | — |
| 02 | 1, n8 | Múltiplos de 7 entre 100 y 300 | Sí | En ninguna parte (28) | No hay | Los Datos dan 105 = 15·7 y 294 = 42·7: con eso ya sale 42 − 15 + 1 |
| 03 | 1, n14 | La 12.ª pregunta (S/ 27, A) | Sí | En ninguna parte; las trampas cuadran (35, 29, 26, 31) | No hay | «Duodécima» es una palabra difícil |
| 04 | 2, n3 | S₁₀ de 2, 5, 8 (155) | Sí | En ninguna parte | No hay | — |
| 05 | 2, n8 | Ahorro en 15 semanas (285) | Sí | En ninguna parte | No hay | Casi igual de difícil que la 04 |
| 06 | 2, n14 | Múltiplos de 3 de dos cifras (1665, C) | Sí | No dice por qué empieza en 12 | No hay | Trampas comprobadas: 3330, 4905, 2970, 1566 |
| 07 | 3, n3 | 1³ + … + 5³ (225) | Sí | En ninguna parte | No hay | — |
| 08 | 3, n8 | El último impar si la suma es 400 (39) | Sí | En ninguna parte | No hay | Buena: la pregunta va al revés |
| 09 | 3, n14 | Σ(2k − 1) = 225, n = 15 (E) | Sí | En ninguna parte | No hay | La n de arriba del Σ en línea se ve chiquita, pegada al «1» |
| 10 | 4, n3 | Lo que sigue a 21 (30) | Sí | En ninguna parte | La tabla ya trae la fila «crece» con los 2: casi regala | El enunciado dice «segundas diferencias» y la tabla «aumento/crece»: dos nombres para lo mismo |
| 11 | 4, n8 | S₁₀ de 3, 6, 11, 18 (405) | Sí | **Me pierdo en «3 × 45 + 2 × 120»**: no dice que 45 = 10·9/2 y 120 = 10·9·8/6 | No hay | Lo comprobé sumando a mano: 405 está bien |
| 12 | 4, n14 | a₁₀ de 2, 7, 14 (119, B) | Casi: «segundo orden» no se define | En ninguna parte | No hay | La trampa D (142) sale de 2 + **10**·5 + 90, o sea, también cambia el término de d; el texto solo dice «usa n y n − 1» |
| 13 | 5, n3 | 1 + 2 + … + 64 (127) | Sí | En ninguna parte | No hay | — |
| 14 | 5, n8 | Bacterias en 2 h (6400) | Datos engañosos | **Me pierdo en «100 × 2⁶»**: los Datos dan aₙ = a₁rⁿ⁻¹ y con eso uno hace 2⁵ y saca 3200; no dice que tras 6 duplicaciones se está en el término 7 | No hay | — |
| 15 | 5, n14 | S₆ de 64, 32, … (126, E) | Sí | No se muestra que 1/64 = (½)⁶ | No hay | La trampa B «no divide entre r − 1» da −63, no 63 (signo). «Las trampas» va pegado a la cuenta de la fórmula |
| 16 | 6, n3 | Tres sumas parciales (6; 9; 10,5) | Sí | En ninguna parte | No hay | — |
| 17 | 6, n8 | La razón si empieza en 4 y se acerca a 10 (3/5) | Sí | En ninguna parte | No hay | — |
| 18 | 6, n14 | 0,4545… = 5/11 (A) | Sí | El 0,99 aparece sin decir que es 1 − 1/100 | No hay | Trampas comprobadas: 9/20, 4/9, 41/90 |

- **Las 3 que mejor se entienden:** 01 (gradería), 07 (cubos) y 16 (sumas parciales). También 08.
- **Las 3 que peor:** 11 (el 45 y el 120 salen de la nada), 14 (los Datos contradicen el exponente) y 15 (trampa B con el signo cambiado y texto amontonado).
- **¿Suben los niveles?** En general sí: el n14 trae alternativas y trampas, y casi siempre pide un paso más. En la idea 2, la 04 y la 05 son casi la misma dificultad. En la idea 1, la 02 (n8) se siente más fácil de lo que debería porque los Datos la resuelven.
- **El recuadro «Datos»** ayuda casi siempre porque da la fórmula sin que haya que memorizarla. Regala en la 02 (los dos múltiplos ya calculados) y en el «Así se resuelve» de la idea 5 (2 × 2 × 2 = 8). Confunde en la 14.

### Lo que me trabó
- Idea 1, Juega: «4 + 4 × 2 = 12 (4 aumentos)» usa dos «4» con significados distintos.
- Ideas 1 y 3, Predice/Mira/Regla: con muchas filas o pisos, los asientos se vuelven puntitos y los cubitos un bloque de vidrio; no se cuentan.
- Idea 2, Juega: la leyenda «asientos sin pintar / la copia girada» está descuadrada y partida.
- Idea 2, En el mundo: el título «cuesta unas cuatro veces más» regala la respuesta, y solo hay 3 opciones.
- Idea 3, Lee: los pisos de arriba son cajas transparentes que no parecen chocolate; los 9 cubitos de abajo no se cuentan.
- Idea 3, La regla: un solo párrafo denso con Σ, cinco sumas y las reglas de mezcla.
- Idea 3, Así se resuelve: el dibujo de la pirámide de 10 pisos no tiene que ver con 7² a 18².
- Idea 4, Lee: las «monedas» parecen ladrillos.
- Idea 4, Juega: «que el día 6 junte 28» es ambiguo (¿lo de ese día o lo acumulado?); la fila de «1» no tiene rótulo en el dibujo.
- Idea 4, Mira: la banda gris de la fila «aumento» se encima con el rótulo y la tabla de 10 columnas va apretada.
- Idea 4, La regla: las fórmulas de aₙ y Sₙ se parten en dos líneas y parecen fórmulas sueltas.
- Idea 5, Mira: los 81 muñequitos del nivel 5 se enciman; Luma anuncia «el truco de la copia» y nunca se dibuja.
- Idea 5, La regla: la copia multiplicada por r se explica solo con palabras.
- Idea 5, Así se resuelve: el dato «2 × 2 × 2 = 8» casi regala la razón.
- Idea 6, Lee: no dice cuánto mide la tira ni qué es el recuadro punteado.
- Idea 6, Juega: no avisa que «la raya» cambia de lugar con la razón (con ⅓ está en 1,5).
- Idea 6, Mira: la fila r = −1 tiene la misma banda gris rara y nadie dijo antes que 1 − 1 + 1… tiene razón −1.
- Tarjeta 02: los Datos (105 = 15·7, 294 = 42·7) resuelven el problema.
- Tarjeta 10: la fila «crece» ya trae la respuesta; «segundas diferencias» y «aumento/crece» son dos nombres para lo mismo.
- Tarjeta 11: «3 × 45 + 2 × 120» sin decir de dónde salen el 45 y el 120.
- Tarjeta 12: «segundo orden» no se define; la explicación de la trampa D (142) no cuadra del todo.
- Tarjeta 14: los Datos dan aₙ = a₁rⁿ⁻¹, pero el resuelto usa 2⁶ sin explicar por qué (con la fórmula sale 2⁵).
- Tarjeta 15: la trampa B daría −63, no 63; «Las trampas» va pegado a la cuenta.
- Tarjeta 18: el 0,99 aparece sin decir que es 1 − 1/100.

## Correcciones de la ronda 1

Paso 4 del cierre (1 dic), junto con la auditoría (`rutinas/auditoria/aritmetica.sucesiones-y-series.md`, «Correcciones
(1 dic)»: ahí están las pruebas y lo que se comprobó). Archivos: `sucesiones-y-series.js` y su prueba, `arit-sucesion`
con su prueba, el comentario del generador. Pruebas nuevas en el bloque «Lector en frío, ronda 1» de
`sucesiones-y-series.test.js` (4) y al final de `arit-sucesion.test.js` (2); fallan con la versión de antes.

| Punto | Qué se hizo |
|---|---|
| Tarjeta 14 (bacterias, 2⁶ contra aₙ = a₁rⁿ⁻¹) | Se rehizo la cuenta: 6 400 está bien; faltaba decir que las 100 del comienzo son el término 1 y que tras 6 duplicaciones se llega al 7. Paso nuevo con a₇ = 100 × 2⁷⁻¹. Prueba: el exponente es el lugar menos 1. |
| Tarjeta 15 (trampa B) | B pasa a −63 («se queda con 64 × (1/64 − 1) = −63 y no divide entre r − 1»); la fórmula va en su propio paso, con (1/2)⁶ = 1/64, y «Las trampas» aparte. |
| Tarjeta 12 (trampa D y «segundo orden») | D: «cuenta un lugar de más en las dos partes: 2 + 10 × 5 + 2 × 10 × 9 ÷ 2 = 142». El enunciado define «segundo orden (sus segundas diferencias son siempre iguales)». |
| Tarjeta 02 (105 = 15 × 7) | Dato: «Los múltiplos de 7 son 7 × 1, 7 × 2, 7 × 3…»; el resuelto divide 100 y 300 entre 7 y halla 105 y 294. |
| Tarjeta 10 (fila «crece» y dos nombres) | La figura del ejemplo va sin la fila «crece» (`tablaD(…, { sinCrece })`). El dato une los nombres: «Primeras diferencias (los aumentos): cada término menos el anterior; segundas: cuánto crece cada aumento». |
| Idea 2, «En el mundo» (título y 3 opciones) | Título «Ordenar por selección es sumar una progresión»; cuarta opción «Unas ocho veces más» (AT-CUBO), con su `siFuera`. |
| Idea 5, «Así se resuelve» (2 × 2 × 2 = 8) | Datos con la tabla de cubos de 2³ a 5³, como «Ahora tú». |
| Idea 4, Juega («que el día 6 junte 28») | «que el día 6 ponga 28 monedas» (lo de ese día, como dice el `bien`). |
| Idea 1, Juega (dos «4») | Lectura «Fila 5: 4 + (5 − 1) × 2 = 12 asientos». Prueba. |
| Idea 4, La regla (fórmulas partidas) | δ y d dentro de la fracción, y cada fórmula en dos renglones, el segundo empezando con «+»; el texto lo avisa. `ecuaciones-ancho.js`: sin cortes malos. Decidido por la sesión (Gerson revisa: la otra opción era factorizar). |
| Idea 3, La regla (párrafo denso) | Texto corto; las cinco sumas una por línea y una sexta línea con la suma de dos partes: Σ(3k + 2) = 3Σk + 2n. |
| Filas que se vuelven puntitos | Pieza `arit-sucesion`, opción `corte`: una fila de más de 30 asientos dibuja los primeros, un «⋯» y el último, con su cuenta. Se usa en Predice, Mira y La regla de la idea 1 (la regla dibuja las filas 1, 2, 3, ⋮ y 16). Prueba numérica: asientos de 9 o más y el «⋯» sin pisar asientos. |
| 81 muñequitos encimados | La cadena pone 20 personas o menos por renglón (81 en 5 renglones). Prueba. |
| La copia de la idea 5 no se dibujaba | La regla dibuja una tabla: la suma 1, 3, 9, 27; la copia × 3 corrida un lugar; la resta −1, 0, 0, 0, 81. |
| Leyenda de la idea 2 descuadrada | Símbolo corto: «sin pintar», «los asientos de la copia girada». |
| Idea 6: la tira, el recuadro punteado y la raya | Lee 1: «La tira entera mide 2 dm: lo punteado es lo que todavía no come». Consigna: «La raya cambia con la razón»; leyenda nueva de la raya. |
| Idea 6: 1 − 1 + 1… con r = −1 | Mira, paso 1: «cada término es el anterior multiplicado por −1: es geométrica de razón −1», con r = −1 ÷ 1. |
| Tarjeta 11 (45 y 120) | Paso nuevo con 10 × 9 ÷ 2 = 45 y 10 × 9 × 8 ÷ 6 = 120. |
| Tarjeta 18 (0,99) | «r = 1/100, así que 1 − r = 1 − 0,01 = 0,99». |
| Idea 3, Así se resuelve (pirámide de 10 pisos) | Sin dibujo: la pirámide de 1 a 10 no era la suma de m² a t². |
| Tarjeta 06 (por qué 12) | «El primero de dos cifras es 12, porque 9 tiene una sola». |
| Idea 2, Mira («Filas, bloque, mitad.») | «Primero las filas; después el bloque, y al final la mitad». |

**Quedan para Gerson (fuera del alcance de la unidad o dibujo de prueba).**
- Los cubitos de los pisos de arriba se ven transparentes y los 9 de abajo no se cuentan: es la pieza 3D compartida
  `ari-cubitos-3d`, que esta unidad no toca.
- Las monedas parecen ladrillos: dibujo de prueba de `arit-sucesion` (`pilas`); Gerson decide si lo reemplaza.
- La banda gris de la fila resaltada de `arit-tabla` se encima con el rótulo (Mira de las ideas 4 y 6): pieza compartida;
  hay que mirarla en su unidad.
- La n chiquita arriba del Σ en línea (tarjeta 09): es cómo `nucleo/ecuacion.js` dibuja el Σ en el texto.
- «Duodécima» (tarjeta 03) se deja: es la palabra de los exámenes.
- Las tarjetas 04 y 05 de la idea 2 son de dificultad parecida (niveles 1 y 2): se deja; el nivel 2 suma un paso (hallar aₙ).
