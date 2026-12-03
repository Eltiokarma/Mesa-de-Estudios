# Propuesta de ideas: «Funciones trigonométricas inversas»

`trigonometria.funciones-trigonometricas-inversas` · Etapa 12 del plan de calidad, quinta unidad de la rama «Ángulos de
cualquier medida» (la anterior, «Funciones trigonométricas», cerró con `calidad: 2` el 1 dic) · fases 1 a 5 con criterio
delegado (`docs/metodo/unidad/etapa-delegada.md`, con las lecciones de `lecciones-e10-e11.md`) · 3 dic 2026

Gerson delegó el criterio: esta propuesta es el guion de la unidad. Las dudas van como **decisiones tomadas** (sección
9), cada una con su motivo y la opción descartada. No hay ningún conflicto crítico.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4, 4e, 4f, 4h a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, etapa-delegada, lecciones-e10-e11), las
decisiones de las etapas 2 a 9, la propuesta, la auditoría y el informe de frío de «Funciones trigonométricas», su
código (ayudas, idea 1 entera) y la pieza `trig-fn`; las piezas `trig-ct`, `trig-pos` y `trig-plano`; la teoría actual de
esta unidad (v0.1.0, entera), su ficha del catálogo, sus plantillas (`funciones-trig-inversas`, escena, y
`trig-inversas`), `trig-funciones` como modelo de práctica, la investigación breve de ChatGPT
(`docs/investigacion/etapa12/breve/…`), `encargo-3/B-errores-trigonometria.md` (BT15),
`trigonometria-ideas-erroneas.md` (anexo de inversas, IN1 a IN29), el temario (unidad 14), la prueba del curso (inv-01 e
inv-02), la pregunta de San Marcos de esta unidad y la lista de hechos ya usados en «En el mundo».

---

## Lo que pregunta la admisión

**Catálogo:** UNI, semanas 11 y 12; San Marcos, temas 17 y 18. **Banco Cuzcano:** unas 177 fichas; ecuaciones con
inversas, 39; gráficas y transformaciones, 36; dominio y rango, 31; propiedades, 18; composición, 14. Inspiran el tipo de
pregunta; no se copian.

**San Marcos, admisión 2019-I a 2027-I:** una sola pregunta de la unidad (2023-I, n.º 45): la ecuación cartesiana de un
lugar definido por arcsec(…) + arccsc(…) = π/2 (propiedad arcsec u + arccsc u = π/2). Entra en la idea 4, nivel examen,
con números propios. **UNI 2021-1 (Matemática 19):** composición de arco seno y arco coseno con ángulos restringidos;
entra en la idea 6, nivel examen.

Pesa: **evaluar con la rama correcta** (negativos, arccot), **dominio y rango de una inversa transformada**, las
**propiedades** (complementarias, negativos) usadas en ecuaciones, y **componer sin cancelar a ciegas**.

---

## 0. Qué tiene hoy la unidad y qué se queda o sale

1. Cinco ideas (`rama-arcoseno`, `tres-ramas`, `componer`, `grafica-reflejo`, `otras-tres`) sin misión, leyenda,
   aprendizaje, actividad, ejemplos, «En el mundo» ni datos en los ejercicios. Tienen Lee y «Así se resuelve».
2. **Punto 1:** ninguna idea abre con un objeto: todas con la circunferencia sola (`trig-plano`).
3. **Colores contra la rama:** θ naranja, k turquesa, la rama verde (verde junto a naranja y carmín). La rama decidió:
   ángulos carmín; sen, tan y csc naranja; cos, cot y sec turquesa; violeta para el rango.
4. **Grados en todo**; el examen escribe las inversas en radianes.
5. **La predicción de la idea 1 (arcsen(−1/2)) se respondía con el dibujo de la rama ya pintada en el juego.**
6. Los ejercicios no traen `datos`; «Ahora tú» no llega a nivel de examen (no hay ecuaciones con inversas ni dominio de
   una inversa transformada, lo que más pregunta el banco).

**Se queda:** los cinco `id`, la convención de ramas (la del motor de `funciones-trig-inversas`, la de las academias del
Perú), las tres mesas del laboratorio con sus `id` y casi todos sus retos, la historia (notaciones de Euler, Lagrange y
Herschel) y casi todo el glosario. **Sale o cambia:** títulos, orden, colores, objetos, todas las predicciones y los
juegos. **Entra** una idea nueva, `arcotangente` (arctan se separa de arccos: cada una con su objeto).

---

## 1. Las ideas, en orden

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `rama-arcoseno` | Arco seno: una sola respuesta | arcsen u es el único ángulo entre −π/2 y π/2 cuyo seno es u; existe solo si −1 ≤ u ≤ 1, y arcsen(−u) = −arcsen u. |
| 2 | `tres-ramas` | Arco coseno: la mitad de arriba | arccos u es el único ángulo entre 0 y π cuyo coseno es u; arccos(−u) = π − arccos u y arcsen u + arccos u = π/2. |
| 3 | `arcotangente` (nueva) | Arco tangente: luz en la pared | arctan u acepta cualquier u y da un ángulo entre −π/2 y π/2 sin llegar a los bordes; arctan(−u) = −arctan u. |
| 4 | `otras-tres` | Arco cotangente, secante y cosecante | arcsec u = arccos(1/u) y arccsc u = arcsen(1/u) con \|u\| ≥ 1; arccot va de 0 a π sin bordes; las parejas suman π/2. |
| 5 | `grafica-reflejo` | Dominio, rango y gráfica | La gráfica de una inversa es el reflejo de su rama; el dominio sale de lo que acepta y el rango, de su rama movida. |
| 6 | `componer` | Componer sin cancelar a ciegas | sen(arcsen u) = u siempre; arcsen(sen θ) = θ solo si θ está en la rama; sen(arccos u) sale de un triángulo. |

**Por qué este orden.** La 1 hace la pregunta de fondo (¿qué tramo elegir para que una altura dé un solo giro?) y la
descubre en el juego; la 2 la transfiere al avance; la 3, a una función que acepta cualquier número (rango abierto); la 4
reduce las tres que quedan a las anteriores con el recíproco. La 5 junta dominio y rango cuando la inversa se transforma
(lo que más pregunta el banco). La 6 compone, que necesita todas las ramas.

**Lo que se da por sabido** (`requiere`: Funciones trigonométricas y Tipos de funciones e inversa): el radián, la C.T., los
valores notables, sen(π − θ) = sen θ y los signos (Reducción), dominio y rango, el triángulo de Pitágoras y los
intervalos [a; b] y ⟨a; b⟩.
**Lo que no entra:** la solución general (todos los θ con sen θ = u) es de «Ecuaciones trigonométricas», la unidad
siguiente de la rama; arcos compuestos y dobles (tan(arctan a + arctan b), sen(2 arcsen u)) son de Identidades, que
viene después en el árbol.

---

## 2. Objeto de la primera pantalla (piezas de la rama, dibujos de prueba)

Se reusan las piezas de la rama sin cambiarlas: `trig-pos` (rueda de la fortuna en el plano) y `trig-ct` (lámpara frente
a una o dos paredes, regiones pintadas). No hace falta pieza nueva.

| Idea | Objeto | Qué mide del objeto |
| --- | --- | --- |
| 1 | Una rueda de la fortuna de radio 1 con su canastilla P | La altura de P sobre el eje (sen θ) |
| 2 | La misma rueda | El avance de P a la derecha del eje (cos θ) |
| 3 | Una lámpara de dos haces a 1 m de una pared, vista desde arriba | Dónde da la mancha en la pared (tan θ) |
| 4 | La lámpara en la esquina de un cuarto (dos paredes a 1 m) | El largo del haz hasta la pared (sec θ) |
| 5 | La rueda (Lee) y la gráfica de su rama reflejada | El punto (u; θ) de la gráfica de arcsen |
| 6 | La rueda con una «máquina»: giro → seno → arco seno | El giro que vuelve |

## 3. Misión de «Juega»

| Idea | Control | Misión | Se cumple con |
| --- | --- | --- | --- |
| 1 | Inicio del tramo de media vuelta, de −180° a 180° de 15° en 15° | Mueve el tramo hasta que cada altura de −1 a 1 salga una sola vez | −90° o 90° (mitad derecha o izquierda) |
| 2 | θ de −90° a 90° (la rama del arco seno) | Busca un giro negativo de la mitad derecha con avance 1/2 | −60° |
| 3 | θ de −180° a 180° | Pon la mancha a 1 m sobre el centro con un giro negativo | −135° (el haz de atrás) |
| 4 | θ de 0° a 85° | Haz que el haz mida 2 m hasta la pared | 60° |
| 5 | a (−2, −1, 1, 2) y d (−π/2, 0, π/2, π) de y = a · arcsen x + d | Haz que el rango sea [0; π] | a = ±1 y d = π/2 |
| 6 | θ de −180° a 360° | Busca un giro distinto de 30° al que la máquina le devuelva 30° | 150° o −210° |

## 4. La predicción de cada idea

Ninguna se ve en el juego.

| Idea | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | La calculadora usa la mitad derecha, de −90° a 90°. ¿Qué giro devuelve para la altura −1/2? | −30° | 210°, el otro corte (IN1); 330°, una vuelta más (IN4); 30°, sin el signo (IN29) |
| 2 | ¿Qué tramo de media vuelta sirve al arco coseno para que cada avance salga una vez? | De 0° a 180° | De −90° a 90°, la del arco seno (IN2); de 0° a 90° (INV-AGUDO, hip.); de 90° a 270° (IN17) |
| 3 | ¿Qué giros puede devolver el arco tangente? | Entre −90° y 90°, sin los bordes | Con los bordes (IN18); entre 0° y 180° (IN26); de 0° a 360° (IN28) |
| 4 | ¿Cuánto vale arccsc 2? | 30° | 60° (IN7); «no existe» por leerlo como 1/arcsen 2 (IN5, parcial: BT15); 1/2 (IN6) |
| 5 | ¿Para qué valores de x existe y = arcsen(2x − 1)? | [0; 1] | [−1; 1] (IN14); [−1; 0] (IN15); [0; 2] (IN16) |
| 6 | ¿Cuánto vale arccos(cos(−60°))? | 60° | −60° (IN3); 300° (IN4); 120° (IN1) |

## 5. Tabla de letras (va también en el campo `letras`)

| Letra | Significado en toda la unidad |
| --- | --- |
| θ | el ángulo (el giro): el que entra en sen, cos o tan y el que sale de una inversa |
| u | el número que entra en una inversa (un valor de seno, coseno, tangente…) |
| x | la variable de una función como y = arcsen(2x − 1), como en el examen (hace el papel de u) |
| y | el valor de esa función: un ángulo |
| a, b, c, d | los números de y = a · arcsen(bx + c) + d |
| P | la canastilla de la rueda |

Fuera a propósito: k (el entero de la solución general es de la unidad siguiente). El examen escribe «arcsen x»: en las
ideas 1 a 4 y 6 la entrada se llama u para no chocar con x de las gráficas; la idea 5 lo avisa en Lee.

## 6. Mapa de colores (§5b, la regla de la rama)

| Color | Magnitud |
| --- | --- |
| carmín (h) | θ, el ángulo, y su arco; el valor de una inversa (la respuesta, si es un ángulo) |
| naranja (o) | el valor de sen, tan y csc (la altura, la mancha) y u cuando entra en arcsen, arctan o arccsc |
| turquesa (i) | el valor de cos, cot y sec (el avance, el largo del haz) y u cuando entra en arccos, arccot o arcsec |
| violeta (f) | la rama (el rango de la inversa) y el rango cuando es lo que se pide (la franja) |
| tinta | a, b, c, d, x, ejes, objetos y la regla de alturas |

Verde: no se usa. u cambia de color según la familia de la función, como el valor de la razón en toda la rama.

## 7. Práctica y datos del mundo

**Práctica:** `plantillas/trig-inversas/` se rehace (solo servía a esta unidad): generador con `TIPOS_POR_IDEA` (18 tipos,
tres por idea, del nivel 1 al de examen), `casos.json` verificado con un script aparte y `papel.json` con datos.
`funciones-trig-inversas` (escena) va a «Más mesas del tema» (`rehacer`); sus problemas de papel dicen su unidad.

**«En el mundo»** (hechos nuevos, fuera de la lista de usados):
1. Un sensor de inclinación de un solo eje mide g · sen θ y devuelve θ con arco seno: solo informa de −90° a 90° y no
   distingue 30° de 150° (Analog Devices, AN-1057).
2. Los programas de videojuegos hallan el ángulo entre dos direcciones con arco coseno: siempre da de 0° a 180° y no dice
   si se giró a la izquierda o a la derecha (Unity, Vector3.Angle y SignedAngle).
3. La pendiente de una calle se da en porcentaje; el ángulo es arctan(porcentaje/100): 100 % es 45°, y ningún porcentaje
   da 90°. La calle más empinada medida por Guinness en 2019, Ffordd Pen Llech (Gales), 37,45 % ≈ 20,5°.
4. Regla de la escalera: el pie a un cuarto del largo de la escalera; el ángulo con el suelo es arcsec 4 ≈ 75,5° (OSHA,
   publicación 3124; la prueba de carga de 29 CFR 1926.1053 usa 75,5°).
5. Distancia por la superficie de la Tierra: d = R · arccos(…), que nunca pasa de πR ≈ 20 000 km (rango de arccos).
6. La brújula del celular: arctan(y/x) solo da media vuelta; el programa corrige con los signos para dar el rumbo en la
   vuelta entera (Caruso, Honeywell, 2000).

## 8. Riesgos de orden con otras unidades

- No adelanta «Ecuaciones trigonométricas»: ningún ejercicio pide todos los θ con sen θ = u; las ecuaciones de la idea 2
  y de la 4 son con inversas (la incógnita es el número u o x), no con razones.
- No usa arcos compuestos ni dobles: las composiciones cruzadas de la idea 6 son de una sola inversa (sen(arccos u)).
- «Tipos de funciones e inversa» (álgebra) no está rehecha: la unidad explica en Lee qué es una inversa y por qué la
  función tiene que ser de una sola salida.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, con `arcotangente` nueva; sin la idea de solución general que traía la investigación.** Motivo: la
   solución general es de «Ecuaciones trigonométricas», la unidad que sigue en la rama; repetirla aquí la adelantaba.
   Descartado: las cuatro ideas de la investigación.
2. **Convención de ramas de las academias del Perú:** arccot en ⟨0; π⟩, arcsec en [0; π] sin π/2, arccsc en [−π/2; π/2]
   sin 0, declarada en la regla de la idea 4 como convención de los exámenes. Descartado: dejar abierta la de arccot.
3. **u para la entrada en las ideas 1 a 4 y 6, x en la 5** (como el examen, y = arcsen x). Motivo: en la rama x fue el
   giro; en la gráfica de una inversa x es el número. Descartado: k (la usa la rama para enteros).
4. **Radianes en las reglas y en las respuestas; los juegos en grados** (la app no rotula un control con dos unidades); la
   lectura y los rótulos dicen las dos medidas. Las predicciones van en grados (lo que se ve en el juego).
5. **El color de u sigue a la familia de la función** (naranja con seno, tangente y cosecante; turquesa con coseno,
   cotangente y secante), como el valor de la razón en toda la rama. La rama de la inversa en violeta: es su rango.
6. **Piezas de la rama sin cambios** (`trig-pos` para la rueda, `trig-ct` para la lámpara y las franjas). Descartado: una
   pieza nueva.
7. **`trig-inversas` se rehace por idea** (18 tipos). Sus tipos viejos (lugar geométrico, intersección de gráficas,
   sector) salen; el lugar geométrico vuelve como nivel examen de la idea 4 con números propios.
8. **Errores:** IN1 a IN29 (hipótesis, anexo del informe), IN5 parcial por BT15 (Mesa y TMCC, 2014); hipótesis nuevas
   INV-AGUDO, INV-RANGO, INV-ANGULO-POR-X, INV-ABIERTO e INV-SIGNO-RAIZ.
9. **Prueba del curso, a la reserva:** dos ítems nuevos (`tri-24` y `tri-25`): el dominio de una inversa transformada y
   una ecuación con la propiedad complementaria.
10. **Historia:** se queda la de las notaciones (MacTutor, Jeff Miller); la confusión sen⁻¹/recíproco se trabaja en la
    predicción de la idea 4.
11. **El sensor de inclinación de la idea 1 y el de Vectores:** Vectores («En el mundo») usa el acelerómetro del celular
    para girar la pantalla con dos ejes; aquí es otro hecho (el sensor de un solo eje y su arco seno: −90° a 90°, 30° y
    150° iguales). Si Gerson lo ve repetido, el reemplazo natural es la latitud (arcsen de la altura sobre el ecuador).
12. **La rama en violeta y la respuesta en carmín:** el ángulo que devuelve una inversa va en carmín (es un ángulo); el
    violeta queda para la rama y para el rango que se pide. En la idea 6, el giro Q que devuelve la máquina va en violeta
    porque es un punto de la rama.
13. **La idea 5 dibuja el eje y en múltiplos de π** (una unidad del dibujo es π), así caben los rangos de y = a · arcsen x
    + d; la escala real solo se usa en el reflejo de Lee y en la mesa «Tres gráficas reflejadas».

---

## 10. Estado al cerrar la escritura (3 dic)

- **Teoría** (`contenido/teoria/trigonometria/funciones-trigonometricas-inversas.js`, v0.2.0): seis ideas con Lee (con
  su objeto), juego con misión y leyenda, predicción con datos, Mira, regla (con dibujo en cinco), «En el mundo», «Así se
  resuelve» y «Ahora tú» de tres tipos (del nivel 1 al de examen, con datos), y 15 ejemplos por idea (las 30 de nivel 3
  con alternativas y la letra correcta repartida). Glosario de 15 términos con `simple` y tres ejemplos (de 2 a 4 por
  idea); tabla `letras`; laboratorio de tres mesas con sus `id` y retos de antes. No declara `calidad: 2`; con la marca
  simulada y 200 semillas, el validador no da faltas.
- **Piezas:** ninguna nueva (`trig-pos`, `trig-ct`, `trig-plano` sin cambios).
- **Práctica** `plantillas/trig-inversas/` rehecha: 18 tipos, tres por idea; 36 casos verificados con un script que no
  usa el generador; papel de 8 problemas con datos, generado. `funciones-trig-inversas` pasa a «Más mesas del tema»
  (`rehacer`).
- **Prueba del curso:** `tri-24` y `tri-25` a la reserva, con su verificador en `catalogo/pruebas/verificar.js`.
- **Avance:** la unidad entra en `REHECHAS_E6` (`prediccionFI`, `estudiadaFI`) con su prueba.
- **Cuentas rehechas aparte:** la prueba propia (`funciones-trigonometricas-inversas.test.js`) lee el texto que ve el
  alumno con un evaluador propio y rehace cada igualdad de los ejemplos, «Mira», la regla y «En el mundo», la correcta de
  «Ahora tú» en 400 semillas por idea (y que ninguna otra opción cumpla) y la respuesta de «Así se resuelve».

## 11. Cierre: auditoría y lector en frío (3 dic)

Informes: `rutinas/auditoria/trigonometria.funciones-trigonometricas-inversas.md` y
`rutinas/frio/trigonometria.funciones-trigonometricas-inversas.md`. Lo que cambia de esta propuesta:

- **§9.2, convención.** La regla de la idea 4 la dice como convención: «Estas ramas son una convención, la de los
  exámenes del Perú; otros libros eligen otras». Las preguntas oficiales de la unidad (San Marcos 2023-I n.º 45 y 2026-I
  n.º 42) son coherentes con ella.
- **§9.4, unidades.** La regla de la idea 1 avisa el paso a radianes («π/2 es 90°»); las de las ideas 2 a 4 dan los
  grados. Los datos de nivel 1 dan los notables en grados y «π rad = 180°» aparte, para no traer la respuesta.
- **§9.5, color de u.** Dentro de una ecuación, u lleva un solo color: turquesa en la regla de la idea 2 y tinta en la
  de la idea 4 (decidido por la sesión, Gerson revisa después).
- **§9.11, sensor.** Se queda: la latitud ya está en cuatro unidades y no se calcula con un arcoseno en los GPS.
- **§7, «En el mundo».** Guinness: el récord de Harlech duró hasta abril de 2020 y el texto lo dice. Tierra: «una fórmula
  clásica, la ley de los cosenos de la esfera» (no «los mapas digitales»). Brújula: «brújula electrónica, como la de
  muchos celulares», que «corrige con media vuelta». Videojuegos: el número es el coseno del ángulo entre las direcciones.
- **Prueba del curso.** `tri-24` y `tri-25` ya no aparecen en los ejemplos, «Ahora tú», «Así se resuelve» ni la práctica.
