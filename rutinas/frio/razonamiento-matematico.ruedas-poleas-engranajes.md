# Lector en frío: razonamiento-matematico.ruedas-poleas-engranajes

23 dic 2026, ronda 1 (etapa 20). Un lector nuevo, solo con capturas a 390 px (`--entera --lector`), sin el código: los
momentos de las seis ideas y las tarjetas 01 a 18 (n.º 3, 8 y 14 de cada idea). Miró las capturas de antes de las
correcciones de la auditoría (M1, M5, M6, nB/nD y la fórmula metida en el párrafo ya estaban arregladas cuando llegó el
informe). Capturas: `/tmp/claude-0/s/367334410867/scratchpad/etapa20/cierre-ruedas/lector/`; las de después de esta
ronda, en `…/cierre-ruedas/ronda1/`. Su informe va tal cual (con un nivel más en los títulos); al final, «Correcciones de
la ronda 1». La auditoría del contrato está en `rutinas/auditoria/razonamiento-matematico.ruedas-poleas-engranajes.md`.


Soy un alumno de 5.º de Juliaca y solo miré las capturas. De Lee, Mira y «Así se resuelve» veo solo la primera tarjeta o el primer paso. Lo digo esta vez y no lo cuento como falla.

### Parte 1: momentos

#### 1. Engranajes: pasan los mismos dientes

- **Lee.** Veo dos ruedas dentadas: A, naranja, de 24 dientes, con una manivela (la barrita con su perilla), y B, verde, de 16. Cada una tiene un punto en el borde. Sin leer reconozco los engranajes y la manivela. No me piden nada, solo leer.
- **Juega.** El dibujo sale chiquito y los dientes casi no se distinguen. La misión es lograr que B dé exactamente 4 vueltas, con dos deslizadores: los dientes de B y las vueltas de A. La leyenda explica A, B, la marca y la flecha. Lo que aprendí: si B tiene menos dientes, da más vueltas que A.
- **Predice.** A tiene 30 dientes y da 2 vueltas; B tiene 12. Respondo 5 (opción B). Se entiende bien.
- **Mira.** El paso 1 dice que en 2 vueltas de A pasan 60 dientes y muestra «z_A · n_A = 30 · 2 = 60». Por los números deduzco que z es dientes y n es vueltas, pero el texto no lo dice (las letras tienen subrayado punteado; quizá se explica al tocarlas). Lo que aprendí: hay que contar los dientes que pasan por el contacto.
- **La regla.** z_A·n_A = z_B·n_B, con llaves que dicen «dientes que pasan de A / los mismos de B». Las ruedas que se tocan por fuera giran al revés y las de contacto interior, igual. Clara.
- **Así se resuelve.** A tiene 60 dientes y da 4 vueltas; B tiene 15. B da 16 vueltas. El dibujo de B (15 dientes) es tan chico que parece un sol.
- **Ahora tú.** 60 · 4 = 240 y 240 / 16 = 15, así que marco D. Bien.
- **Mi ejercicio.** A tiene 36 dientes y da 5 vueltas; B tiene 12. ¿Cuántas da B? 36 · 5 = 180 y 180 / 12 = 15 vueltas, al revés que A.

#### 2. La faja lleva el mismo borde

- **Lee.** Veo dos poleas, A de 6 cm (con rayos y un motor como un rectángulo gris abajo) y B de 3 cm, unidas por una faja negra. El texto define la polea y la faja; la faja se reconoce. El rectángulo gris lo entiendo como el motor solo porque lo dice el texto.
- **Juega.** Otra vez el dibujo es pequeño. La misión: que B dé 3 vueltas girando al revés que A. Se elige el radio de B, la faja (abierta o cruzada) y las vueltas de A. La lectura «Pasaron 0π cm de faja» se entiende. Lo que aprendí: la faja cruzada invierte el giro.
- **Predice.** Faja cruzada, A de 10 cm con 3 vueltas, B de 6 cm: 30 / 6 = 5, antihorario (C). En el dibujo se ve bien la faja cruzada.
- **Mira.** Paso 1: 2π · 10 · 3 = 60π cm. Se entiende.
- **La regla.** r_A·n_A = r_B·n_B. Me hizo dudar que en Mira aparecía 2π y en la regla desaparece sin explicación, al menos en lo que veo. También dice que dos ruedas lisas que se tocan cumplen lo mismo y giran al revés, pero el dibujo no tiene ruedas lisas que se toquen.
- **Así se resuelve.** A de 3 cm da 2 vueltas y B mide 2 cm, así que B da 3 vueltas.
- **Ahora tú.** 13 · 6 / 6 = 13 vueltas (A). Solo hay tres opciones más «No sé»; en las otras ideas hay cuatro.
- **Mi ejercicio.** Con faja abierta, A de 12 cm da 5 vueltas y B mide 4 cm. 60 / 4 = 15 vueltas, en el mismo sentido.

#### 3. En un mismo eje, mismas vueltas

- **Lee.** A de 6 cm tiene manivela. A la derecha hay una polea doble: C gris de 5 cm por fuera y B verde de 3 cm por dentro. Cuando hago zoom veo que la faja cruza por encima del disco de C hasta llegar a B; a tamaño normal parece que abraza a C. Abajo, las etiquetas dicen «C: 5 cm  B: 3 cm», una al lado de la otra, y no se sabe cuál es cuál.
- **Juega.** Ahora C mide 2 cm y va dentro de B (en Lee era más grande que B y estaba por fuera), y las etiquetas cambian de orden: «B: 3 cm  C: 2 cm». La marca de C queda pegada al punto del centro, y la flecha verde se mezcla con la faja. La misión: que el borde de C avance 20π cm. Lo que aprendí: B y C dan las mismas vueltas, pero C avanza menos borde.
- **Predice.** Bicicleta con plato de 48 dientes y piñón de 16: el piñón da 3 vueltas y la rueda también. Marco D. La bicicleta se reconoce muy bien. El dato «33 cm de radio» no se usa, pero está bien que esté de distractor.
- **Mira.** 48 · 1 = 48. Bien.
- **La regla.** El recuadro dice «vueltas del piñón = vueltas de la rueda», con una llave «mismo eje» y debajo «L = 2π·r·n». Así armado parece que las vueltas son iguales a L. Confunde.
- **Así se resuelve y Ahora tú.** El recuadro Datos dice «dan las mismas vueltas», y con eso ya tengo la respuesta (5 y 7) sin pensar. Ahora tú: 7 vueltas (B).
- **Mi ejercicio.** Una polea de 10 cm y otra de 2 cm van en el mismo eje, y la grande da 4 vueltas. La chica también da 4, y su borde avanza 2π · 2 · 4 = 16π cm.

#### 4. Seguir el giro unión por unión

- **Lee.** El dibujo está encimado: el círculo de A se mete dentro del de C, B está dentro de C, D va al costado y hay flechas montadas unas sobre otras. No veo ninguna faja entre A y B, así que no sé cómo pasa el giro de A a B. La etiqueta «D: 3 cm» queda debajo de C y B, no debajo de D.
- **Juega.** Aquí sí se entiende mejor: hay una faja de A a B, B toca a C y C toca a D. Se elige cada unión (se tocan, faja abierta o cruzada, mismo eje). Lo que aprendí: hay que ir unión por unión y cada contacto invierte el sentido.
- **Predice.** A tiene 24 dientes y da 2 vueltas horario; pasa por B (8) y llega a C (12): 48 / 12 = 4, horario (C).
- **Mira.** Paso 1: 24 · 2 = 48 = 8 · 6. Claro.
- **La regla.** «borde: z·n o r·n igual / eje: n igual». Se entiende. El dibujo es el mismo cúmulo encimado de Lee, con faja cruzada.
- **Así se resuelve.** 40 · 6 = 240 y 240 / 12 = 20, horario.
- **Ahora tú.** 40 · 5 = 200 y 200 / 8 = 25, antihorario (A). El título de la idea en el temario es «cadena», pero ninguna pantalla muestra una cadena.
- **Mi ejercicio.** A (20 dientes, 3 vueltas horario) toca a B (30), y B toca a C (15). 60 / 15 = 4 vueltas, horario.

#### 5. La cuerda sigue al borde

- **Lee.** Veo una polea doble: una garganta naranja chica y una gris grande, sobre un soporte en V, con los bloques X e Y colgando. El texto habla de «un torno de una obra que sube baldes», pero en el dibujo no hay baldes ni obra, solo cajitas con letra. No reconocería el torno sin el texto.
- **Juega.** Dibujo chico. Y cuelga a la izquierda, así que sus cuerdas se ven casi superpuestas con la de X y el bloque Y queda justo debajo de X. La misión: que Y baje 12 cm. «Garganta de 2 cm» no me dice si es radio o ancho (en Predice aclaran que es radio). Lo que aprendí: el lado del que cuelga cambia si el bloque sube o baja.
- **Predice.** Garganta de 3 cm y de 9 cm, del mismo lado, y X sube 6 cm: Y sube 18 (B).
- **Mira.** «vueltas = 6 / 6π = 1/π». Un número de vueltas igual a 1/π me descoloca; no sé si está bien o si es un error.
- **La regla.** L / r es igual en las dos gargantas. Clara, y el dibujo con «18 cm ↑» y «6 cm ↑» ayuda.
- **Así se resuelve y Ahora tú.** El bloque se llama «B», pero el texto dice «balde». En toda la unidad, B es una polea, y aquí es un balde. Ahora tú: 2π · 3 · 4 = 24π (A). La pista de Faro, «Compara las gargantas y mira los lados», no sirve, porque hay una sola polea y una sola cuerda.
- **Mi ejercicio.** Una polea doble de 2 y 5 cm; X cuelga a la izquierda de la de 2 cm e Y a la derecha de la de 5 cm. Si X sube 4 cm, Y baja 4 · 5 / 2 = 10 cm.

#### 6. Marcas que vuelven a juntarse

- **Lee.** Dos engranajes, A de 12 dientes y B de 8, con dos puntos que se tocan en el contacto (las marcas). Se reconoce.
- **Juega.** Se elige cuántos dientes tiene B (8, 9, 10, 15, 16, 18) y se mueve «Dientes que pasaron». La misión: que las marcas vuelvan a tocarse por primera vez. Lo que aprendí: se juntan cuando el número de dientes que pasaron es múltiplo de los dos.
- **Predice.** A tiene 8 dientes y B 12; el MCM es 24, así que A da 3 vueltas (C).
- **Mira.** «8, 16, 24, 32…» aparece dos veces seguidas, en el texto y en la fórmula. Sobra una.
- **La regla.** n_A = MCM(z_A; z_B) / z_A. Clara. Pero «Con ruedas lisas, se usa el radio» no explica cómo (¿MCM de los radios?). Y en el «Vale si» aparece una «k» que nadie presentó.
- **Así se resuelve.** El MCM(12; 21) es 84, así que A da 7 vueltas.
- **Ahora tú.** El MCM(14; 30) es 210, y 210 / 14 = 15 (D).
- **Mi ejercicio.** A tiene 6 dientes y B 9; el MCM es 18. A da 3 vueltas hasta el primer encuentro y 6 hasta el segundo.

### Parte 2: tarjetas de ejemplos (lector/01 a 18)

Comprobé cada cuenta y todas las respuestas están bien.

| Tarjeta | Qué piden | ¿Tengo todo? | ¿Sigo el Resuelto? | Dibujo | Algo raro |
|---|---|---|---|---|---|
| 01 Engr. 3, «El chico mueve al grande» | Vueltas de B: 2 | Sí | Sí | Ayuda | Nada |
| 02 Engr. 8, «Tres minutos» | Vueltas de B en 3 min: 27 | Sí | Sí | Ayuda | Nada |
| 03 Engr. 14, «Vueltas y sentido» | E, 8 antihorario | Sí | Me pierdo después de «pasan 96 dientes»: nunca aparece 96 / 12 = 8; salta a comentar las opciones malas | Ayuda | Frases como «8 vueltas, en sentido horario olvida que…» usan la opción como sujeto, sin letra ni comillas; cuestan leerlas |
| 04 Faja 3, «El largo de la faja» | 20π cm | Sí | Sí | Ayuda | «circunferencia de 10 cm de ancho»: mejor «diámetro» |
| 05 Faja 8, «Ruedas que se tocan» | 6 vueltas, al revés | Sí | Sí | Ayuda | Nada |
| 06 Faja 14, «Rodillos de una imprenta» | D, 10 vueltas, al revés | Sí | Igual que la 03: falta 120 / 12 = 10 | Ayuda poco: son dos ruedas lisas, no rodillos | El enunciado no menciona la imprenta |
| 07 Eje 3, «La chica en el eje» | 7 vueltas | Sí, y Datos ya da la respuesta | Sí | Ayuda | «La chica» suena a persona; se entiende por «la polea chica» |
| 08 Eje 8, «Dos pedaladas de avance» | 240π cm | Sí | Sí | Ayuda mucho | Nada; 7,54 m está bien |
| 09 Eje 14, «La rueda de la carretilla» | C, 25 vueltas | Sí | Falta 1000π / 40π = 25 | Ayuda | Nada |
| 10 Cadena 3, «Uno grande al medio» | 4 vueltas, antihorario | Sí | Sí | Ayuda | Nada |
| 11 Cadena 8, «Faja, eje y contacto» | 8 vueltas, al revés | Sí | Sí | Las etiquetas «C: 6 cm  B: 4 cm» pegadas confunden un poco | «nB» y «nD» en texto plano, y luego n_B de color: la misma letra en dos formatos |
| 12 Cadena 14, «Un intermedio grande» | B, 24 horario | Sí | Falta 240 / 10 = 24 | Ayuda; C (10 dientes) se ve como un sol | Nada |
| 13 Cuerdas 3, «Mismo lado» | Y sube 6 cm | Sí | Sí | Ayuda | Nada |
| 14 Cuerdas 8, «Dos poleas y una faja» | Y baja 12 cm | Sí | Me cuesta «enrolla 4 / 2 de lo de X»; la línea suelta «Paso de la faja a Y.» no dice nada | Ayuda (con zoom) | Nada |
| 15 Cuerdas 14, «Ocho vueltas» | D, 8 vueltas | Sí | Falta 144π / 18π = 8 | Ayuda | **El título dice la respuesta.** El bloque se llama «B» pero es un balde |
| 16 Marcas 3, «Ruedas de 4 y 6» | 3 vueltas | Sí | Me pierdo en «A da 24π / 8π vueltas»: el 24π no se había escrito antes (decía «2π por MCM = 12») y la fórmula siguiente usa 12 / 4 | Ayuda | Dos cuentas distintas para lo mismo |
| 17 Marcas 8, «La tercera vez» | 15 vueltas | Sí | Sí | Ayuda | Nada |
| 18 Marcas 14, «La sexta vez» | A, 18 vueltas | Sí | Falta 6 · 48 = 288 y 288 / 16 = 18 | Ayuda | Nada |

- **Las que mejor se entienden:** 08 (bicicleta), 01 y 10.
- **Las que peor se entienden:** 15 (el título regala la respuesta y falta la cuenta), 03 y 16.
- **¿Suben los niveles?** En engranajes, faja, cadena y marcas, sí. En mismo eje y en cuerdas, no: la 14 (carretilla, balde) es más fácil que la 8 (bicicleta, dos poleas con faja).
- **El recuadro Datos** casi siempre ayuda, porque trae la fórmula justa. En las de mismo eje (07, y también Así se resuelve y Ahora tú de la idea 3) regala la respuesta: «dan las mismas vueltas».
- **Patrón:** todas las tarjetas de opción múltiple (03, 06, 09, 12, 15, 18) se saltan la última división y pasan a explicar las opciones malas. El alumno ve la respuesta sin la cuenta que lleva a ella.

### Lo que me trabó

- Idea 4 (cadena), Lee y La regla: dibujo encimado (A se mete dentro de C, flechas montadas, no se ve cómo A mueve a B) y la etiqueta «D: 3 cm» no está debajo de D.
- Idea 3 (mismo eje), Lee y Juega: C cambia de tamaño y de lugar (por fuera de 5 cm, por dentro de 2 cm), las etiquetas B y C cambian de orden, y en Juega la marca de C se pega al centro.
- Idea 3 (mismo eje), Lee: a tamaño normal la faja parece abrazar a C y no a B.
- Idea 3 (mismo eje), La regla: el recuadro pone «vueltas del piñón = vueltas de la rueda» encima de «L = 2π·r·n», como si fueran iguales.
- Idea 3 (mismo eje), Así se resuelve, Ahora tú y tarjeta 07: el recuadro Datos regala la respuesta.
- Idea 5 (cuerdas), Lee: el texto dice torno y baldes; el dibujo muestra cajitas X e Y.
- Idea 5 (cuerdas), Juega: las cuerdas de X e Y se superponen y el bloque Y queda debajo de X; «garganta de 2 cm» no dice si es radio.
- Idea 5 (cuerdas), Mira: «vueltas = 1/π» me descoloca.
- Idea 5 (cuerdas), Así se resuelve, Ahora tú y tarjeta 15: el balde se llama «B», la misma letra de las poleas B.
- Idea 5 (cuerdas), Ahora tú: la pista «Compara las gargantas y mira los lados» no sirve para una sola polea.
- Idea 2 (faja), La regla: el 2π de Mira desaparece en la regla sin explicación (en lo que veo).
- Idea 6 (marcas), La regla: «Con ruedas lisas, se usa el radio» no dice cómo, y la «k» del «Vale si» no se presenta.
- Idea 6 (marcas), Mira: «8, 16, 24, 32…» repetido dos veces.
- Ideas 1 a 6, Juega: el dibujo sale muy chico; dientes y marcas casi no se ven.
- Idea 1 (engranajes), Mira: z y n aparecen sin decir en el texto que son dientes y vueltas.
- Tarjeta 15 (cuerdas 14): el título «Ocho vueltas» es la respuesta.
- Tarjetas 03, 06, 09, 12, 15 y 18 (todas las 14): el Resuelto no escribe la división final (96/12, 120/12, 1000π/40π, 240/10, 144π/18π, 288/16).
- Tarjetas 03, 06, 09, 12, 15 y 18: las explicaciones de las opciones malas usan la opción como sujeto, sin letra ni comillas, y cuestan leerlas.
- Tarjeta 16 (marcas 3): «A da 24π / 8π vueltas», pero 24π no salió antes; mezcla dos cuentas.
- Tarjeta 14 (cuerdas 8): «enrolla 4 / 2 de lo de X» y la línea «Paso de la faja a Y.» confunden.
- Tarjeta 06 (faja 14): el título dice «Rodillos de una imprenta», pero ni el enunciado ni el dibujo tienen imprenta.
- Tarjeta 11 (cadena 8): «nB» y «nD» en texto plano junto a n_B de color.
- Tarjetas 09 y 15 (mismo eje y cuerdas): el nivel 14 es más fácil que el nivel 8.

## Correcciones de la ronda 1

Comprobado contra el estado de después de la auditoría y corregido con pruebas (bloque «Lector en frío, ronda 1» de
`ruedas-poleas-engranajes.test.js` y una prueba nueva en `nucleo/kit/piezas/rm-ruedas.test.js`).

**Figuras**
- **Cadena, Lee y La regla.** A se encimaba en C porque A tocaba a B, que iba en el eje de C. Ahora A va con B solo
  por faja: el control «A con B» queda en faja abierta o cruzada (ya no hay «Se tocan»; la misión se cumple igual con
  faja cruzada y eje). Lee muestra faja, contacto y contacto, con las cuatro ruedas separadas. Ruedas más grandes
  (Q 0,25) y en el mismo lugar en todos los estados (x0 fijo). Cada rótulo va bajo su rueda, en dos filas; con B en el
  eje de C, el de D va a su derecha.
- **Trenes con eje en ejemplos, «Así se resuelve» y «Ahora tú».** Cuando una rueda toca a la chica de un eje, la grande
  va detrás, con el contorno en trazos (`atras` en la pieza). Por faja se separa la polea entera del eje (la grande de la
  pareja), así nada se mete dentro de otra rueda.
- **La faja va encima de las ruedas** (pieza): si llega a la chica de una polea doble, se ve que la abraza a ella. Es la
  queja de mismo eje («parece que abraza a C»).
- **Mismo eje.** Lee y Juega usan el mismo dibujo y la misma C de partida (2 cm, por dentro de B). El radio de C va de
  2 a 6 cm: con 1 cm, la marca quedaba pegada al centro. Las ruedas son más grandes (Q 0,28). Los rótulos de un mismo eje
  salen siempre en el orden de sus letras (B, C), sea cual sea la grande. La migración de juegos guardados lleva C a 2–6.
- **Cuerdas, Juega.** El radio de la garganta de Y va de 5 a 8 cm, con la polea más grande (k 0,34): los bloques de un
  mismo lado ya no quedan uno debajo del otro. La nota de Y va hacia adentro y no se sale del dibujo. «Garganta de 2 cm
  de radio» en la consigna, la leyenda y el control.
- Ventanas de los juegos medidas otra vez (mismo eje, cadena, cuerdas). La prueba de la pieza comprueba que todo cabe.

**Textos**
- **Mismo eje, el tipo «eje».** Lo que regalaba la respuesta era el enunciado: con «B da n vueltas», la regla del eje
  en Datos ya era la respuesta. Ahora el dato es lo que avanzó el borde de B; primero se sacan sus vueltas y después el eje
  se las pasa a C. Hay distractores nuevos (divide entre πr, copia el avance). Esto alcanza a «Así se resuelve», a «Ahora
  tú» y a las tarjetas 03 y 07.
- **Mismo eje, La regla.** Dos recuadros separados: «n igual (pegadas al mismo eje)» y «L = 2π · r · n (avance del
  borde)».
- **Faja, La regla.** Dice que el 2π está en los dos lados y se va.
- **Marcas.** La regla dice cómo se hace con ruedas lisas (el MCM de los radios entre el radio de A). En el «Vale si», k
  queda presentada: «el encuentro número k (el segundo, el tercero…)». En Mira, la lista «8, 16, 24, 32…» va solo en la
  fórmula. En el tipo de ruedas lisas: «el menor es 2π por el MCM de los radios: MCM(4; 6) = 12, así que 24π cm» y «A da
  24π / 8π»; ya no se mezclan dos cuentas (tarjeta 16).
- **Engranajes, Mira.** «z es el número de dientes de una rueda, y n, las vueltas que da.»
- **Cuerdas.** Lee: «sube y baja cargas… Aquí las cargas son los bloques X e Y». En Mira, «vueltas = 1/π» se cambió por
  «2π · 3 = 6π cm por vuelta» y «18π / 6π = 3». La pista de Ahora tú ahora es «Lo que se enrolla sigue al borde de la
  garganta.», que sirve también con una sola polea. En el tipo de dos poleas dobles, «enrolla 4 / 2 de lo de X» y «Paso de
  la faja a Y» se cambiaron por «La garganta de la faja, de 4 cm, mueve 4 / 2 de lo que sube X» y «Lo que se mueve Y:»
  (tarjeta 14).
- **Faja, tarjeta 04.** «de diámetro» (decía «de ancho»).

**Tarjetas de nivel 3**
- Cada opción incorrecta va con su letra y entre comillas: «La A, «8 vueltas, en sentido horario», olvida que…». La
  división final ya estaba a la vista en la ecuación desde la auditoría (n_B = 96 / 12 = 8).
- Títulos: «Ocho vueltas», «Doce vueltas de ventaja», «Tres en fila» y «Bajar 15 cm» decían la respuesta; se cambiaron.
  «Rodillos de una imprenta» pasó a «Dos ruedas lisas que se tocan». «La chica en el eje» pasó a «La polea chica en el
  eje». Hay una prueba que impide que un título diga la respuesta.
- **Niveles.** En mismo eje, la carretilla (una división) pasó a un caso de tres poleas con faja y eje. En cuerdas, los
  dos casos de un solo pozo pasaron a una polea doble con la garganta de Y chica y a dos poleas dobles con faja cruzada.
  Una prueba impide que el nivel 3 de estas dos ideas traiga los tipos de un solo paso.

**Lo que no se cambió**
- Que el dibujo de Juega sea chico en el celular: la ventana de la auditoría (`recorte`) ya lo atacó y las ventanas
  nuevas son más ajustadas. Lo demás depende del tope de alto de la app (cuenta B).
- La idea «cadena» no muestra una cadena: el título que ve el alumno es «Seguir el giro unión por unión», y la cadena
  de verdad está en la bicicleta (mismo eje). Es un id interno.
- «Ahora tú» de faja con tres opciones más «No sé»: pasa en los casos donde dos errores dan el mismo número. Se juntan
  en una sola opción y queda el mínimo de tres opciones que pide la unidad.
- El 15 que «parece un sol» (engranajes chicos): con 10 a 15 dientes en la escala de la figura, los dientes salen así;
  el número va en el rótulo.
