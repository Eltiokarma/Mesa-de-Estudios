# Lector en frío: Álgebra, Números complejos

Lector: alumno de 5.º de secundaria de Juliaca, sin conocer la app. Solo miré las capturas (celular, tema claro).
De Lee solo veo la primera tarjeta y de Mira y «Así se resuelve» solo el primer paso. Lo digo una vez y no lo cuento como falla.

## Parte 1: momentos

### Idea 1: Un número con dos partes (forma-binomica)

- **Lee.** Veo una cuadrícula de manzanas, una flecha N, la plaza (círculo), una flecha «3 al este», otra «2 al norte» y la librería (casita). Reconozco todo sin leer. Me piden leer. Entendí que hacen falta dos números para ubicar algo.
- **Juega.** Plano con ejes Re e Im, flecha z (naranja, chiquita, tapada por el círculo para arrastrar), w (verde) pegada al final de z y z + w (violeta). Abajo: z + w = (1 + 1) + (1 + 2)i = 2 + 3i, dos deslizadores (a y b). Misión: que z + w sea 4 + i. Letras: z lo que muevo, w fijo 1 + 2i, a y b partes de z. Aprendí: se suma real con real e imaginaria con imaginaria. Duda: la flecha z casi no se ve debajo del círculo; las tres flechas salen casi juntas.
- **Predice.** Dibujo de z = 7 − 2i (naranja) y w = 2 − 2i (verde). Piden z − w. Opciones 5, 5 − 4i, 5i, 9 − 4i. Datos dice las partes de cada uno. Respondo 5. Duda: en el eje real faltan los números 1, 2 y 4 (salta de −1 a 3).
- **Mira (paso 1).** Mismo dibujo; dice que z y w tienen la misma parte imaginaria y sus puntas están a la misma altura. Se entiende. Faltan otra vez los números 1 a 4 del eje real.
- **La regla.** Mismo dibujo más z − w (violeta) sobre el eje real hasta 5. Regla clara: (a + bi) ± (c + di) y el ejemplo (7 − 2i) − (2 − 2i) = 5. Aprendí que si b = 0 es un real.
- **En el mundo.** Dibujo de 16 puntos negros en el plano, uno naranja «3 + i». Texto del wifi: cada parte toma 4 valores, 4 · 4 = 16. Pregunta: con 8 valores, ¿cuántos puntos? 64. No reconocería que es «wifi» sin el texto, pero el dibujo es un diagrama, no un objeto, así que está bien. Falla chica: los puntos en x = −1 se enciman con los números −1 y −3 del eje vertical.
- **Así se resuelve (paso 1).** z = 2 − 2i, w = 5 + 6i, piden 2z + w. Dibujo con las dos flechas. Resuelvo: 4 − 4i + 5 + 6i = 9 + 2i. La etiqueta «z» tapa el número 2 del eje real.
- **Ahora tú.** z = 1 + i, w = −4 − 4i, 2z + w = 2 + 2i − 4 − 4i = −2 − 2i (C). Sin problema.

Ejercicio mío: si z = 4 + 3i y w = −1 + 5i, ¿cuánto es z − 2w? 2w = −2 + 10i; z − 2w = (4 + 2) + (3 − 10)i = 6 − 7i.

### Idea 2: Multiplicar por i gira 90° (por-i-gira)

- **Lee.** Un molinete de papel con un aspa pintada (naranja) y una flecha curva roja. Lo reconozco. Duda: el texto dice que el aspa pintada «apuntaba a la derecha» y queda «hacia arriba», pero el dibujo solo muestra el aspa ya arriba; no veo el antes.
- **Juega.** z = 2 + i (naranja), z · i = −1 + 2i (violeta), arco de 90° rojo. Misión: z · i = −2 + 3i. Aprendí que el largo no cambia, solo gira. Para la misión, z = 3 + 2i. Duda: el rótulo «90°» queda lejos del arco, junto a z.
- **Predice.** Flecha 1 (naranja) y 1 · i (punteada hacia arriba). Pregunta: dos cuartos de vuelta, ¿qué queda? Respondo −1. El dibujo ya enseña el primer giro, pero no la respuesta.
- **Mira (paso 1).** Solo la flecha 1. Se entiende.
- **La regla.** 1, i, i² = −1, i³ = −i en cruz. Regla: i² = −1, producto (ac − bd) + (ad + bc)i, potencias que se repiten cada 4. Clara. Nox dice «Cada i es un cuarto de vuelta», bien.
- **En el mundo.** Mandelbrot. **Falla:** no hay ningún dibujo; habla de «imágenes con espirales» y no veo ninguna. Cuentas: 0² + (1 + i) = 1 + i; (1 + i)² + (1 + i) = 2i + 1 + i = 1 + 3i. Bien. Pregunta: i² + i = −1 + i (A).
- **Así se resuelve (paso 1).** i⁶³. Sin dibujo. 63 = 4 · 15 + 3, entonces −i.
- **Ahora tú.** i⁶¹: 61 = 4 · 15 + 1, así que i (C). **Falla:** Nox dice «Distribuye, y cambia i² por −1», que no sirve para una potencia de i; me hace pensar que tengo que multiplicar algo.

Ejercicio mío: ¿cuánto es (1 + 2i) · i? = i + 2i² = −2 + i. Y i¹⁰² = i² = −1 (102 = 4 · 25 + 2).

### Idea 3: Conjugado, módulo y división (conjugado-modulo)

- **Lee.** Cerro, su reflejo punteado, la orilla, cumbre (naranja) y su reflejo (violeta). Lo reconozco. Bien.
- **Juega.** z = 2 + i (naranja) y su conjugado z̄ = 2 − i en **violeta**. Fórmula |z| = |z̄| = √5. Misión: módulo 5 fuera de los ejes (3 + 4i). Aprendí que el reflejo mide lo mismo.
- **Predice.** z = 4 + i (naranja) y z̄ en **verde azulado**. **Falla de color:** en Juega el conjugado era violeta y aquí es verde; y el verde en la idea 1 era w. Pregunta z · z̄ = 16 + 1 = 17 (D). Faltan los números 1 del eje real.
- **Mira (paso 1).** Mismo dibujo, z̄ verde. Faltan el 1 y el 4 del eje real.
- **La regla.** Explica conjugado, módulo, z · z̄ = |z|² y la división. En la fórmula de división, w sale en verde: el mismo verde que z̄ en el dibujo de arriba. Me confundí un rato pensando que w era el conjugado. La división aparece en la regla pero ningún momento la muestra con números.
- **En el mundo.** Impedancia de Steinmetz. Sin dibujo (no veo ventilador ni nada), pero se entiende. √(60² + 80²) = 100 (C). Duda: dice que la corriente «cambia de sentido 60 veces por segundo»; en el colegio nos dijeron 60 ciclos por segundo, y en cada ciclo cambia dos veces. No sé si está bien.
- **Así se resuelve (paso 1).** |7 + 8i| = √113. El dibujo ayuda.
- **Ahora tú.** |2 + i| = √5 (D). **Falla:** es justo el número del Juega, donde ya salía escrito |z| = √5, así que no pienso. Y Nox dice «El conjugado solo cambia un signo», que no tiene que ver con el módulo.

Ejercicio mío: (3 + i) ÷ (1 − i). Multiplico por 1 + i: arriba 3 + 3i + i + i² = 2 + 4i; abajo 1 + 1 = 2. Da 1 + 2i.

### Idea 4: Forma polar (polar)

- **Lee.** Pantalla de radar con círculos, el avión (punto naranja), 40 km, 60°, «este». Lo reconozco por el rótulo. Bien.
- **Juega.** z (2, 30°), w (lo muevo), z · w. **Falla:** el dibujo es chiquito y todo está encimado cerca del origen: «z · w», «w», «z» y «75°» casi uno encima de otro; no distingo qué flecha es cuál. La fórmula sí se lee: módulo 2 · 1 = 2; ángulo 30° + 45° = 75°. Misión 4i: w de módulo 2 y ángulo 60°. Aprendí que los largos se multiplican y los ángulos se suman.
- **Predice.** Aparece «cis» por primera vez, explicado en Datos (bien). 6 ÷ 2 = 3, 150° − 30° = 120°: 3 cis 120° (B). Cuadrícula sin números, pero no hacen falta.
- **Mira (paso 1).** Se entiende.
- **La regla.** Clara en módulo y argumento. Duda: habla de «radianes» y «r·e^{iθ}, la forma exponencial» sin explicar qué es un radián. Nox dice «se multiplican… se suman» y el ejemplo de la regla es una división.
- **En el mundo.** Barras del reproductor de música. Sin dibujo de las barras. Se entiende la pregunta: suena más fuerte 3 cis 20° (A).
- **Así se resuelve (paso 1).** 2 cis 225°: −√2 − √2 i. El dibujo con el arco de 225° ayuda.
- **Ahora tú.** 4 cis 210° = 4(−√3/2) + 4(−1/2)i = −2√3 − 2i (B). Nox («Módulos por un lado, ángulos por otro») no ayuda a pasar de polar a binómica.

Ejercicio mío: (2 cis 50°) · (3 cis 40°) = 6 cis 90° = 6i.

### Idea 5: Potencias y raíces (raices)

- **Lee.** Rueda de la feria con 8 cabinas, una naranja, 45°. La reconozco. Bien.
- **Juega.** u (naranja, 45°), u² y u³. **Falla:** las etiquetas «u²» y «u³» están juntas al lado de la misma flecha violeta; la flecha de u² (hacia arriba, oscura y punteada) casi no se ve y no tiene color en la leyenda. Fórmula: u³: 3 · 45° = 135°. Misión: 120° (o 240°). Aprendí que cada potencia suma otra vez el ángulo.
- **Predice.** Círculo y el 1. «Con el cubo encontraste más de un número…»: supone que hice la misión; si no la hice, no sé de qué habla. Respondo cuatro (A).
- **Mira (paso 1).** Se entiende.
- **La regla.** De Moivre, raíces n-ésimas y el cuadrado 1, i, −1, −i. Clara. El θ de «(θ + 360°·k) ÷ n» es el del número al que le saco raíz; no lo dice, lo adiviné.
- **En el mundo.** Tres fases a 0°, 120°, 240° dibujadas como flechas. No veo torres ni cables, pero el diagrama sirve. Seis fases: 60° (C).
- **Así se resuelve (paso 1).** (3 cis 110°)³ = 27 cis 330°. Sin dibujo.
- **Ahora tú.** (3 cis 15°)⁴ = 81 cis 60° (A). Bien.

Ejercicio mío: raíces cuadradas de 9 cis 100°: módulo 3, argumentos 50° y 230°.

### Idea 6: El módulo mide distancias (regiones)

- **Lee.** Recuadro con un círculo punteado, «3 m», «se moja», «queda seco» y un triángulo negro en el centro. **Falla chica:** el aspersor es un triángulo; sin el texto no sabría que es un aspersor.
- **Juega.** z₀ = 1 − i fijo (verde), z (naranja) que muevo, segmento violeta. |z − z₀| = √(4 + 4) = 2√2 (con z = 3 + i, comprobado). Misión: distancia 5 sin compartir partes: z = 4 + 3i. La «z» se encima con el círculo de arrastre. El subíndice de z₀ parece una «o» chica.
- **Predice.** Punto 2 + i. ¿Qué figura es |z − (2 + i)| = 3? Circunferencia de centro 2 + i y radio 3 (B).
- **Mira (paso 1).** Solo el punto. Faltan el 3 y el −1 en el eje vertical.
- **La regla.** Disco violeta de centro 2 + i y radio 3. Explica circunferencia, disco, anillo y que |z + 2| = |z − (−2)|. Clara.
- **En el mundo.** Volcán Sabancaya, 12 km. Sin dibujo de mapa ni volcán. 9 + 8i: √(81 + 64) = √145 ≈ 12,04, así que no (C). Buena pregunta.
- **Así se resuelve (paso 1).** |z − 1 + 2i| = 7: centro 1 − 2i, radio 7. Sin dibujo.
- **Ahora tú.** |z − 1 + 5i| = 2: centro 1 − 5i, radio 2 (B). Nox dice «El centro es lo que se resta a z»; leído al pie de la letra a z se le resta 1 y se le suma 5i, y me puede llevar a 1 + 5i (C).

Ejercicio mío: ¿qué región es |z + 1 − i| ≤ 2? z − (−1 + i): disco de centro −1 + i y radio 2.

## Parte 2: tarjetas de ejemplos

Hay 18 tarjetas, tres por idea (niveles 3, 8 y 14). Comprobé todas las cuentas y ninguna está mal.

- **01 (3 + 2i) + (1 + 5i).** Tengo todo. Sigo todo. Sin dibujo. Bien: 4 + 7i.
- **02 Camino de vuelta, z + w = 0.** Todo está. El dibujo de z ayuda y no da la respuesta. −3 + 4i, bien.
- **03 2z − w + 3u.** Todo está. Sigo todo: 13 − 5i, bien. Raro: u no tiene color y z, w sí. La última línea de errores («13 + 3i») llega pegada al borde derecho.
- **04 (2 + 3i)·i.** Todo está. El dibujo muestra la flecha «z», pero el enunciado nunca la llama z. Solo dibuja la flecha de antes; la girada no está. −3 + 2i, bien.
- **05 (3 + 2i)².** Todo está. El resuelto termina en «9 − 4 = 5» y la parte 12i hay que arrastrarla sola. 5 + 12i, bien.
- **06 (1 − i)⁶.** Todo está en Datos. Me pierdo en «Al cubo…»: no dice primero que (1 − i)⁶ = ((1 − i)²)³; hay que juntarlo con el tercer dato. «El signo menos se queda» y luego el resultado es positivo: confunde. 8i, bien.
- **07 |−5 + 12i|.** Todo está. Clarísimo. 13.
- **08 (5 + 5i) ÷ (1 + 2i).** Me pierdo en «abajo: 1² + 2² = 5»: Datos no trae que z · z̄ = a² + b² (sí estaba en la regla). Arriba, 5 − 10i + 5i − 10i² = 15 − 5i, se hace de cabeza. 3 − i, bien.
- **09 |(1 + 2i)(3 − i)|.** Producto 5 + 5i, módulo √50 = 5√2, bien. Me pierdo en «50 es 25 por 2. 10 suma las partes…»: no escribe √50 = 5√2 y salta de una vez a los errores; «2. 10» se lee como un número.
- **10 Módulo y argumento de −5.** Todo está. El dibujo ayuda. 5 cis 180°.
- **11 (4 cis 200°)(2 cis 250°).** Todo está. Sigo todo. 8i, bien.
- **12 (z · w) ÷ u en polar.** Todo está. Sigo todo. −2 + 2√3 i, bien. Las opciones mezclan forma polar y binómica, y el enunciado no dice en qué forma se responde.
- **13 Raíces quintas de 32.** Todo está. Respuesta: 5.
- **14 Raíces cúbicas de 8.** Todo está. El dibujo solo marca el 2: ayudaría ver las tres. El enunciado ya dice «las tres», así que el número no se pregunta. Bien.
- **15 u² con u raíz cúbica de −8.** Todo está. Sigo todo; u = 1 + √3 i, u² = −2 + 2√3 i, bien. Raro: Datos dice «u es el complejo que se busca», pero lo que se busca es u².
- **16 |z + 2| = 1.** Todo está. Centro −2.
- **17 |z − 1 + 4i| = 2.** Todo está. «Se agrupa» bien explicado. 1 − 4i.
- **18 |z| = 5 y Re(z) = 3.** **Falta:** «Re(z)» no está definido en ninguna parte (ni Datos ni momentos). Lo adiviné por el eje «Re». El dibujo casi da la respuesta (se ven los cortes en ±4) y al eje real le falta el número 3 donde está la línea punteada. 8, bien.

**Las 3 que mejor se entienden:** 07, 11, 17.
**Las 3 que peor:** 09 (texto de errores pegado y sin 5√2 escrito), 18 (Re(z) sin definir), 06 (el salto a «al cubo»). Le sigue la 08 (falta el dato a² + b²).

**¿Suben los niveles?** Sí. Los de nivel 3 son de un paso, los de 8 de dos y los de 14 juntan varias reglas y traen alternativas con errores explicados.

**Recuadro «Datos».** Ayuda: trae la fórmula justa sin dar el número final. No regala la respuesta. Dos detalles: en la 08 falta el dato que usa el resuelto, y en la 15 un dato engaña («u es el complejo que se busca»).

## Lo que me trabó

- Idea 3, Juega vs. Predice/Mira/Regla: el conjugado z̄ es violeta en Juega y verde en los demás; y el mismo verde es w en la fórmula de división.
- Idea 3, Ahora tú: |2 + i| = √5 ya salía escrito en Juega; y Nox habla del conjugado, no del módulo.
- Idea 2, Ahora tú: Nox dice «Distribuye y cambia i² por −1» en una pregunta de potencia de i.
- Idea 2, En el mundo: habla de las imágenes de Mandelbrot y no hay ninguna imagen.
- Idea 4, Juega: flechas, rótulos «z · w», «w», «z» y «75°» encimados junto al origen; no se distingue cuál es cuál.
- Idea 4, La regla: «radianes» y «r·e^{iθ}» sin explicar.
- Idea 5, Juega: «u²» y «u³» junto a la misma flecha; la flecha de u² casi no se ve y no está en la leyenda.
- Idea 5, Predice: «Con el cubo encontraste…» supone que resolví la misión.
- Idea 6, Ahora tú: Nox «El centro es lo que se resta a z» puede llevar a 1 + 5i.
- Idea 6, Lee: el aspersor es un triángulo; no se reconoce sin texto.
- Idea 1, Predice/Mira e idea 3, Predice/Mira: faltan números del eje real (1, 2, 4).
- Idea 1, En el mundo: puntos en x = −1 encimados con los números del eje vertical.
- Idea 2, Lee: el molinete solo muestra el aspa ya girada, no el antes.
- Idea 3, En el mundo: «cambia de sentido 60 veces por segundo» (¿no son 120?).
- Tarjeta 09: «50 es 25 por 2. 10 suma las partes…»: falta escribir √50 = 5√2 y el «2. 10» se lee pegado.
- Tarjeta 18: «Re(z)» no está definido; falta el número 3 en el eje.
- Tarjeta 06: salta a «Al cubo» sin decir (1 − i)⁶ = ((1 − i)²)³.
- Tarjeta 08: el resuelto usa 1² + 2² y Datos no trae z · z̄ = a² + b².
- Tarjeta 15: Datos dice «u es el complejo que se busca», pero se busca u².

## Correcciones de la ronda 1 (10 dic, auditor)

| Lo que marcó el lector | Qué se hizo |
| --- | --- |
| Idea 3: z̄ violeta en Juega y verde azulado en Predice, Mira y la regla (el color de w) | z̄ en violeta en todas las figuras; los catetos del paso 4 de Mira, en tinta. Prueba propia. |
| Idea 3, Ahora tú: \|2 + i\| = √5 ya salía en Juega | El juego abre en z = −2 + 3i (√13). |
| Voces de Ahora tú (ideas 2, 3 y 6) | «Cada i es un cuarto de vuelta, e i² = −1»; «Mira qué piden: el reflejo, el largo o un cociente»; «Escribe la resta como z − (centro): el centro va con sus signos». Idea 4: «Largo y ángulo; o las partes, con coseno y seno». Prueba propia. |
| Idea 2, En el mundo: Mandelbrot sin dibujo | Figura con los dos primeros pasos para c = 1 + i (0 → 1 + i → 1 + 3i); el texto ya no promete «imágenes». |
| Idea 4, Juega: rótulos encimados junto al origen | Ventana más chica (flechas 37 % más largas) y arco de 24 px. |
| Idea 4, regla: «radianes» y r·eⁱᶿ sin presentar | La regla dice que es otra escritura de r cis θ, con θ en radianes, «otra unidad: π rad = 180°». La voz de la regla habla de dividir, como su ejemplo. |
| Idea 5, Juega: u² y u³ juntos; u² sin leyenda | Rótulos en la punta de cada flecha, u² en trazo lleno y en la leyenda («u por u, en tinta»); figura más grande. |
| Idea 5, Predice: «Con el cubo encontraste…» | «En el juego, con el cubo, más de un ángulo lleva u³ justo a 1.» |
| Idea 5, regla: ¿de quién es θ? | La condición dice que r y θ son los del número de partida. |
| Idea 6, Lee: el aspersor es un triángulo | Dibujo con base, tubo, cabeza y chorros punteados (sigue como dibujo de prueba). |
| Ideas 1 y 3: faltan números del eje real | La pieza prueba, para cada número, el otro lado del eje o a un costado de la línea que lo corta. En la Predice de la idea 1 ya salen 1, 2 y 4; en la de la idea 3 sigue faltando el 1, con flechas encima y debajo (baja). |
| Idea 1, En el mundo: puntos en x = −1 sobre los números | Números cada 2 (±2, ±4), lejos de los puntos ±1, ±3. |
| Idea 2, Lee: el molinete no muestra el antes | El aspa de antes, punteada y encima, con sus rótulos «antes» y «después». |
| Idea 3, En el mundo: 60 cambios de sentido | «En el Perú, la corriente de los enchufes da 60 idas y vueltas por segundo: es alterna.» Ventilador con 300 y 400 Ω (500 Ω). |
| Tarjeta 09 (\|(1 + 2i)(3 − i)\|) | Ecuación √50 = √25 · √2 = 5√2; las alternativas en su propio párrafo. |
| Tarjeta 18 (\|z\| = 5 y Re(z) = 3) | Datos trae la definición de Re(z); el 3 del eje sale a un costado de la línea punteada. |
| Tarjeta 06 ((1 − i)⁶) | El resuelto empieza por (1 − i)⁶ = ((1 − i)²)³; el dato de potencia de potencia ya no trae los exponentes de la pregunta. |
| Tarjeta 08 ((5 + 5i) ÷ (1 + 2i)) | Datos trae z · z̄ = a² + b² = \|z\|². |
| Tarjeta 15 (u²) | Se quitó «u es el complejo que se busca» (u está en la tabla de letras). |
| Tarjeta 05 ((3 + 2i)²) | El último paso escribe 9 + 12i − 4 = 5 + 12i. |
| Tarjeta 04 ((2 + 3i)·i) | La flecha se rotula «2 + 3i», como la nombra el enunciado. |
| Tarjeta 12 ((z · w) ÷ u) | «…, en forma binómica?»; las opciones polares pasan a −4 y −6 + 6√3 i, con su cuenta. |

Quedan sin tocar (bajas): «u» sin color en la tarjeta 03; el rótulo «90°» del juego de la idea 2 algo lejos del arco; la
«z» del juego de la idea 6 junto a la manija; el «1» del eje real en la Predice de la idea 3.
