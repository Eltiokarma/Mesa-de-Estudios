# Propuesta de ideas: «Circunferencia trigonométrica»

`trigonometria.circunferencia-trigonometrica` · Etapa 10 del plan de calidad, tercera unidad de la rama «Ángulos de
cualquier medida» (las dos anteriores, «Ángulos en posición normal» y «Reducción al primer cuadrante», tienen
`calidad: 2`) · fases 1 a 5 con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`) · 1 dic 2026

Gerson delegó el criterio: esta propuesta es el guion de la unidad y se usa para escribirla. Las dudas van como
**decisiones tomadas** (sección 9), cada una con su motivo y la opción descartada. No hay ningún conflicto crítico.

**Estado (1 dic, fases 1 a 5 hechas):** ver la sección 10, al final.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4, 4e, 4f, 4h a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador y etapa-delegada), las decisiones de
`docs/etapa2/` a `docs/etapa9/`, `docs/etapa5/propuesta-trigonometria.md` (modelo de formato: títulos y una idea por
sección), la unidad modelo `reduccion-al-primer-cuadrante.js` (mapa, la idea 2 entera en código con sus ayudas, un ejemplo
de nivel 1 y uno de nivel 3, «En el mundo» de la idea 1, el bloque `junto`), su auditoría y su lector en frío, la pieza
`trig-pos` y su prueba, la pieza `trig-plano`, la teoría actual de esta unidad (v0.1.0, entera), su ficha en
`catalogo/cursos/trigonometria.json`, sus dos plantillas (`circunferencia-trig`, escena compartida, y `trig-extremos`),
la práctica modelo `trig-reduccion` (generador, prueba, casos y papel), `docs/investigacion/trigonometria-ideas-erroneas.md`
(catálogo, «Actualización 1 dic 2026» y «Mesa er-rehacer»), `docs/investigacion/encargo-3/B-errores-trigonometria.md`
(fichas 06 a 09, 13 y fuentes), `docs/temario-completo.md` (unidad 8), la prueba del curso (`catalogo/pruebas/trigonometria.json`),
las cinco preguntas de San Marcos de `docs/datos/admision-unmsm.csv`, el glosario del curso y, para no repetir ni
adelantar, los mapas de «Ángulos en posición normal», «Reducción», «Funciones trigonométricas» e «Identidades
fundamentales», y la lista de hechos ya usados en «En el mundo».

---

## Lo que pregunta la admisión

**Catálogo:** UNI, semanas 5 y 6; San Marcos, temas 13 y 14. **Banco Cuzcano:** unas 84 fichas. Subtemas con más fichas:
**áreas en la circunferencia trigonométrica (35)**, rango y extremos (20), variación de las líneas por cuadrante (15) y
líneas trigonométricas como segmentos (14) (`docs/temario-completo.md`). Son de academia: inspiran el tipo de pregunta, no
se copian.

**San Marcos, admisión real 2019-I a 2027-I:** cinco preguntas clasificadas en esta unidad.

| Periodo (examen) | Qué piden | Idea donde cae |
| --- | --- | --- |
| 2023-I (23 oct 2022, n.º 39) | El intervalo de una expresión con coseno cuando el ángulo recorre un cuadrante. Trampa: extremos invertidos o signo cambiado al multiplicar por un negativo | 5, nivel examen |
| 2025-I (6 oct 2024, áreas B y C, n.º 45) | El área de una región de la C.T. con un arco del tercer cuadrante. Trampa: signos de seno y coseno sin ajustar al cuadrante | 6 |
| 2025-I (12 oct 2024, área A, n.º 41) | El área de un triángulo con vértices en la C.T. en función del arco. Trampa: el área sin el signo negativo que exige el cuadrante | 6 |
| 2025-II (9 mar 2025, Medicina, n.º 42) | Una expresión con arcos de sentido horario y antihorario que terminan en el mismo punto. Trampa: la tangente positiva en el II | 1, nivel examen (y 3) |
| 2026-I (11 oct 2025, área A, n.º 42) | El valor de una expresión cuando la secante alcanza su máximo en un intervalo. Trampa: tomar el máximo del valor absoluto | 5, nivel examen (usa la 4) |

Pesa **leer una línea como número con signo y como largo sin signo**, según lo que se pida: el signo para comparar y
acotar (variación, rango), el largo para medir áreas. Las dos trampas de San Marcos son el mismo error visto de los dos
lados (TR12).

---

## 0. Qué tiene hoy la unidad y qué se queda o sale

1. **Cinco ideas** (`arcos-reales`, `lineas-seno-coseno`, `lineas-tangente-cotangente`, `lineas-secante-cosecante`,
   `variacion-cuadrantes`) sin Lee, misión, leyenda, aprendizaje, ejemplos, «Así se resuelve», «En el mundo» ni datos.
   La base sirve: el número real como arco enrollado desde A, las seis líneas como segmentos con signo, la recta
   tangente que corta los ejes en sec y csc, la variación leída al entrar y al salir de un cuadrante.
2. **Punto 1: ningún objeto en la primera pantalla.** Las cinco abren con el plano `trig-plano`.
3. **Punto 2: ninguna misión.** Las consignas describen el control («Elige un número real t…»).
4. **Punto 7: lecturas con «·»** que encadenan igualdades («sen θ = 0,87 · cos θ = 0,5»).
5. **Colores contra §5b:** θ y t en naranja (en la rama los ángulos van en carmín), el seno en carmín (el color de los
   ángulos), tangente y cotangente en verde junto al naranja (0,010 en protanopía).
6. **Falta lo que más pregunta el examen:** las áreas en la C.T. (35 fichas y dos de San Marcos) y el rango de una
   expresión cuando el arco recorre un cuadrante (San Marcos 2023-I y 2026-I).
7. **La predicción de la idea 1 se ve en el dibujo:** el juego y la figura de Predice traen las marcas 1 a 6 sobre el
   borde, y la marca 4 cae en el III, que es la respuesta.
8. **Ningún ejercicio trae `datos`; «Así se resuelve» no existe y «Ahora tú» no llega a nivel de examen.**

**Se queda:** los cinco `id` de idea, la predicción de las ideas 1 a 5 (con otro objeto y sin las marcas que delatan la
de la idea 1), la opción TR13 de la idea 2 (mesa er-rehacer, 1 dic), las tres mesas del laboratorio con sus `id`, la
historia (Regiomontanus, con fuente) y los términos del glosario.

**Sale o cambia:** los títulos de las ideas 1 y 5, los colores, el plano abstracto de la primera pantalla (cada idea
tiene su objeto), las marcas 4 a 6 del borde en la idea 1, `trig-extremos` (decisión 10). **Entra** una idea nueva,
`areas-ct`, y el rango de una expresión dentro de la idea 5.

---

## 1. Las ideas, en orden

Seis ideas. Cinco conservan su `id`; la sexta es nueva. No hace falta partir la unidad.

| # | `id` | Título (≤ 6 palabras) | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `arcos-reales` | Cada número real es un arco | En la C.T., cada número real t es un arco desde A, antihorario si es positivo; su cuadrante sale de compararlo con π/2, π, 3π/2 y 2π. |
| 2 | `lineas-seno-coseno` | Seno y coseno con signo | El extremo del arco θ es P(cos θ, sen θ): seno y coseno son la ordenada y la abscisa de P, valen entre −1 y 1 y se comparan con su signo. |
| 3 | `lineas-tangente-cotangente` | Tangente y cotangente: dos rectas | tan θ es la ordenada del corte de OP con la recta x = 1, y cot θ la abscisa del corte con y = 1; las dos llevan signo y no tienen tope. |
| 4 | `lineas-secante-cosecante` | Secante y cosecante: los cortes | La recta que toca la C.T. en P corta el eje x en sec θ y el eje y en csc θ; esos cortes nunca caen dentro: valen −1 o menos, o 1 o más. |
| 5 | `variacion-cuadrantes` | Cómo varía cada línea | En cada cuadrante, cada línea crece o decrece entre su valor al entrar y al salir; con eso se acota una expresión, invirtiendo el orden al multiplicar por un negativo. |
| 6 | `areas-ct` (nueva) | Áreas en la circunferencia | Un área se calcula con largos: el largo de una línea es su valor sin signo, así que con P debajo del eje x la altura mide −sen θ. |

**Por qué va cada una en su lugar y qué da por sabido**

1. **El número real como arco.** Va primero porque todas las demás ubican el extremo P de un arco. Da por sabido el
   radián (`angulo-trigonometrico`: π rad = 180°) y los cuadrantes (`angulos-en-posicion-normal`). Su nivel de examen
   son los arcos negativos o de varias vueltas, y dos arcos de sentidos contrarios que terminan en el mismo punto (San
   Marcos 2025-II). Las coordenadas de P no se dicen aquí: son la predicción de nadie, pero son la regla de la idea 2.
2. **Seno y coseno.** El alumno los trae como y/r y x/r (`angulos-en-posicion-normal`); con r = 1 son las coordenadas.
   Lo nuevo es compararlos como números con signo (TR12) y con t real (sen 2 contra sen 3: TR3) en el nivel de examen.
3. **Tangente y cotangente.** Después de seno y coseno porque el corte T sale de prolongar OP. La regla dice cuándo no
   existen (OP paralela a la recta).
4. **Secante y cosecante.** Después de la 3: también es un corte con una recta, pero ahora la recta es la que toca la
   C.T. en P. Usa la recíproca (`razones-trigonometricas-agudas`) y el ángulo recto entre radio y tangente (Lee lo dice).
5. **Variación y rango.** Necesita las cuatro líneas anteriores. Su nivel de examen es el intervalo de a · f(θ) + b con θ
   en un cuadrante (San Marcos 2023-I) y el máximo de la secante en un tramo (San Marcos 2026-I).
6. **Áreas.** Al final porque usa todas las líneas como largos, que es lo contrario de las ideas 2 a 5 (allí importa el
   signo). Da por sabido el área del triángulo (base por altura entre 2, va en Lee y en los datos).

**Lo que no entra:** las gráficas de y = sen x y el periodo (`funciones-trigonometricas`), sen² + cos² = 1 y las
identidades (`identidades-fundamentales`), el máximo de a sen x + b cos x (arcos compuestos), las inversas.

---

## 2. Objeto de la primera pantalla

Todos son dibujos de prueba (`data-prueba`), en una pieza nueva `trig-ct` que pone el objeto detrás del plano de
`trig-pos` (decisión 3). Cada uno hace que el radio 1 sea algo que se ve.

| Idea | Objeto | Qué es el radio 1 y qué es P |
| --- | --- | --- |
| 1 | Un carrete de hilo visto de frente | El radio del carrete, 1 cm; P es donde termina el hilo enrollado desde A |
| 2 | El pedal de una bicicleta y su plato | La biela; P es el pedal: su altura y su avance respecto del eje |
| 3 | Una lámpara de dos haces en el centro de un cuarto, vista desde arriba | La distancia a la pared, 1 m; T es la mancha de luz en la pared de la derecha |
| 4 | La pileta redonda de una plaza en el cruce de dos calles | El radio de la pileta; la vereda recta que la roza en P cruza las calles en M y N |
| 5 | Un aerogenerador | El largo de un aspa; P es su punta |
| 6 | Una ventana redonda con un vidrio de color triangular | El radio de la ventana, 1 m; el vidrio es el triángulo OAP |

---

## 3. Misión de «Juega» (meta que el motor comprueba)

| Idea | Control | Misión | Se cumple con |
| --- | --- | --- | --- |
| 1 | t de −3 a 3, de 0,5 en 0,5 | Busca el t positivo más largo que todavía termine en el cuadrante I | t = 1,5 (π/2 ≈ 1,57) |
| 2 | θ de 0° a 360°, de 15° en 15° | Lleva el pedal al punto más bajo de su vuelta | θ = 270° (sen θ = −1) |
| 3 | θ de 0° a 360°, de 15° en 15° | Haz que la luz marque T un metro debajo de A | θ = 135° o 315° (tan θ = −1) |
| 4 | θ de 0° a 360°, de 15° en 15° | Haz que la vereda cruce la calle horizontal 2 a la izquierda de O | θ = 120° o 240° (sec θ = −2) |
| 5 | cuadrante y línea (seno o coseno) | Encuentra el cuadrante donde seno y coseno crecen los dos | el IV |
| 6 | θ de 0° a 180°, de 15° en 15° | Deja el vidrio con un área de 1/4 m² | θ = 30° o 150° |

---

## 4. La predicción de cada idea

Ninguna se ve en el juego: el control no llega al caso, o la línea preguntada no está en el juego.

| Idea | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | t = 4 desde A, antihorario: ¿en qué cuadrante termina? | III | IV, «4 es el cuarto» (TRCT-CUADRANTE, hipótesis); I, «4 es un giro pequeño» (TR3); II (TRCT-CUADRANTE) |
| 2 | ¿Cuál es mayor: cos 100° o cos 170°? | cos 100° | cos 170°, «su línea es más larga» (TR12); cos 170°, «el ángulo es mayor» (TR10); «no se sabe sin una tabla» (TR13) |
| 3 | La luz en la pared del fondo (y = 1) con θ = 120°: ¿dónde da? | A la izquierda de B | A la derecha de B (TR12); no llega a esa pared (TRPN-TAN-CERO); en la pared de la izquierda (TR11) |
| 4 | ¿Existe un θ con sec θ = 0,5? | No | Sí, θ = 60° (REC-INVERSA: el cociente al revés, cos 60° = 0,5); sí, un θ cerca de 90° (TRCT-RANGO, hipótesis) |
| 5 | En el II, ¿cómo varía tan θ? | Crece, de −∞ a 0 | Decrece, su línea se acorta (TR12); decrece, como el seno (TRCT-COPIA); decrece de 0 a −∞ (TRCT-SENTIDO) |
| 6 | P en 210°: ¿cuánto mide el área del vidrio OAP? | 1/4 m² | −1/4 m² (TR12 al revés: el valor con signo como largo; es la trampa de San Marcos 2025-I); √3/4 m² (TR11: la altura con el coseno); 1/2 m² (TRCT-AREA-MITAD, hipótesis: olvida dividir entre 2) |

---

## 5. Tabla de letras y símbolos (va también en el campo `letras`)

| Letra | Significado en toda la unidad |
| --- | --- |
| θ | el arco o ángulo, en grados o en radianes |
| t | un número real: el largo de un arco desde A (idea 1; en las demás, t es un θ en radianes) |
| O | el centro de la C.T., en el origen |
| A, B, A′, B′ | los cortes de la C.T. con los ejes: (1, 0), (0, 1), (−1, 0), (0, −1); A es el origen de arcos |
| P | el extremo del arco θ |
| x, y | la abscisa y la ordenada de P |
| T | el corte de la recta OP con la recta x = 1 |
| Q | el corte de la recta OP con la recta y = 1 |
| M, N | los cortes de la recta que toca la C.T. en P con el eje x y con el eje y |
| n | un número entero de vueltas |
| ⟨a; b⟩ | los números entre a y b, sin a ni b (intervalo abierto) |

Fuera a propósito: S, C y R (en «Ángulo trigonométrico» son los números de grados y radianes) y r (aquí el radio es 1).
El área se escribe con la palabra («Área de OAP»), no con una letra.

---

## 6. Mapa de colores (§5b: un color fijo por magnitud en la unidad)

| Color | Magnitud |
| --- | --- |
| carmín (h) | θ y t, con su arco desde A |
| naranja (o) | lo que se mide en vertical: sen θ (ordenada de P), tan θ (ordenada de T) y csc θ (ordenada de N) |
| turquesa (i) | lo que se mide en horizontal: cos θ (abscisa de P), cot θ (abscisa de Q) y sec θ (abscisa de M) |
| violeta (f) | lo que se pide en la idea 6, el área, y su resultado |
| tinta | ejes, C.T., objetos, rectas auxiliares, el signo y el cuadrante, y el valor de una razón en una respuesta (en negrita) |

El verde no se usa (junto al naranja no se distingue en protanopía y junto al carmín, en deuteranopía). Dos líneas del
mismo color nunca van solas en un dibujo: en las ideas 2 a 4 cada dibujo tiene una vertical y una horizontal; donde un
ejercicio de la idea 6 junta dos verticales (sen y tan), cada una lleva su nombre escrito (decisión 6).

---

## 7. Práctica y datos del mundo

### 7a. Qué existe y qué falta

- `circunferencia-trig` (escena compartida por cinco unidades, `rehacer` en dos): no tiene ningún problema de esta
  unidad en su papel. Va a «Más mesas del tema» con `rehacer` también aquí.
- `trig-extremos` (generador compartido con Funciones e Identidades): sus tipos son a sen x + b cos x, cuadráticas en
  seno y racionales; necesitan identidades y arcos compuestos, y su papel no dice de qué unidad es cada problema. Sale de
  esta unidad (decisión 10).
- **Nueva:** `plantillas/trig-ct/`, un generador por idea con `TIPOS_POR_IDEA` (18 tipos, tres por idea, del nivel 1 al
  de examen), `casos.json` verificado con un script aparte, `papel.json` con datos y su prueba.

### 7b. Datos del mundo

Los objetos son de todos los días, con medidas creíbles (carrete de 1 cm de radio, biela de unos 17 cm, ventana de 1 m de
radio). Los hechos de «En el mundo» llevan fuente y no repiten ninguno de la lista de hechos usados:

1. Las calculadoras quitan vueltas de 2π antes de hallar un seno; el seno de la instrucción x87 de Intel salía mal cerca
   de los múltiplos de π (B. Dawson, 2014; Intel lo reconoció).
2. Galileo vio en 1610 las lunas de Júpiter en una recta, yendo y viniendo: de canto solo se ve la abscisa de cada luna.
3. El mapa gnomónico (la ruta más corta sale recta) pone cada lugar a R · tan θ del centro; nunca muestra media Tierra
   (Snyder, USGS, 1987).
4. Un satélite geoestacionario está a unos 6,6 radios terrestres del centro: la recta que roza la Tierra le marca sec θ
   = 6,6, y no ve más allá de unos 81° de latitud.
5. La marea sube y baja como un seno: después de la bajamar el agua solo sube hasta la pleamar, unas 6 horas.
6. Las tarjetas de video descartan los triángulos de espaldas con el signo de un área: ½ · sen θ negativo es un
   triángulo recorrido en sentido horario (OpenGL, `glFrontFace`).

---

## 8. Riesgos de orden con otras unidades (`requiere`)

- **Pide `reduccion-al-primer-cuadrante`** (y con ella posición normal, razones y ángulo trigonométrico). Usa: cuadrantes,
  la regla de signos, los valores notables y π rad = 180°. No usa la reducción: los valores que no son de 0° a 90° van con
  su punto en la C.T., y la tabla de signos y los notables van en los datos.
- **No adelanta Funciones trigonométricas:** la variación se lee en la C.T., cuadrante por cuadrante, sin gráfica; el
  rango de una línea suelta («el seno vale entre −1 y 1») sí entra, porque es la regla de la idea 2 y el examen lo pide
  aquí. «Rango» no se usa como palabra (su término es de Funciones): se dice «entre qué valores está».
- **No adelanta Identidades:** tan θ = sen θ/cos θ y sec θ = 1/cos θ van como dato (son de posición normal y de razones);
  sen² + cos² = 1 no se usa.
- El glosario no repite términos del curso: «recta tangente» es de Cónicas, «intervalo» de Ecuaciones y «altura» de
  Longitud de arco; aquí se usan sin término propio, o con un término distinto («tangente a la circunferencia»,
  «intervalo abierto», «largo de una línea»).

---

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, con `areas-ct` nueva y el rango dentro de la variación.** Motivo: las áreas son el subtema con más fichas
   (35 de 84) y dos de las cinco preguntas de San Marcos; el rango con un cuadrante es la trampa de otras dos. Descartado:
   el rango como idea propia (con siete ideas habría que partir la unidad, y el rango es la variación usada en una
   cuenta).
2. **Las predicciones de las ideas 1 a 5 se quedan** con otro objeto. La de la idea 1 deja de verse en el dibujo: las
   marcas del borde van solo hasta 3 (el alcance del control). Descartado: cambiarlas (son buenas y la de la idea 2 ya
   trae TR13 de la mesa er-rehacer).
3. **Una pieza nueva, `trig-ct`, en vez de sumar seis objetos a `trig-pos`.** Motivo: `trig-pos` es de dos unidades
   cerradas y su prueba fija la lista de objetos; la pieza nueva dibuja el objeto y llama a `trig-pos` para el plano y los
   rótulos de los arcos (sin tocarla). Descartado: un bloque nuevo en `trig-pos` (cambio en una pieza compartida).
4. **Colores por dirección: lo vertical naranja y lo horizontal turquesa** (sen, tan y csc; cos, cot y sec), θ en carmín,
   el área en violeta. Motivo: en cada idea las dos líneas que se ven juntas son una vertical y una horizontal, así que
   nunca comparten color en un dibujo; y el color dice cómo se lee la línea (como ordenada o como abscisa). Descartado:
   el color por pareja recíproca de la versión vieja (seno y cosecante juntos, tangente y cotangente juntas: en la idea 3
   tangente y cotangente comparten dibujo) y tangente en verde (verde junto al naranja y al carmín).
5. **Letras de los cortes: T y Q (con x = 1 y y = 1), M y N (con los ejes).** Motivo: C, S y R ya tienen otro sentido en
   la rama (números de grados y de radianes); T por tangente es la de los libros. Descartado: C para el corte de la
   cotangente (la usaba la versión vieja).
6. **Idea 6: ningún dibujo junta seno y tangente.** Los dos son verticales y naranja; el ejemplo 15 (triángulo APT) solo
   dibuja la línea tangente, porque el resuelto mide la altura de P hasta la recta x = 1, no su seno. Si un ejercicio
   futuro los junta, cada uno lleva su nombre escrito. Descartado: cambiar el color de la tangente solo en esta idea.
7. **Intervalos con ⟨a; b⟩ y la palabra «entre».** Motivo: es la notación de las academias y de San Marcos; se dice en
   palabras en la regla de la idea 5, en su glosario («intervalo abierto») y en los datos. El punto y coma separa porque la
   coma es decimal.
8. **Arcos en radianes con π a la vista** (t = 4, t = 7π/6): los ejercicios comparan con π ≈ 3,14 y sus fracciones, que
   van en los datos. Ningún ejercicio pide pasar de grados a radianes (es de «Ángulo trigonométrico»), pero la idea 2
   llega a sen 2 contra sen 3, en radianes, porque es la trampa TR3 documentada.
9. **Errores:** TR3, TR10, TR11, TR12 y TR13 (parciales o documentados, con la actualización del 1 dic), REC-INVERSA
   (parcial, Gür 2009) y TRPN-TAN-CERO de la rama; las hipótesis de la versión vieja se quedan donde no hay código con
   respaldo (TRCT-CUADRANTE, TRCT-RANGO, TRCT-COPIA, TRCT-SENTIDO, TRCT-MAXIMO) y entran dos nuevas: TRCT-INVIERTE (no
   invierte el orden al multiplicar por un negativo; es la trampa de San Marcos 2023-I) y TRCT-AREA-MITAD (el área sin
   dividir entre 2). El área con el signo de la línea se marca TR12: es el mismo error, el largo y el valor confundidos.
10. **`trig-extremos` sale de esta unidad** (cambio mínimo en su `plantilla.json`, compartido). Motivo: sus tipos piden
    identidades y arcos compuestos, y con `calidad: 2` la regla `papel-unidades` pediría marcar sus ocho problemas, que
    no son de aquí. Descartado: marcar su papel (la práctica seguiría sin ser de esta unidad).
11. **Prueba del curso, a la reserva:** dos ítems nuevos de `trig-ct` (el área con P en el III y el intervalo de
    a · cos θ + b con θ en el II), porque las formas ya tienen 10 pares.
12. **«En el mundo»: el satélite geoestacionario de la idea 4 es otro hecho que el de Gravitación** (allí, el radio de su
    órbita; aquí, que no ve los polos). Si Gerson lo cuenta como repetido, la idea 4 se queda con el respaldo: el
    horizonte desde un cerro ya está usado y no sirve.
13. **Notas de la sesión sobre la idea 1 (1 dic), aplicadas en toda la unidad:** la misión dice «el mayor valor positivo
    de t» con t en su color; el dibujo de la regla pone «0 y 2π» en A; y ninguna regla lleva una ecuación dentro del
    párrafo: cada fórmula va en su línea, en `ecuacion` (en las ideas 2 y 3 salieron P(cos θ, sen θ), «x = 1» e «y = 1»
    del texto de la regla).
14. **El rótulo de un punto busca su lugar.** La pieza `trig-ct` pone los rótulos de A, B, P, T, M… del lado que no pisa
    otro texto (prueba los ocho lados; A, B, A′ y B′ ceden el suyo si no queda lugar). Motivo: con la C.T. de radio 1, «B»
    y «cos», o «P» y «T», se pisaban en 75 figuras. La prueba de la pieza lo comprueba en todas las figuras de la unidad.

---

## 10. Estado al cerrar la escritura (1 dic)

- **Teoría** (`contenido/teoria/trigonometria/circunferencia-trigonometrica.js`, v0.2.0): seis ideas con Lee (con su
  objeto), juego con misión y leyenda, predicción con datos, Mira, regla con dibujo, «En el mundo», «Así se resuelve»,
  «Ahora tú» de tres tipos (del nivel 1 al de examen, con datos) y 15 ejemplos (5 por nivel; las 30 de nivel 3 con la
  letra correcta repartida, 6 por letra). Glosario de 17 términos con `simple` y tres ejemplos; tabla `letras`; laboratorio
  de tres mesas con los colores nuevos. No declara `calidad: 2`; con la marca simulada y 200 semillas, el validador no da
  faltas.
- **Pieza nueva** `nucleo/kit/piezas/trig-ct.js` (seis objetos de prueba y regiones pintadas, sobre `trig-pos` sin
  tocarla) con su prueba numérica de rótulos en todas las figuras de la unidad.
- **Práctica nueva** `plantillas/trig-circunferencia/` (18 tipos, tres por idea; 36 casos verificados con un script que no
  usa el generador; papel de 8 problemas con datos). `circunferencia-trig` va a «Más mesas del tema» (`rehacer`);
  `trig-extremos` sale de la ficha.
- **Prueba del curso:** `tri-20` y `tri-21` a la reserva, con su verificador en `catalogo/pruebas/verificar.js`.
- **Avance:** la unidad entra en `REHECHAS_E6` (`prediccionCT`, `estudiadaCT`) con su prueba.
- **Cuentas rehechas aparte:** los 90 ejemplos, las predicciones y los «En el mundo» (106 comprobaciones con Math y la
  fórmula del cordón); «Ahora tú» y «Así se resuelve» en 400 semillas por idea dentro de la prueba propia de la unidad.

## 11. Cierre delegado (auditoría, 1 dic)

Informe en `rutinas/auditoria/trigonometria.circunferencia-trigonometrica.md`. Cambió respecto de lo de arriba:
- **«En el mundo» verificado en la web.** Idea 1: Intel no corrigió la instrucción `fsin` ni «su manual» a secas; reconoció
  el problema y aclaró la documentación (Dawson, 9 oct 2014; The Register, 10 oct 2014). El x87 guarda π con unas 20
  cifras. Idea 4: los 81° se sostienen (límite geométrico, 81,3°); el texto nombra ahora el GOES-19, casi en el meridiano
  de Lima (75,2° O, NOAA). Idea 5: mareas semidiurnas en la costa peruana (DHN).
- **Decisión 12, abierta para Gerson:** no apareció un hecho igual de bueno para secante y cosecante, cercano al Perú y con
  fuente; el satélite se queda, ahora con el GOES-19.
- **Decisión 4 (colores), confirmada contra la rama:** con r = 1, sen θ es la ordenada (naranja en «Posición normal» y
  «Reducción») y cos θ la abscisa (turquesa); ninguna unidad cerrada pinta tan, cot, sec o csc de otro color. Gerson
  revisa después.
- **Idea 4:** el juego abre en 30° y ni la voz ni Lee preguntan si un cruce cae dentro de la pileta (lo pregunta Predice).
- **Ecuaciones:** ninguna cuenta queda dentro de un párrafo; la prueba propia lo comprueba.
