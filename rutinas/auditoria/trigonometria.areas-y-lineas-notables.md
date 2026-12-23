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

## Segunda auditoría (23 dic)

Independiente de la primera: otro auditor, que leyó el informe de arriba solo al final. Árbol
`e18/trigonometria.areas-y-lineas-notables`, puerto 4208. No marca `calidad: 2` ni sube `VERSION`.

### Cuentas rehechas (por otro camino)

Script propio en Node (`geo.js`, `chk.js`, `chkrs.js`, `chkpr.js`, `mis.js` en la carpeta de salida de la sesión) que no usa
el juez de la práctica ni las fórmulas de la unidad: arma cada triángulo con coordenadas y mide (área por cordón, inradio
como distancia del corte de bisectrices a un lado, circunradio como distancia del corte de mediatrices a un vértice, exradio
por el excentro, pie de la bisectriz partiendo el ángulo en dos, medianas y cevianas como distancias). 37° y 53° con
atan(3/4) y atan(4/3), comparados con la convención 3/5 y 4/5.

| Qué | Cuántos | Resultado |
| --- | --- | --- |
| «Ahora tú», 200 semillas × 5 ideas (15 tipos) | 1000 | 0 fallas. Todo triángulo cumple la desigualdad triangular; en `al-incluido` los ángulos calzan con los lados (ley de senos); `cu-dos` nunca suma 180° o más; ningún distractor a menos de 2 % de la correcta |
| «Así se resuelve», 200 semillas × 5 | 1000 | 0 fallas (son 6 casos distintos por idea, en ciclo) |
| Práctica `trig-areas`: 200 semillas × 15 tipos, 30 casos de `casos.json` y los 8 de papel | 3038 | 0 fallas |
| Los 75 ejemplos, a mano (respuesta, pasos y la explicación de cada alternativa en nivel 3) | 75 | Todos bien |
| Papel de `trig-oblicuangulos` (8) | 8 | Bien |
| Misiones (5) y retos del laboratorio (12) | 17 | Las misiones, bien. **Un reto no se podía lograr desde donde abre la mesa (M1)** |

Casos distintos de «Ahora tú» en 200 semillas: 149, 121, 127, 125 y 190.

### Hallazgos

**Graves:** ninguno.

**Medios**

| # | Dónde | Evidencia | Estado |
| --- | --- | --- | --- |
| M1 | Laboratorio, mesa «Bisectriz contra mediana», reto 2 | «Pon D justo en el pie de la bisectriz» pedía el pie exacto; D avanza de 0,25 en 0,25 y con el b de entrada (7) el pie cae en 3,33. Solo se lograba con b = 5 u 11, y el reto no lo decía | Corregido: vale la marca más cercana al pie, con cualquier b. Prueba nueva (recorre todas las posiciones de las tres mesas) |
| M2 | Papel de `trig-oblicuangulos` (es M7 de la primera auditoría, que quedó pendiente) | Sus 8 problemas no traían Datos: con la unidad en calidad 2 falla `papel-datos` en los 8 | Corregido: cada problema con su lista `datos`. La plantilla ya solo sirve a esta unidad (ver «Lo compartido»). Prueba nueva |
| M3 | Laboratorio, las tres mesas (regla 4) | Los colores no son los de la teoría: el ángulo A va en naranja (teoría: carmín), S en carmín (violeta), h en verde (naranja). En la mesa 1, «h = 5,2» toca el círculo de B y «b = 5» pisa la base | **No se tocó**: la propuesta conserva el laboratorio y sus colores tienen otro dueño. Queda para Gerson |
| M4 | Laboratorio contra la regla 3 | La consigna de la mesa 1 («Busca dos ángulos de igual área») y su reto 4 adelantan la Predice de la idea 1; el reto 2 de la mesa 2 (el triángulo que se aplana) adelanta la de la idea 2 | No se tocó: el laboratorio es exploración libre (excepción del 15 nov). Se anota por si Gerson quiere que el laboratorio se abra después de la idea |

**Menores**

| # | Dónde | Qué | Estado |
| --- | --- | --- | --- |
| B1 | idea 3, ejemplo 7 | Datos daba «El área del equilátero de lado 6 es 9√3 cm²» (un paso hecho) | Corregido: Datos con p y Herón; el área se halla en el resuelto |
| B2 | idea 5, ejemplo 14 | Datos daba «La diagonal de un rectángulo de 8 por 6 mide 10» | Corregido: Datos dice que las diagonales son iguales y salen de Pitágoras |
| B3 | idea 4, Predice | «a = 7 m» en tinta y b, c en turquesa: los tres son lados dados | Corregido (turquesa) |
| B4 | idea 3, Predice | «84 m²», «7 m» y «24 m» de la segunda plaza siguen juntos (lo vio el primer lector); en pantalla ancha se leen | Queda |
| B5 | idea 4, Mira paso 1; idea 3, Mira | «h» toca el lado c; «I» y «r» pegados al radio | Queda |
| B6 | idea 2, regla | «B», «5» y «9» en la base: «B» sobre «5» se lee «B5» | Queda |
| B7 | ideas 3 y 4 | 1 y 2 ejemplos con figura de 15 (otras unidades de calidad 2 de la rama andan igual) | Queda; a Gerson si quiere más dibujos |
| B8 | idea 2, ejemplo 10; idea 1, ejemplo 11 | √728 ≈ 26,98 sin calculadora; trae cos 60°, que no se usa | Queda |
| B9 | «Así se resuelve» | 6 casos distintos por idea; Datos largos (tabla de senos que el caso no usa) | Queda |

### Lo corregido por la primera auditoría, comprobado

M1 (explicaciones de los ejemplos 12 y 14 de la idea 1), M2 (ejemplos 13 a 15 de cevianas), M3 (`DN.n345` en todo ejercicio
con 37° o 53°), M4 y M5 (Datos sin la reducción hecha; «forman un ángulo de 150°»), M6 (rótulos de las diagonales), B1 y B4:
todos están como dice el informe, y sus cuentas vuelven a salir. M7 se cierra aquí (M2 de esta sección). B7 (la explicación
«2/3 divide 30 entre 45») sigue pobre.

### Lo compartido con «Triángulos oblicuángulos»

Los dos ejercicios que las dos unidades comparten son plantillas de práctica, no ejemplos ni pares de la prueba:

1. **`caso-ambiguo`** (escena «El compás del caso ambiguo»). Está en las dos fichas del catálogo. **Encaja en Triángulos
   oblicuángulos**: el caso ambiguo es una idea de esa unidad, 8 de sus 10 problemas de papel son de ella y los pares
   tri-09 y tri-10 también. Aquí solo aporta p9 (área con dos lados y 150°) y p10 (13-14-15: área y R), que `trig-areas`,
   la práctica propia, ya cubre. No hizo falta reemplazarla: esta unidad ya tiene su práctica propia. Sacarla de la ficha
   exige tocar archivos de la otra unidad, así que **no se tocó**. Parche para quien integra: quitar
   `"trigonometria.areas-y-lineas-notables"` de `plantillas/caso-ambiguo/plantilla.json`, quitar `"caso-ambiguo"` de la
   ficha de esta unidad en `catalogo/cursos/trigonometria.json`, pasar p9 y p10 a la otra unidad (o quitarlos) y
   `npm run catalogo`.
2. **`trig-oblicuangulos`** (generador «cosenos, senos, tangentes y áreas»). La otra unidad ya la soltó: su
   `plantilla.json` solo nombra esta. **Se queda aquí**: la mayoría de sus tipos son de esta unidad (área con dos lados y el
   ángulo, bisectriz, ceviana, circunradio, lado mínimo con área fija). Trae tres tipos que son de la otra (faro con ley de
   cosenos, ley de tangentes, doblez de la hoja); se dejan como repaso de la unidad anterior, con sus Datos.

Coincidencias de contenido (ninguna es copia; se anotan): el tipo `ce-cos` y los ejemplos 5 y 8 de cevianas (ceviana con
ley de cosenos y B = 60°, por ejemplo AB = 3, BD = 5 → √19) son el mismo ejercicio que el ejemplo 15 de «ley de cosenos» de
la otra unidad (AB = 5, B = 60°, BD = 3 → √19); el ejemplo 14 de cevianas (7, 8, 13) parte del triángulo de su ejemplo 6, y
el 10 (8, 5, 7), del de su ejemplo 5. Aquí son cevianas, que es de esta unidad: se quedan. Los pares `arl-01`, `arl-02`,
`tob-01` y `tob-02` no comparten nada.

### «Ver el camino» (`contenido/camino/trigonometria/areas-y-lineas-notables.js`), solo reporte

No hay contradicción de fórmulas: usa p, r, d₁, d₂, θ, S = p · r, la bisectriz por áreas y sen(180° − A) = sen A como la
teoría. Sí difiere en notación y color:
- **Colores:** S va en naranja (`c-o`) y la incógnita x en carmín (`c-h`). En la teoría, S es violeta, el carmín es de los
  ángulos y el naranja, de los largos calculados.
- **Letras:** la bisectriz se llama x (teoría: t); el cuadrilátero es ABCD (teoría: KLMN, porque A, B, C y D ya tienen
  dueño); D es un punto de AB o el extremo de la mediana doblada (teoría: el pie de la ceviana sobre BC); I y K se usan
  como vértice o pie (teoría: I es el incentro y K un vértice del cuadrilátero); dice «radio» donde la teoría dice «inradio».
- «Dobla la mediana» no está en la teoría: la complementa.

### «En el mundo»: cada dato con su fuente

| Idea | Dato | Fuente citada | Estado |
| --- | --- | --- | --- |
| 1 | El topógrafo mide distancias y ángulos desde un punto y suma triángulos con S = ½ b c sen A | Ghilani y Wolf, *Elementary Surveying*, 16.ª ed., cap. 12 | **No verificado**: archive.org tiene la ficha de una edición de 2012, sin texto abierto |
| 2 | Herón, *Métrica*: triángulo 7, 8, 9; √720 ≈ 26 5/6 | Heath, *A History of Greek Mathematics*, vol. II | **Verificado** en el texto de archive.org (`historyofgreekma029268mbp`, pp. 323-324): «the triangle 7, 8, 9», Δ = √(12 · 5 · 4 · 3) = √720, 720/27 = 26⅔, más 27, la mitad: 26 ½ ⅓ |
| 2 | «Hace unos 1900 años» | (misma) | No verificado en la fuente; es la datación corriente (siglo I) |
| 3 | El diámetro de la boca de una vasija se estima comparando el borde con una tabla de arcos | Orton y Hughes, *Pottery in Archaeology*, 2.ª ed., Cambridge, 2013 | **No verificado**: la ficha existe en archive.org (`potteryinarchaeo0000orto`), sin texto abierto |
| Historia | Brahmagupta, 628, área del cuadrilátero inscrito | MacTutor | **Verificado** en mathshistory.st-andrews.ac.uk/Biographies/Brahmagupta/: año 628 y las fórmulas del cuadrilátero cíclico |

Las ideas 4 y 5 no tienen «En el mundo».

### Capturas

Claro y oscuro, celular y 1366, de los 8 momentos de cada idea, los 75 ejemplos, el glosario y el laboratorio (460 capturas,
sin errores de página). `herramientas/ecuaciones-ancho.js` a 390 px: «todo cabe» (50 pantallas, 388 renglones). En oscuro y
en ancho no hay nada cortado ni ilegible; lo encimado es lo de B4 a B6 y lo del laboratorio (M3).

### Decidido por la sesión, Gerson revisa después

- El reto del pie de la bisectriz acepta la marca más cercana (en vez de obligar a cambiar b).
- `trig-oblicuangulos` se queda en esta unidad con sus tres tipos de la unidad anterior; `caso-ambiguo` debería salir de la
  ficha (parche arriba).
- El laboratorio sigue con sus colores viejos y abierto antes de las ideas (M3 y M4).

### Reglas que propongo

| Regla | Qué pediría | ¿Automática? |
| --- | --- | --- |
| `reto-alcanzable` | Todo reto del laboratorio (de un solo estado) se logra en alguna posición de los controles y, si no nombra un control, con los demás en su valor de entrada | Sí (la prueba nueva de esta unidad lo hace) |
| `datos-resultado` | Un Dato no es un resultado con los números del enunciado («El área de… es 9√3») | Aproximada, por regex |
| `laboratorio-colores` | Las letras del laboratorio llevan el color que tienen en el mapa de la unidad | Sí |

### Pruebas

- Unidad: 14 pruebas (3 nuevas), pieza 6, práctica `trig-areas` y `trig-oblicuangulos`: 72 de 72 en verde.
- `contenido/teoria/teoria.test.js` con el patrón de la unidad: 1 de 1. Reglas de papel y catálogo: 68 de 68.
- Validador con `calidad: 2` simulada, 60 y 200 semillas: 0 avisos.

### Cierre de la segunda auditoría (23 dic, segunda ronda)

Encargo de la sesión coordinadora (Gerson delegó: lo dudoso se decide con la opción recomendada y se anota; un dato sin
fuente se quita). Esta ronda cambia lo que la sección de arriba dejó «para Gerson».

- **Fuentes.** Idea 1: salió Ghilani y Wolf (no cotejable) y entró una fuente cotejada en su texto: Breed y Hosmer, *The
  Principles and Practice of Surveying* (Wiley, 1906), art. 366, «Area by Triangles», pp. 336-337, en archive.org
  (`principlesandpr00hosmgoog`): el instrumento en medio del campo, los ángulos entre las esquinas y «Area = ½ a b sin C».
  El texto ya no habla de la «estación total» ni del «error de un grado». Idea 2: «Hace unos 1900 años» pasó a «En la
  Antigüedad» (Heath dedica un apartado a la fecha de Herón, que está en disputa). Idea 3: **se quitó «En el mundo»** (el
  dato de las vasijas, de Orton y Hughes, no se pudo cotejar). Quedan dos «En el mundo», los dos con fuente cotejada.
- **M3, colores del laboratorio (regla 4).** Las tres mesas llevan los colores de la teoría: ángulos en carmín, lados en
  turquesa, largos calculados (h, t, el punto D) en naranja y S en violeta; p va sin color, como en la teoría. Ya no hay
  verde en la unidad. Los colores eran de la propia unidad (no de una pieza compartida). En la mesa 1, «h = …» va encima de
  la manija de B y «b = …» debajo de la de C; la ventana creció para que quepan en todas las posiciones.
- **M4, regla 3 en las mesas.** Mesa 1: la consigna ya no pide «dos ángulos de igual área» y el reto de casos guardados
  pasó a «mismo ángulo, lados distintos e igual área». Mesa 2: ahora se llama «Herón con tres lados»; salieron los retos de
  «lados que no cierren» y «p menos el lado mayor justo cero», entró «p menos el lado mayor valga 2», y la lectura de un
  caso que no cierra da los números sin la conclusión. Mesa 3 (no estaba en el encargo; mismo criterio): abre en el
  isósceles, el primer reto pide separar la bisectriz de la mediana y ningún texto dice hacia qué lado cae el pie. El
  alumno puede armar los tres casos; la mesa no los abre, no los pide y no los explica.
- **Ejercicio compartido.** `caso-ambiguo` salió de la ficha de esta unidad: se quitó de `plantillas/caso-ambiguo/plantilla.json`
  y de `catalogo/cursos/trigonometria.json`; sus problemas p9 y p10 quedaron con la etiqueta de Triángulos oblicuángulos, la
  única unidad de la plantilla (que la conserva en su ficha); `npm run catalogo`.
- **Lector en frío real** (informe en `rutinas/frio/`): corregido lo que pesaba; ver ahí.

Pruebas nuevas: «cierre 2» (fuentes; colores y rótulos del laboratorio en todas las posiciones de la mesa 1; regla 3 en las
tres mesas). Decidido por la sesión, Gerson revisa después: quitar el «En el mundo» de la idea 3 en vez de buscarle otro
dato; el cambio de retos y de nombre de la mesa 2; la mesa 3 abre en el isósceles.
