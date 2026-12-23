# Auditoría de contenido: «Áreas y líneas notables con trigonometría» (trigonometria.areas-y-lineas-notables)

23 dic 2026. La hizo un auditor que no escribió la unidad (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`, Etapa 18,
parte 2, árbol `mesa-e18`). Se revisó idea por idea contra `docs/plan-calidad.md` §3, `docs/molde-unidad.md` §10 y
`docs/metodo/unidad/reglas-validador.md`. Decisiones del constructor: `docs/etapa18/propuesta-trigonometria.areas-y-lineas-notables.md`.

**Qué se revisó.**
- **La teoría** (`contenido/teoria/trigonometria/areas-y-lineas-notables.js`): las 5 ideas con sus momentos, los 75 ejemplos,
  las tres «En el mundo», el glosario y la cabecera (tabla de letras y mapa de colores).
- **La práctica:** `plantillas/trig-areas/` (generador con los constructores de «Ahora tú», juez propio, casos y papel de 8).
- **La pieza** `nucleo/kit/piezas/trig-area.js` y su prueba.
- **Lo compartido:** `arl-01` y `arl-02` de la reserva de `catalogo/pruebas/trigonometria.json` (las dos formas de cada uno,
  rehechas a mano) y el bloque `prediccionARL` de `nucleo/avance.js` (sin cometer todavía, en el árbol).
- **Validador con `calidad: 2` simulada**, 200 semillas: 0 avisos al empezar; 0 al cerrar.

## Cuentas rehechas aparte

**(a) No me fié del juez.** `plantillas/trig-areas/juez.js` lo escribió el mismo constructor; rehíce todo con un script en
Python (`juez_aud.py` en el scratch del auditor) que no carga la unidad, ni el generador, ni el juez: lee el texto que ve el
alumno (pregunta y opciones) y calcula por otro camino. Áreas con ½bc·sen y Herón; ángulos de la mitad con la ley de cosenos
y `acos` (no con las fórmulas de semiángulo); circunradio con a/(2 sen A); pie de la bisectriz con coordenadas (corte de la
bisectriz con BC); largo de la bisectriz con coordenadas (punto D = (bB + cC)/(b + c)); 37° y 53° con 3/5 y 4/5.

| Qué | Cuántos | Resultado |
| --- | --- | --- |
| «Ahora tú», 200 semillas por idea (los 15 tipos) | 1000 casos | Todas las correctas bien; ninguna opción repetida |
| «Así se resuelve», 200 semillas por idea | 1000 casos (y la aproximación «unos …» de Herón) | Bien |
| Práctica `trig-areas`, 200 semillas por tipo | 3000 casos | Bien; la copia de los constructores es idéntica a la de la unidad (los 6 bloques, contiguos) |
| `al-incluido`: que b, c, B y C cumplan la ley de senos | 400 | Bien (ningún triángulo imposible) |
| `ra-circ`: que el área dada sea la de Herón | 400 | Bien |
| Los 75 ejemplos, a mano (cada respuesta y, en nivel 3, la explicación de cada alternativa) | 75 y 30 × 4 | Respuestas bien; **2 explicaciones mal** (M1) |
| Misiones (12 m² con lados 5–9; r = 2 con 6–10; áreas iguales en BD = 3,5 con paso 0,5; 600 cm² con 30°/150°; mayor área en 100°) | 5 | Bien, todas alcanzables y no cumplidas al abrir |
| Predice (5) y «En el mundo» (3) con sus `siFuera` | 8 | Bien (r = 4 contra 3; BD = 35/13; √720 ≈ 26 5/6; 480/96 = 5) |
| `arl-01` y `arl-02`, dos formas | 4 | Bien: 16√3 y 9√3; r = 4 y 6; R = 15,625 y 85/6 como distractores |

**(b) La copia de la práctica.** Comparé línea por línea los bloques `<<CASOS…CASOS>>` y `<<CASO1…CASO5>>` de la unidad con lo
que hay entre `>>> COPIADO` y `<<< FIN` del generador: iguales y contiguos. Tras las correcciones (DN.n345) se copió el mismo
cambio en los dos lados y la prueba de copia sigue en verde.

**(d) Fuentes de «En el mundo».** La red de la sesión deja buscar pero no abrir páginas.
- **Heath:** cotejada por búsqueda en el texto de *A History of Greek Mathematics*, vol. II, *From Aristarchus to Diophantus*
  (1921): Herón usa el triángulo 7, 8, 9, llega a √720 y lo aproxima por 26 5/6 (en el original, 26 ½ ⅓). Todo cuadra.
- **Orton y Hughes:** cotejada la obra (*Pottery in Archaeology*, 2.ª ed., Cambridge University Press, 2013) y el método del
  diámetro del borde con una tabla de arcos (rim chart). El paso de «tres puntos y la circunscrita» es la cuenta de la unidad,
  presentada como «la misma idea con cuentas»: bien.
- **Ghilani y Wolf:** cotejado que *Elementary Surveying* (16.ª ed.) tiene el capítulo 12, «Area», con área por división en
  figuras simples; **no** pude ver el texto del capítulo. «Método de radiación» no es el nombre de ninguna sección (el
  levantamiento radial está en el capítulo 9). Se corrigió la cita (B4). Lo del área de un triángulo con dos lados y el
  ángulo comprendido en topografía lo confirman manuales de campo (FAO, apuntes de topografía), pero el libro citado queda
  **cotejado solo en su capítulo, sin cotejar en su texto**.

## Hallazgos

### Graves
Ninguno: no encontré una respuesta falsa ni un ejercicio sin lo que necesita.

### Medios

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 10 (cuentas) | idea 1, ejemplos 12 y 14 | «24√2 dm² usa 45°»: con 45° sale 12√2 (24√2 es 45° **y** sin la mitad). «20 cm² usa el seno de 30°»: con sen 30° sale 10; 20 deja fuera el seno | Corregidas las dos explicaciones |
| M2 | niveles (molde §3) | idea 4, ejemplos 13–15 | El 15 (n3) es el mismo problema que el 4 (n1): catetos 3 y 6, bisectriz 2√2. El 14 (n3) usa el triángulo 5-7-8 del 10 (n2) y da la misma √21. El 13 (n3) es el 9 (n2) con otros números | Tres ejemplos nuevos de examen: áreas con BD = 2·DC y una diferencia (45 cm²); mediana del 7-8-13 con B = 120° (√93); un cateto desde la bisectriz del ángulo recto (6) |
| M3 | 13 y (c) | toda la unidad y la práctica | 37° y 53° salen como «sen 53° = 4/5 (convención del examen)» o sin nota (`DN.not`, en todo «Ahora tú» y la práctica): nunca se dice que son los ángulos del 3-4-5 ni que están redondeados | Dato nuevo `DN.n345`: «37° y 53°: los ángulos del triángulo 3-4-5, redondeados (convención del examen)», en todo ejercicio que da 37° o 53° (unidad, práctica y papel); prueba propia |
| M4 | 13 (paso hecho) | idea 1, ejemplos 2 y 10; idea 5, ejemplo 4 | «sen 150° = sen 30° = 1/2», «sen 127° = sen 53° = 4/5»: la reducción, que es lo que la idea 1 enseña, va hecha en Datos | Datos con `sen(180° − x) = sen x` y el valor del ángulo agudo |
| M5 | 3 y 5 | idea 5, ejemplo 4 | «uno de sus ángulos mide 150°»: dice un ángulo del cuadrilátero; la cuenta usa el de las diagonales | «y forman un ángulo de 150°» |
| M6 | 3 y molde §3 (un rótulo no toca una línea) | idea 5: Lee, juego, ejemplos 1–4 y 8 | `cuadFig` ponía la medida de d₁ encima de KM (el comentario decía «bajo») y la de d₂ junto al lado KL: «12 m» sobre LN, «10 m» cruzado por KL, «10 cm» junto a los lados del rectángulo. El lector leyó lados | Colocación con medida: cada medida junto a su varilla, en el primer sitio donde su caja no toca ningún lado, varilla, vértice ni el rótulo del ángulo; si no cabe (rombo chico), arriba con su nombre («KM = 8 cm»). Prueba en px con la caja del SVG en ejemplos y en los 9 estados del juego |
| M7 | papel (regla `papel-unidades`, `papel-datos`) | ficha: `caso-ambiguo` y `trig-oblicuangulos` | Con `calidad: 2`, la regla del papel marca 20 y 16 problemas: son plantillas compartidas con «Triángulos oblicuángulos» y sus problemas no dicen de qué unidad son ni traen Datos | **No lo toqué** (son de la otra sesión). Al integrar: o se etiquetan sus problemas con `"unidades": ["trigonometria.triangulos-oblicuangulos"]`, o se quita esta unidad de su `unidades`. Sin eso, la marca `calidad: 2` no pasa el papel |

### Menores

| # | Dónde | Qué | Estado |
| --- | --- | --- | --- |
| B1 | idea 4, Predice | El `siFuera` de «Más cerca de C» empezaba con «Es al revés» (no dice qué hizo bien) | Corregido |
| B2 | idea 4, ejemplo 11 (n3) | Repite el procedimiento del 6 (n2): bisectriz con A = 120° | Queda (cambia el número; menor) |
| B3 | idea 3, ejemplo 10 | Es un ejercicio de ley de senos (a/sen A = 2R), que es de «Triángulos oblicuángulos» | Queda: usa la unidad anterior y no la adelanta; se anota para el cruce con la otra sesión |
| B4 | idea 1, «En el mundo» | Cita «(método de radiación)», que no es una sección del libro | Corregida: «16.ª ed., Pearson, capítulo 12 («Area»)» |
| B5 | práctica | Algunas respuestas salen como «336/5 cm²» (fracción para un área) | Queda (es exacta; decisión de estilo) |
| B6 | idea 5, Predice | Dos distractores comparten el código CUAD-CRUCE | Queda (regla «a mano», no automática) |
| B7 | idea 1, ejemplo 13 | «2/3 divide 30 entre 45»: el 45 no sale de ningún dato | Queda (la cuenta da 2/3; la explicación es pobre) |

**(e) Cruce con «Triángulos oblicuángulos».** En este árbol está su versión vieja (otra sesión la rehace). Esta unidad la
pone en `requiere` (catálogo) y trae la ley de senos con 2R y la de cosenos en Datos cada vez; no las vuelve a enseñar ni
adelanta proyecciones, tangentes ni rumbos. Lo único que se pisa es B3. No toqué esa unidad.

## Lo que está bien y hay que copiar al molde
- Juez de práctica por coordenadas y prueba de la unidad que mide cada ejemplo con cordón y cortes: no hay ninguna
  respuesta que dependa de la fórmula que enseña.
- La misión de la idea 1 (grilla de 25° en 25° desde 25°: ningún par suplementario a la vista) y la de la idea 4 (la
  bisectriz no está en la grilla): el juego no regala la predicción.
- Datos con las fórmulas entre las que se elige (S = p·r, abc/(4R) y rₐ(p − a) juntas en el R − r).

## Reglas que faltan en el contrato o el validador

| Regla | Qué pediría | ¿Automática? |
| --- | --- | --- |
| `datos-reduccion` | Un dato no trae «sen X° = sen Y°» (la reducción hecha) cuando la unidad enseña la reducción | Sí: regex en Datos |
| `notable-aproximado` | Si un ejercicio da 37° o 53° (o 16°, 74°), sus Datos dicen que son del 3-4-5 (7-24-25) y redondeados | Sí |
| `rotulo-linea` | Un rótulo de un ejemplo no toca ningún segmento de su figura (caja del texto contra segmentos, en px) | Sí, en la pieza (`cajas` + segmentos) |
| `nivel3-repite` | Un ejemplo de nivel 3 no tiene la misma respuesta y los mismos números que uno de nivel 1 o 2 de su idea | Sí, aproximada |

## Correcciones (23 dic)

Hechas por el mismo auditor (paso 3 del cierre). Cada una con su prueba, que falla con la versión del commit `2a037245`
(comprobado corriendo la prueba nueva contra esa versión: 4 fallas).

- **M1:** las dos explicaciones corregidas (24√2 = 45° y sin la mitad; 20 = sin el seno).
- **M2:** ejemplos 13, 14 y 15 de cevianas rehechos; sus cuentas, medidas aparte en la prueba (cordón con A = (1, 30) y
  diferencia 15; `porLados(8, 13, 7)` y la distancia de A a M; búsqueda del cateto que da una bisectriz de 4√2). Prueba:
  «los ejemplos de nivel 3 de cevianas no repiten…».
- **M3:** `DN.n345` en la unidad y en la copia del generador; 9 + 6 usos y los 5 ejemplos con 37° o 53°; papel
  regenerado (`node herramientas/papel-generador.js trig-areas`). Prueba: cada ejemplo con 37° o 53° dice «3-4-5».
- **M4 y M5:** Datos y enunciado corregidos. Prueba: ningún Dato con «sen X° = sen Y°»; el ejemplo 4 no dice «uno de sus ángulos».
- **M6:** `cuadFig` busca para cada medida un sitio **dentro del papel** donde su caja no toque lados, varillas, vértices ni el
  rótulo del ángulo; en los cuadriláteros de los ejemplos no cabe y la medida va arriba con su nombre («KM = 12 m», «LN = 10 m»);
  la cometa del juego lleva siempre «d₁ = KM» y «d₂ = LN» arriba (el lienzo no cambia de alto entre estados). Prueba:
  «cuadrilátero: los rótulos de las diagonales no tocan ninguna línea». De paso: la copia de la ventana era superficial y
  agrandaba la ventana común `VK` en cada dibujo; se copia entera.
- **Ancho a 390 px** (`herramientas/ecuaciones-ancho.js`): dos renglones nuevos se partían después de «=»; corregidos, «todo cabe».
- **B1, B4:** corregidos.
- **M7:** pendiente para la sesión que integra (archivos de la otra sesión).
- Validador simulado con `calidad: 2` en 200 semillas: 0 avisos. Pruebas: unidad (11), pieza (6), práctica, en verde.
  `contenido/teoria/teoria.test.js`: 163 de 164; la que falla es `app/datos/glosario/razonamiento-verbal.json` sin
  regenerar, de otra unidad (se arregla con `npm run catalogo` al integrar).
