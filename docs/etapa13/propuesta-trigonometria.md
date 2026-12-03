# Propuesta de ideas: «Ecuaciones trigonométricas»

`trigonometria.ecuaciones-trigonometricas` · Etapa 13 del plan de calidad, sexta y última unidad de la rama «Ángulos de
cualquier medida» (la anterior, «Funciones trigonométricas inversas», cerró con `calidad: 2` el 3 dic) · fases 1 a 5 con
criterio delegado (`docs/metodo/unidad/etapa-delegada.md`, con las lecciones de `lecciones-e10-e11.md`) · 3 dic 2026

Gerson delegó el criterio: esta propuesta es el guion de la unidad. Las dudas van como **decisiones tomadas** (sección
9), cada una con su motivo y la opción descartada. No hay ningún conflicto crítico.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e, 4f, 4h a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, etapa-delegada, lecciones-e10-e11), las
decisiones generales de las etapas 2 a 9, la propuesta, la auditoría y el informe de frío de «Funciones trigonométricas
inversas» (con su idea 1 entera en código, sus ayudas, glosario y laboratorio), las piezas `trig-fn`, `trig-ct`,
`trig-pos` y `trig-plano`, la teoría actual de esta unidad (v0.1.0, entera), su ficha del catálogo, sus plantillas
(`trig-ecuaciones` y la escena compartida `circunferencia-trig`), la investigación de ChatGPT
(`docs/investigacion/etapa13/trigonometria.ecuaciones-trigonometricas.md`, por secciones), `encargo-3/B-errores-
trigonometria.md` (BT16, BT17), `trigonometria-ideas-erroneas.md` (TR12, TR16, TR21, TR22 y la actualización del 1 dic),
el temario (unidad 15), la prueba del curso (sin ítems de esta unidad), las once preguntas de San Marcos de la unidad
(`docs/datos/admision-unmsm.csv`) y la lista de hechos ya usados en «En el mundo».

---

## Lo que pregunta la admisión

**Catálogo:** UNI, semana 13; San Marcos, tema 11. **Banco Cuzcano:** unas 117 fichas; no elementales, 38; inecuaciones,
37 (no son de este tema del catálogo); sistemas, 23; ángulos múltiples, 12; elementales, 7. Inspiran el tipo de pregunta;
no se copian.

**San Marcos, admisión 2019-I a 2027-I:** diez preguntas de la unidad. Piden la **suma de las soluciones de una vuelta**
(2022, 2026-I), el **número de soluciones en un intervalo** (2025-II, 2027-I), la **segunda solución** de una altura con
coseno (2025-I medicina), una **ecuación cuadrática en seno o coseno** (2025-II, 2026-I) y el **descarte por un
denominador** (2023-II, 2025-I). Cuatro de ellas transforman antes con identidades de arcos compuestos, múltiples o de
transformación (diferencia de cosenos, degradar, tangente de una suma, coseno triple): esas identidades son de la rama
«Identidades», que no se pide aquí; la unidad llega a la ecuación que queda después de transformar. **UNI 2017-I
(pregunta 36):** contar ceros de una función en un intervalo cerrado, con los extremos. Entra en la idea 4.

Pesa: **todas las soluciones de una vuelta** (no solo la de la calculadora), **la regla de cada función** (seno, coseno y
tangente ponen su segundo giro en lugares distintos), **el intervalo con sus extremos**, **el ángulo de adentro** (sen 2x)
y **factorizar sin dividir**.

---

## 0. Qué tiene hoy la unidad y qué se queda o sale

1. Cinco ideas (`cortes-recta`, `solucion-general`, `extremos`, `factorizar`, `sistemas`) sin misión, leyenda, aprendizaje,
   actividad, ejemplos, «En el mundo» ni datos en los ejercicios. Tienen Lee y «Así se resuelve».
2. **Punto 1:** ninguna idea abre con un objeto: todas con la circunferencia sola (`trig-plano`) o con ejes.
3. **Colores contra la rama:** θ y α naranja, k turquesa, c verde, n carmín. La rama decidió: ángulos carmín, lo vertical
   (sen, tan) naranja y lo horizontal (cos) turquesa.
4. Los ejercicios no traen `datos`; «Ahora tú» no llega a nivel de examen (no hay suma de soluciones, ni ángulo doble, ni
   cuadráticas).
5. La práctica `trig-ecuaciones` usa identidades que la unidad no enseña (suma a producto, degradar, tangente de la suma,
   coseno triple).

**Se queda:** los `id` `cortes-recta`, `solucion-general`, `extremos` y `factorizar`; las tres mesas del laboratorio con
sus `id` y la mayoría de sus retos; la historia (Viète y Van Roomen). **Sale:** la idea `sistemas` (lo que tenía, dos
condiciones a la vez sobre el mismo ángulo, pasa a nivel de examen de las ideas 2 y 4; los sistemas de dos incógnitas
piden transformaciones de la rama «Identidades»). **Entran** `coseno-tangente` y `argumento`.

---

## 1. Las ideas, en orden

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `cortes-recta` | Seno: una altura, dos giros | En [0°; 360°⟩, sen x = u tiene dos soluciones, α y 180° − α, si −1 < u < 1; una si u = ±1; ninguna si \|u\| > 1. |
| 2 | `coseno-tangente` (nueva) | Coseno y tangente: el otro giro | cos x = u da α y 360° − α; tan x = u da α y α + 180°, para cualquier u. Cada función pone su segundo giro en otro lugar. |
| 3 | `solucion-general` | Todas las vueltas: solución general | Sumar vueltas enteras da más soluciones: x = 180°k + (−1)ᵏα, x = 360°k ± α y x = 180°k + α, con k entero. |
| 4 | `extremos` | Las soluciones de un intervalo | Se dan valores enteros a k y se guardan los x del intervalo; un extremo con corchete entra si cumple, uno con ⟨ ⟩ no. |
| 5 | `argumento` (nueva) | El ángulo de adentro: sen 2x | Si la función recibe 2x, se resuelve para 2x con su solución general y se despeja x en todo: el salto también se divide. |
| 6 | `factorizar` | Factorizar sin dividir | Un producto vale 0 si un factor vale 0; no se divide entre sen x; de una cuadrática en sen x se descartan valores fuera de [−1; 1]. |

**Por qué este orden.** La 1 hace la pregunta de fondo (una altura, ¿cuántos giros de una vuelta?) con el seno; la 2 la
transfiere al coseno y a la tangente, cada uno con su segundo giro; la 3 suma vueltas y escribe la familia completa; la 4
la recorta a un intervalo (lo que más pide el examen: cuántas y cuánto suman); la 5 resuelve con el ángulo de adentro; la
6 lleva una ecuación más larga a varias elementales.

**Lo que se da por sabido** (`requiere`: Funciones trigonométricas inversas e Identidades fundamentales; esta última ya
estaba): grados y radianes, la C.T., los valores notables, los signos por cuadrante, arcsen, arccos y arctan con sus
ramas, sen²x + cos²x = 1 y tan x = sen x / cos x, el periodo de y = sen Bx (Funciones trigonométricas, idea 3), los
intervalos [a; b] y ⟨a; b⟩ y la ecuación cuadrática.
**Lo que no entra:** identidades de arcos compuestos, múltiples y de transformación (sen 2x = 2 sen x cos x, suma a
producto, degradar) y las inecuaciones; los sistemas de dos incógnitas.

---

## 2. Objeto de la primera pantalla (piezas de la rama, dibujos de prueba)

Se reusan las piezas de la rama sin cambiarlas: `trig-pos` (la rueda de bicicleta volteada, con su válvula), `trig-ct`
(la lámpara de dos haces frente a la pared) y `trig-fn` (la rueda de bicicleta con piñón y plato, o la rueda de la
fortuna, junto a su gráfica). No hace falta pieza nueva.

| Idea | Objeto | Qué mide del objeto |
| --- | --- | --- |
| 1 | La rueda trasera de una bicicleta volteada en el taller, con su válvula P y una cinta horizontal en la pared | La altura de P sobre el eje (sen x) |
| 2 | La misma rueda con una cinta vertical; la lámpara de dos haces en Predice y Mira | El avance de P (cos x); la mancha en la pared (tan x) |
| 3 | La rueda junto a la gráfica de su altura en varias vueltas (`trig-fn`, bici) | Las vueltas: la altura se repite |
| 4 | La rueda de la fortuna junto a su gráfica, con el tramo [0°; b] pintado (`trig-fn`, rueda) | Cuántas veces pasa la canastilla por una altura |
| 5 | La bicicleta con plato y piñón: la rueda da 2 vueltas por cada vuelta del pedal (`trig-fn`, bici con B = 2) | La altura de la válvula, sen 2x, con x el pedal |
| 6 | La rueda volteada con dos cintas: la del eje y una vertical que se mueve | Los dos factores de sen x · (cos x − c) = 0 |

## 3. Misión de «Juega»

| Idea | Control | Misión | Se cumple con |
| --- | --- | --- | --- |
| 1 | x de 0° a 345°, de 15° en 15°; cinta a 1/2 | Haz que la válvula toque la cinta con un giro mayor que 90° | 150° |
| 2 | x de 0° a 345°; cinta vertical a 1/2 del eje | Haz que la válvula toque la cinta con un giro mayor que 180° | 300° |
| 3 | x de −360° a 720°; cinta a 1/2 | Haz que la válvula toque la cinta con un giro negativo | −210° o −330° |
| 4 | final b del tramo [0°; b], de 30° a 720°; altura 1/2 | Deja exactamente tres soluciones en el tramo, con el menor b posible | 390° |
| 5 | pedal x de 0° a 345°; rueda a 2x; cinta a 1/2 | Haz que la válvula toque la cinta con el pedal pasado de 180° | 195° o 255° |
| 6 | c de −1,5 a 1,5, de 0,25 en 0,25 | Sin salir de −1 a 1, deja la ecuación con solo dos soluciones | c = 1 o c = −1 |

## 4. La predicción de cada idea

Ninguna se ve en el juego.

| Idea | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | La cinta baja a 1/2 debajo del eje. ¿Qué giros de una vuelta la tocan? | 210° y 330° | 30° y 150° (TR12); solo 210° (TR22); −30° y 210° (ECU-FUERA, hip.) |
| 2 | Con x = 30°, la mancha queda a √3/3 m del centro de la pared. ¿Qué otro giro de una vuelta la deja ahí? | 210° | 150° y 330° (ECU-PATRON, hip.: la regla del seno o la del coseno); ninguno (TR22) |
| 3 | cos 60° = 1/2. ¿Qué lista tiene solo soluciones de cos x = 1/2? | 60°, 300° y 420° | 60°, 120° y 420° (ECU-PATRON); 60°, 240° y 420° (ECU-PATRON); 60°, 300° y 480° (ECU-MEDIA-VUELTA, hip.) |
| 4 | ¿Cuántas soluciones tiene sen x = 0 en [0°; 720°]? | 5 | 4 (BORD, hip.); 2 (ECU-UNA-VUELTA); 6 (ECU-REPITE, hip.) |
| 5 | Con otro piñón la rueda da 3 vueltas por vuelta del pedal. En una vuelta del pedal, ¿cuántas veces toca la válvula la cinta a 1/2? | 6 | 2 (DESP, hip.); 3 (TR22); 4 (copia el juego) |
| 6 | Alguien divide 2 sen²x = sen x entre sen x y halla 30° y 150°. ¿Cuántas soluciones hay en [0°; 360°⟩? | 4 | 2 (TR21); 3 (ECU-CERO-UNA, hip.); 5 (BORD) |

## 5. Tabla de letras (va también en el campo `letras`)

| Letra | Significado en toda la unidad |
| --- | --- |
| x | el ángulo que se busca: el giro de la válvula o de la canastilla (como en el examen) |
| α | el valor principal: el ángulo que devuelve arcsen, arccos o arctan |
| u | el valor que debe tomar la razón (sen x = u) |
| k | un número entero que cuenta vueltas (o medias vueltas) |
| a, b | los extremos de un intervalo [a; b] |
| c | el número del segundo factor en sen x · (cos x − c) = 0 (idea 6) |
| t | el valor de sen x o de cos x al cambiar de variable (idea 6) |
| P | la válvula de la rueda |

En la rama, x fue la entrada de una función (Funciones trigonométricas) y θ el giro (Inversas); aquí la incógnita se llama
x, como en el examen. k es el entero que la propuesta anterior reservó para esta unidad.

## 6. Mapa de colores (§5b, la regla de la rama)

| Color | Magnitud |
| --- | --- |
| carmín (h) | x, el ángulo que se busca, sus marcas en el eje, el intervalo pintado (es un tramo de x) y la respuesta si es un ángulo |
| naranja (o) | lo vertical: el valor de sen y tan (la altura, la mancha), la cinta horizontal y u cuando entra en sen o tan |
| turquesa (i) | lo horizontal: el valor de cos (el avance), la cinta vertical, c y u cuando entra en cos |
| violeta (f) | α, el valor principal (es un punto de la rama de la inversa, como el giro Q de la unidad anterior) |
| tinta | k, a y b como números, t, ejes, objetos y los conteos (cuántas soluciones), en negrita |

Verde: no se usa. Si una ecuación junta seno y coseno, u va en tinta.

## 7. Práctica y datos del mundo

**Práctica:** `plantillas/trig-ecuaciones/` se rehace (solo servía a esta unidad): generador con `TIPOS_POR_IDEA` (18
tipos, tres por idea, del nivel 1 al de examen), `casos.json` verificado con un script aparte que no usa el generador y
`papel.json` con datos. La escena `circunferencia-trig` va a «Más mesas del tema» (`rehacer`) también aquí.

**«En el mundo»** (hechos nuevos, fuera de la lista de usados):
1. La declinación del Sol sigue casi un seno a lo largo del año, entre −23,44° y 23,44°: cada declinación intermedia se
   repite dos días al año; las de los solsticios, uno; más allá, ninguno (Cooper, *Solar Energy*, 1969; Duffie y Beckman).
2. Un brazo robot de dos tramos llega al mismo punto con el codo arriba o con el codo abajo: el ángulo del codo sale de un
   coseno, y cos x = u da α y −α (Craig, *Introduction to Robotics*, cap. 4).
3. Las ventanas para viajar a Marte se abren cada unos 26 meses: el ángulo entre la Tierra y Marte vuelve al mismo valor
   cada 780 días, una «vuelta» más (NASA, Mars Exploration).
4. Algunos años tienen 13 lunas llenas: la luna llena se repite cada 29,53 días, y en 365 días caben 12 o 13 según dónde
   cae la primera (NASA Science, «Blue Moon»).
5. En el Perú la corriente es de 60 Hz: un motor de 2 polos gira a 3600 rpm y uno de 4 polos a 1800 rpm, porque su campo
   recibe el doble del ángulo de giro (velocidad de sincronismo 120 f/p; NEMA MG 1).
6. La luz de un CD se abre en pocos colores a cada lado: d · sen θ = m · λ, y los órdenes m con m · λ / d > 1 no tienen
   ángulo (paso de pista de 1,6 μm, ECMA-130; DVD, 0,74 μm, ECMA-267).

## 8. Riesgos de orden con otras unidades

- No usa identidades de arcos múltiples: sen 2x se resuelve como sen de un ángulo (2x), nunca como 2 sen x cos x.
- Usa sen²x + cos²x = 1 y tan x = sen x / cos x (Identidades fundamentales, ya en `requiere`) solo en la idea 6, dados en
  los datos.
- Usa arcsen, arccos y arctan con sus ramas (la unidad anterior): por eso entra en `requiere`.
- El periodo de sen 2x ya se vio en Funciones trigonométricas (idea 3): la idea 5 no lo vuelve a preguntar; pregunta
  cuántas soluciones hay en una vuelta y cómo se despeja x.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, con `coseno-tangente` y `argumento` nuevas; sale `sistemas`.** Motivo: el banco y San Marcos piden suma y
   número de soluciones, ángulo doble y cuadráticas; los sistemas de dos incógnitas piden transformaciones (rama
   «Identidades»). Lo que tenía la idea vieja (dos condiciones a la vez) queda como nivel de examen de las ideas 2 y 4, y
   la ficha conserva el tema «Sistemas» en la idea 4. Descartado: una séptima idea de sistemas.
2. **Grados en las ideas 1 y 2; las dos medidas desde la 3; radianes en los ejercicios de examen de las ideas 3 a 6.**
   Los juegos van en grados (la app no rotula un control con dos unidades) y la lectura dice el equivalente en radianes.
   Cada pantalla dice su unidad. Descartado: todo en radianes desde la idea 1 (la rueda en grados se lee mejor).
3. **La forma compacta de la academia, x = 180°k + (−1)ᵏα, entra junto a las dos familias.** Motivo: es la que traen las
   alternativas del examen; las dos familias son las que se entienden en la rueda. La regla muestra las dos y dice que
   son lo mismo. Descartado: solo las familias.
4. **α en violeta** (el valor principal es un punto de la rama de la inversa) y **x en carmín**, para que dos ángulos de la
   misma ecuación no compartan color. El intervalo pintado va en carmín tenue: es un tramo de x.
5. **Notación de intervalos de la rama:** [a; b], ⟨a; b⟩ y [0°; 360°⟩ para una vuelta, con punto y coma.
6. **Piezas sin cambios** (`trig-pos` bici, `trig-ct` pared, `trig-fn` bici y rueda). Descartado: una pieza nueva.
7. **`trig-ecuaciones` se rehace por idea** (18 tipos). Salen los tipos con identidades que la unidad no enseña (suma a
   producto, degradar, tangente compuesta, coseno triple, la señal de temperatura con dos ondas).
8. **Errores:** TR12 y TR21 (parciales), TR22 (parcial, por BT16), TR16 (parcial, solo para «sen 2x = 2 sen x» en la
   idea 5); hipótesis nuevas: ECU-FUERA (deja el valor de la calculadora fuera del intervalo), ECU-PATRON (usa la regla
   del segundo giro de otra función), ECU-MEDIA-VUELTA, ECU-UNA-VUELTA, ECU-REPITE (cuenta dos veces un ángulo),
   ECU-CERO-UNA (sen x = 0 da solo 0°), DESP (divide el ángulo pero no el salto), BORD (extremos), ECU-RANGO (acepta un
   seno fuera de [−1; 1]) y ECU-SIEMPRE-DOS; los códigos de la investigación de ChatGPT (UNIA, DESP, CANC…) se reusan
   solo donde coinciden y quedan como hipótesis.
9. **Prueba del curso, a la reserva:** `tri-26` (cuántas soluciones tiene una cuadrática en seno en [0; 2π⟩, con una raíz
   que se descarta) y `tri-27` (suma de las soluciones de una vuelta). Ningún generador ni ejemplo los repite.
10. **Historia:** se queda la de Viète y Van Roomen (MacTutor).
11. **«En el mundo» de la idea 5, el motor:** el 60 Hz del Perú ya está en Funciones trigonométricas (los focos); aquí el
    hecho es otro (la velocidad del motor según sus polos). Si Gerson lo ve repetido, el reemplazo es la rueda de un
    reloj de engranajes.

---

## 10. Estado al cerrar la escritura (3 dic)

- **Teoría** (`contenido/teoria/trigonometria/ecuaciones-trigonometricas.js`, v0.2.0): seis ideas con Lee (con su objeto),
  juego con misión y leyenda, predicción con datos, Mira, regla con dibujo, «En el mundo», «Así se resuelve» y «Ahora tú» de
  tres tipos (del nivel 1 al de examen, con datos), y 15 ejemplos por idea (los de nivel 3 con alternativas; la letra
  correcta repartida entre A y E). Glosario de 15 términos con `simple` y tres ejemplos (de 1 a 3 por idea, todos nuevos en
  el curso); tabla `letras`; laboratorio de tres mesas con sus `id` y la mayoría de sus retos. No declara `calidad: 2`; con
  la marca simulada y 200 semillas, el validador no da faltas. `ecuaciones-ancho.js`: todo cabe a 390 px.
- **Piezas:** ninguna nueva (`trig-pos`, `trig-ct`, `trig-fn` sin cambios).
- **Práctica** `plantillas/trig-ecuaciones/` rehecha: 18 tipos, tres por idea; 36 casos verificados con un script que no
  usa el generador (barrido de 0,05°); papel de 8 problemas con datos, generado. `circunferencia-trig` pasa a «Más mesas del
  tema» (`rehacer`) también aquí.
- **Prueba del curso:** `tri-26` (un producto que vale cero) y `tri-27` (suma de soluciones con tangente) a la reserva, con su
  verificador en `catalogo/pruebas/verificar.js` y sus errores en el diccionario del curso. Ningún ejemplo, «Ahora tú», «Así se
  resuelve» ni la práctica los repite (prueba propia).
- **Avance:** la unidad entra en `REHECHAS_E6` (`prediccionET`, `estudiadaET`) con su prueba.
- **Catálogo:** `requiere` pasa a Funciones trigonométricas inversas e Identidades fundamentales.
- **Cuentas rehechas aparte:** la prueba propia (`ecuaciones-trigonometricas.test.js`) lee el texto que ve el alumno con un
  evaluador propio que resuelve cada ecuación por barrido de 0,25° y compara cada familia con ese barrido: las respuestas de
  los 90 ejemplos, cada alternativa incorrecta de nivel 3 recalculada desde su error (tabla `DISTRACTORES`, con la
  explicación que la nombra), «Ahora tú» en 400 semillas por idea (la correcta y ninguna otra), «Así se resuelve» y las
  igualdades de ejemplos, Mira y regla. Encontró dos alternativas equivalentes a la correcta (180°k ± 120° frente a
  180°k ± 60°; 60°k + (−1)ᵏ · 45° frente a 60°k + (−1)ᵏ · 15° para sen 3x = √2/2) y se cambiaron.

**Decidido al escribir (Gerson revisa después):** la decisión 9 cambió: `tri-26` es un producto que vale cero (la
cuadrática en seno dejaba la respuesta escrita en el enunciado: su coeficiente 2). Las reglas de las ideas 3 y 5 dibujan
los cortes sin rótulos (con seis o cuatro cortes juntos el rótulo se corría a otro punto); los valores van en la ecuación.

## 11. Cierre delegado (3 dic): lo que cambió

Auditoría en `rutinas/auditoria/trigonometria.ecuaciones-trigonometricas.md` y lector en frío en
`rutinas/frio/trigonometria.ecuaciones-trigonometricas.md`.
- **Decisión 11 cambió:** «En el mundo» de la idea 5 es el reloj (las agujas se juntan cuando 11x = 360°k: 22 veces al
  día). El motor repetía la corriente de 60 Hz de «Funciones trigonométricas». Gerson revisa.
- **Decisión 3, completada:** Mira de la idea 3 presenta la forma compacta con su nombre, explica (−1)ᵏ y la prueba con
  k = 0, 1 y 2; la regla la repite con k = 1 y 2; entró al glosario.
- **Datos:** con u negativo va la regla del signo, y con 0 o ±1, el valor en el eje, en la teoría y en `trig-ecuaciones`.
  Datos ya no dice el método («se resuelve para 2x…»).
- **Hecho 6** (CD): habla solo de la luz roja; la azul tiene tercer orden.
