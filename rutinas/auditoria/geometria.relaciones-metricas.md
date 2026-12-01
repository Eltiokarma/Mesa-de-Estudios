# Auditoría de contenido: «Relaciones métricas» (geometria.relaciones-metricas)

1 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 10, `docs/metodo/unidad/cierre-delegado.md`), que no
escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §5, §5b y §10. Reglas automáticas:
`docs/metodo/unidad/reglas-validador.md`. Decisiones: `docs/etapa10/propuesta-geometria.md` (§6, §7b, §9 y «Decisiones
chicas»). Lo que vio el lector en frío está en `rutinas/frio/geometria.relaciones-metricas.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/geometria/relaciones-metricas.js` (sin `calidad: 2`): 6 ideas con sus momentos y «En el
  mundo», los 90 ejemplos, «Ahora tú» (28 tipos) y «Así se resuelve», el glosario y las mesas.
- El bloque `metrica` de `nucleo/kit/piezas/geo-objeto.js`.
- La práctica `plantillas/geo-relaciones-metricas/` (25 tipos, `casos.json`, `papel.json` de 8) y los problemas de esta
  unidad en `plantillas/geo-circunferencia-metrica/papel.json`.
- La reserva rme-01 y rme-02 de `catalogo/pruebas/geometria.json` y su verificador.
- La app a 390 px con `--entera --lector` en un servidor propio (puerto 4514): 48 momentos y 90 ejemplos, antes y después
  de las correcciones. Capturas: `…/scratchpad/e10/geometria-cierre/lector/` (antes, 138), `…/final/` (después, 138) y `…/final-momentos/` (los 48 momentos con la última forma de Stewart),
  sin pantallas de error ni repetidas por md5.

**Cuentas.** Rehechas con scripts propios en `…/scratchpad/e10/geometria-cierre/aud/` (`cuentas.js`, `gen.js`), que de la
unidad solo leen el texto. Camino distinto del de la unidad: triángulos armados con coordenadas (Tales para el rectángulo,
la proyección como abscisa, la altura como ordenada, el incentro ponderado para el inradio), la mediana y la bisectriz
medidas en el dibujo, el lado desde la mediana por bisección; cuerdas y secantes armando una circunferencia que pasa por A
y B y buscando la otra recta por barrido; la tangente con Pitágoras sobre el radio; el cuadrilátero inscrito con la ley de
cosenos en dos ángulos opuestos (no con Ptolomeo); el equilátero inscrito con P buscado en su arco.
- **2 400 casos** de «Ahora tú» y «Así se resuelve» (200 semillas de cada uno por idea): 2 400 bien, una sola correcta.
- **75 problemas** del generador (3 semillas por cada uno de los 25 tipos) y los **8 del papel**: todos bien.
- A mano: **los 30 ejemplos de nivel 3** con cada alternativa, **las 6 predicciones con sus distractores** (6; 6,5; ≈ 9,85;
  36 · acutángulo, 400 < 468 · 60 y √8 500 ≈ 92,2 · 84 · 8, √48 ≈ 6,93, 10, 12 · desigualdad de Ptolomeo, estricta fuera del
  borde), las **6 preguntas de «En el mundo»** (√300 ≈ 17,32; 1 600 < 1 850; BD ≈ 45,16 y el cruce 47,81; 420 m²;
  R ≈ 1 000 m; TD = 10 km), rme-01 y rme-02 en sus dos formas con cada distractor.
- Misiones por fuerza bruta en su grilla: cumbrera solo m = 2; codo solo 90°; canal solo d = 40; terreno de 30 m² con
  5 y 13 (dos salidas simétricas, a propósito); sendero solo 90°; silla D solo en 290°. Ninguna cumplida al abrir.
- Validador con `calidad: 2` simulada (`Teoria.problemas`, 200 semillas): 0 problemas antes y después.
  `herramientas/ecuaciones-ancho.js`: **23 ecuaciones partidas en mal sitio** antes (ver A2); 0 después.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| A1 | 10 | Herón, «Así se resuelve», tipo 0 | «Un terreno triangular tiene lados de 9 m, 12 m y 15 m, y su altura no se puede medir»: 9-12-15 es rectángulo y el lado de 9 ya es la altura. También 5-12-13, 8-15-17, 7-24-25 y 6-8-10 en la lista. | Sacar los rectángulos de la lista de «Así se resuelve»; prueba en 400 semillas. |
| A2 | 5, regla de la sesión | `junto()` (L54) | Decía `x.replace(/ /g, ' ')`: cambiaba un espacio por otro igual, así que ninguna relación quedaba junta. A 390 px, 23 cadenas se partían tras «=» («AC = ⏎ 10 cm»), y la regla de Stewart dejaba «− AD · DC» sola abajo. | Espacio duro (U+00A0), con Y, FL y RL partibles; las cadenas largas en dos pasos. |
| A3 | 5 | Stewart: regla, Mira, Datos de la mediana y 9 ejemplos | «2 · BM² + AC² ÷ 2» se lee también como (2 · BM² + AC²) ÷ 2 (el lector en frío dudó). | La mitad como fracción en toda ecuación; en el texto plano del papel, «(AC² ÷ 2)». |
| A4 | 13, «En el mundo» | Ideas 3 y 4 | Stewart: los textos de topografía dicen que la línea de comprobación se compara con su largo en el plano, no con una cuenta; la unidad decía que se compara «con la cuenta». FAO: el manual da los tres lados entre otros métodos, para terrenos de piscigranjas; la unidad decía que «los manuales de la FAO para medir chacras recomiendan» ese método. | Decir lo que dice la fuente: el plano, y Stewart como otra manera; «un manual de la FAO para medir terrenos enseña otra manera». |

### Media (se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| M1 | regla del encargo | 51 textos de pasos, Mira, «Lee» y soluciones, más sus generadores | Cuentas metidas en el párrafo: «17² = 289 es menor que 21² + 10² = 541: B es agudo», «PB = 4 + 12 = 16 m», «s = 36 ÷ 2 = 18», «Primero, b² = 256 + 144 = 400, así que b = 20», «AC² = BC² + BA²» en «Lee». | Cada relación a su renglón de `ecuacion`; el texto queda en palabras. Prueba que busca una igualdad con operación en la prosa. |
| M2 | 5 | 30 lugares y el generador | Números de 4 cifras sin espacio de miles («2500», «3900», «1600 es menor que 1850», «7215 ÷ 5772»), junto a «1 300» del juego. La app escribe «1 234». | `f()` en toda cuenta interpolada y espacio en las escritas a mano (los años no). |
| M3 | 5 | Regla, temas, ejemplos y generador | «Viette» por «Viète». | Corregido en la unidad y el generador; el tema del catálogo (`catalogo/cursos/geometria.json`) es compartido y lo cambia la sesión. |
| M4 | 3, 13 | Ejemplos 3, 6, 7, 9, 11, 12, 15, 17 y 18 de la lista del lector | El 7 multiplica por AC sin decirlo; el 9 es el 7 con otros números; el 17 son los números del 16 al revés; el nivel 3 de Herón era más fácil que el nivel 2; en el 18 Ptolomeo daba BD de una vez y Viète sobraba; el 15 traía en Datos la idea («PA y PB son tramos de una secante de las dos»); el 3 y el 15 sin dibujo; el 6 con un dato que no se usa. | Ver «Correcciones». |
| M5 | 10 | «Ahora tú», 51 de 2 400 | Un distractor a menos del 1 % de la correcta: «≈ 13,42 cm» junto a «≈ 13,41 cm» (bisectriz contra mediana), «129» junto a «130». | `ops()` descarta un distractor a menos del 2 %; prueba en 400 semillas. |
| M6 | 13 | «En el mundo» de Potencia | Cuerda en m y flecha en cm sin aviso; la cuenta usa 0,05. | «una flecha de 5 cm, que es 0,05 m». |
| M7 | 13 | «En el mundo», fuentes | Craig sin sección; topografía sin texto; FAO sin serie; Indian Railways sin párrafo; Fermat con Wikipedia. | Ver «Hechos del mundo», abajo. |
| M8 | 1, 12 | Dibujos del bloque `metrica` | La viga se veía como un rombo; las sillas, como corchetes; la laguna, como una mancha; el foco, como un triangulito; en Potencia, Predice, la «A» tapaba «4 m» y la tangente iba casi paralela a la secante; en el mundo de Ptolomeo, A encima de T. | Viga de pie y sombreada; sillas con respaldo; laguna con ondas; foco con luz; secante hacia abajo; A más lejos. Lo demás, a Gerson (dibujos de prueba). |
| M9 | 3 | Potencia, «Ahora tú» | La voz decía «tramo cercano por tramo lejano» también en dos cuerdas que se cortan. | «Mide cada tramo desde P, hasta cada punto donde la recta corta la circunferencia». |

### Baja (estilo)

| # | Dónde | Evidencia | Corrección |
|---|---|---|---|
| B1 | Euclides, ejemplo 13 | Un dato partido en dos renglones de Datos para pasar el tope de 22 palabras. | Dos oraciones completas. |
| B2 | Euclides, Datos de la clase | «Para la clase, se compara…» suena raro. | «La clase de un triángulo sale de comparar…». |
| B3 | Euclides, ejemplo 8 | h en tinta (en las ideas 1 y 4 va en carmín). | Se deja: en la idea 2 el carmín es el ángulo B (ver «Regla 4»). |
| B4 | Euclides, Mira | El triángulo no tiene la orientación de la lámpara. | A Gerson (dibujo). |
| B5 | Stewart, la regla | Aun en una pieza, a 390 px la fracción baja entera debajo de «BD² + AD · DC =»: se lee como una igualdad que sigue, no como un término suelto. | Se deja; si Gerson la quiere en un renglón, hay que achicar la regla grande. |

## Hechos de «En el mundo» (búsqueda del 1 dic; la red de la sesión no dejó abrir fao.org, indianrailways.gov.in ni los PDF)

| Idea | Hecho | Qué se encontró | Quedó |
|---|---|---|---|
| 1 | La viga más fuerte | *Cyclopedia of Carpentry and Building* (American Technical Society, 1909), «Conversion of timber into lumber»: «divide the diameter into three equal parts and then draw perpendiculars at the division points» (transcripción de chestofbooks.com). *Cassell's Carpentry and Joinery* (Hasluck, 1907), figura 152, «Strongest beam from a round log». El *Machinists' and Draftsmen's Handbook* da la razón 1,4. La cuenta (b · h² máximo con h ÷ b = √2) es cierta. | Se sostiene. Se agregó «una hacia cada lado» (las perpendiculares van a lados opuestos) y las dos igualdades en renglones separados. |
| 2 | El codo del robot (Craig) | Craig, 3.ª ed., cap. 4, §4.4 «Algebraic vs. geometric»: la solución geométrica del brazo plano aplica la ley de cosenos para θ2. Lynch y Park, *Modern Robotics*, cap. 6: el ángulo del codo sale de la ley de cosenos. **La página exacta no se pudo ver** (los PDF están fuera de la red de la sesión). | Se cita la sección. El texto ya no dice que el programa «compara cuadrados»: saca el ángulo con trigonometría, y la comparación dice antes cómo queda. |
| 3 | Líneas de comprobación (Stewart) | Manual de laboratorio CE 104 *Practical Surveying* (Ahsanullah University of Science and Technology) y apuntes de levantamiento con cadena: la línea va del vértice a un punto del lado opuesto y su largo medido debe coincidir con el del plano. Ningún texto la calcula con Stewart. | Corregido (A4). Falta un libro de topografía con página (Punmia, *Surveying*, vol. 1): no se pudo abrir. |
| 4 | Chacra con wincha (FAO) | FAO Training Series 16/1, *Simple methods for aquaculture: Topography* (1989), cap. 10 «Measurement of areas»: área de un triángulo con sus tres lados y el semiperímetro, junto a otros métodos. | Corregido (A4). |
| 5 | Hallade | Indian Railways Permanent Way Manual, cap. IV, párr. 401 «Determination of radius»: flechas («versines») sobre cuerdas de 20 m que se solapan, con estaciones cada 10 m. Con R = 1 000 m la flecha es 20² ÷ 8 000 = 0,05 m (la regla india V = 125 C² ÷ R da 50 mm). El método de Hallade es el realineamiento con flechas sobre cuerdas. | Se sostiene; se citó el párrafo y se aclaró 5 cm = 0,05 m. |
| 6 | Punto de Fermat y Ptolomeo | Courant y Robbins, *What Is Mathematics?* (1941), cap. VII, «Steiner's problem»: tres pueblos, caminos de largo total mínimo, a 120°. Con el equilátero BCD hacia afuera, T queda en la circunferencia de BCD (∠BTC + ∠BDC = 120° + 60°), TBDC es inscrito y **Ptolomeo** da TD · BC = TB · CD + TC · BD, o sea TD = TB + TC (teorema de van Schooten); de ahí TA + TB + TC = AD. La pregunta (TB = 4, TC = 6 → TD = 10) se resuelve con la regla de la idea, no con el punto de Fermat solo. | Se sostiene; no hace falta reemplazo. Fuente nueva (Courant y Robbins) en vez de Wikipedia; dibujo con A lejos de T. |

## Regla 4: un color por variable

- **h en carmín.** Se sostiene, con una condición que ya se cumple. El carmín es el color de los ángulos (§5b), y aquí la
  altura lo toma en las ideas 1 y 4. Medido en todas las figuras (momentos, ejemplos y 6 semillas de «Así se resuelve»):
  la idea 1 tiene 20 tramos h en carmín y ningún ángulo en carmín; la idea 2, 8 ángulos en carmín y ninguna h; la 4, 5
  tramos h y ningún ángulo; **ninguna figura los junta**. El carmín es el único token libre que se separa del naranja (m)
  y del turquesa (n) que van al lado de la altura: el verde caería a 0,010 junto al naranja en protanopía (§5b), y el
  violeta es lo pedido. Recomendación: dejarlo, y que una regla del validador impida un ángulo y un tramo en carmín en la
  misma figura. Gerson decide.
- **a, b y c en tinta.** Se sostiene: los lados los identifica su nombre (BA, BC, AC), los colores de la unidad marcan los
  tramos que tocan A y C, y dar color a tres lados obligaría al verde junto al naranja y a repetir colores en una figura.
  Una sola diferencia: en Euclides, ejemplo 8, h va en tinta (B3).

## Lo que está bien y hay que copiar al molde

- La prueba de la unidad rehace «Ahora tú» y «Así se resuelve» desde el texto en 400 semillas, y mide que lo pedido no se
  lea en el dibujo (con el aviso «El dibujo no está a escala.» cuando hay «?»).
- Las predicciones salen de errores con código (GE18 promedio, GE11 Pitágoras con proyecciones, GE-POT2 la cuerda) y su
  `siFuera` empieza por lo que el alumno hizo bien.
- Las misiones tienen una sola salida en su grilla, comprobada por fuerza bruta.
- «En el mundo» con la pregunta resuelta por la regla de su idea y otros números que la Predice.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
|---|---|---|
| `cuenta-en-prosa` | Ninguna igualdad con operación (+, −, ·, ÷, √) en el texto de un paso, de Mira, de «Lee» o de la regla: va en `ecuacion`. | Sí: la prueba de esta unidad lo hace con una expresión regular. |
| `miles` | Todo número de 4 cifras o más que ve el alumno lleva espacio de miles (salvo años y nombres de catálogo). | Sí. |
| `junto-duro` | Una unidad que declara `junto()` deja espacios duros: el validador revisa que una ecuación de `junto` no tenga espacios comunes. Ojo: **el mismo `junto()` vacío está en 7 unidades más**: geometría (circunferencia, puntos notables, congruencia, triángulos, polígonos y cuadriláteros, proporcionalidad y semejanza) y trigonometría (ángulos en posición normal). | Sí. |
| `distractor-cerca` | Ningún distractor a menos del 2 % de la correcta. | Sí. |
| `color-doble` | Un mismo token no pinta dos magnitudes distintas en una misma figura (h y un ángulo en carmín). | Sí, con la tabla de letras. |
| `mundo-fuente-dice` | La frase que atribuye algo a la fuente («recomiendan», «se compara con la cuenta») dice lo que la fuente dice. | No: la mira el auditor. |

## Correcciones (1 dic)

Todo con prueba en `contenido/teoria/geometria/relaciones-metricas.test.js` («auditoría: …», 7 pruebas nuevas): las 7
fallan con la versión anterior de la unidad (corrida aparte en `…/scratchpad/e10/geometria-cierre/vieja/`) y pasan con la
nueva. Unidad 20 de 20, generador 9 de 9, `geo-objeto` en verde; validador con `calidad: 2` simulada, 0 problemas;
`ecuaciones-ancho.js`, todo cabe; cuentas aparte, 2 400 de 2 400 y 75 de 75.

| # | Qué se hizo |
|---|---|
| A1 | `HER_RES` sin triángulos rectángulos para «Así se resuelve». |
| A2 | `junto()` con U+00A0; Y, FL y RL quedan partibles; 7 cadenas largas en dos pasos; el dato de Marlen con la relación junta. Stewart se escribe ahora BD² + AD · DC = (BA² · DC + BC² · AD) ÷ AC, una sola pieza que no deja un término suelto. |
| A3 | La mitad de AC² como `frac` en 12 ecuaciones; «(140² ÷ 2)» en el texto de Predice; «(AC² ÷ 2)» en el dato del generador y el papel. |
| A4 | Textos de Stewart y Herón como dicen las fuentes. |
| M1 | 51 textos pasados a renglones de ecuación (también en los generadores de «Así se resuelve» y «Ahora tú»). |
| M2 | `f()` en 95 cuentas interpoladas de la unidad y 52 del generador; espacio de miles en las escritas a mano. |
| M3 | «Viète» en la unidad, el glosario de la unidad y el generador; el tema del catálogo queda «Viette» (archivo compartido: la sesión). |
| M4 | 7: el primer paso dice que se multiplica la regla por AC. 9: ahora se pide AD con BD = 9 (sale de AD · DC = 40 y AD + DC = 14), con 5 alternativas. 17: otros números (9, 10, 17 → 21). 12 → 14 de Herón: el área con raíz pasa a pedir la altura sobre el lado de 7 (8√6 ÷ 7 ≈ 2,8 cm). 18: sin AC; Ptolomeo da AC · BD = 4 199, Viète da AC ÷ BD = 3 900 ÷ 3 876, y su producto AC² = 4 225. 15: Datos sin la idea (D_TAN y «los tramos se miden desde P»), con dibujo de las dos circunferencias y la tangente común. 3: dibujo del trapecio con la paralela CE y el texto que la explica. 11 (terreno de dos triángulos), 13 y 14 (dos secantes): con dibujo. 6: sin el dato que no se usaba. |
| M5 | `ops()` descarta distractores a menos del 2 %. |
| M6–M7 | Ver «Hechos de "En el mundo"». |
| M8 | En el bloque `metrica` de `geo-objeto`: sillas con asiento y respaldo, más afuera; laguna con dos ondas; foco con su luz. En la unidad: viga de pie y sombreada; secante de Predice hacia abajo; A del mundo de Ptolomeo más arriba y T a un lado. |
| M9 | Voz nueva. |
| B1, B2 | Hechos. |

**Quedó para Gerson** (decidido por la sesión, Gerson revisa después):
- h en carmín y a, b, c en tinta: se dejan (ver «Regla 4»).
- Dibujos de prueba que no se rehicieron: B como toma de agua (Stewart, Lee); la laguna sigue chica en Lee; los pueblos
  son puntos; la orientación del triángulo de Mira de Euclides frente a la lámpara; la tijera (Euclides 14) y los tres
  ejemplos de Ptolomeo del lector (3, 8 y 14) siguen sin dibujo.
- La página exacta de Craig y un libro de topografía con página: hay que abrirlos fuera de esta sesión.

**Para la sesión** (archivos compartidos o de otros): el tema «Teoremas de Ptolomeo y Viette» en
`catalogo/cursos/geometria.json` y `plantillas/geo-relaciones-metricas/plantilla.json`; `npm run catalogo` (glosario con
«Viète»); el `junto()` vacío de las otras unidades; los distractores a menos del 2 % del generador vienen de
`nucleo/predicciones.js` (`armar` con `enEscala`): 476 de 7 500 problemas, por ejemplo «18 cm» junto a «≈ 18,3 cm».
