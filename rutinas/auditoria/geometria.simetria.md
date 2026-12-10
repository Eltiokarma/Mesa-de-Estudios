# Auditoría de contenido: «Simetría en el plano y en el espacio» (geometria.simetria)

10 dic 2026. Auditor externo de la Etapa 15 (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió
la unidad: el constructor se cortó a medias por límite de créditos y este mismo agente terminó lo que faltaba
(`docs/etapa15/decisiones.md`, sección de geometría). Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md`
§10. Reglas automáticas: `docs/metodo/unidad/reglas-validador.md`. Decisiones: `docs/etapa15/propuesta-geometria.md` §9.

**Qué se revisó.**
- La teoría `contenido/teoria/geometria/simetria.js` (sin `calidad: 2`): 4 ideas (`simetria-axial`,
  `simetria-central`, `dos-reflejos`, `simetria-plano`) con Lee, Juega, Predice, Mira, La regla, En el mundo, Así se
  resuelve y Ahora tú; 60 ejemplos; glosario de 22 términos; laboratorio.
- La práctica `plantillas/geo-simetria` (generador de 12 tipos, 16 casos, papel de 8) y la ficha de la escena vieja
  `simetria` (en «rehacer»).
- Los ítems `sim-01` y `sim-02` de `catalogo/pruebas/geometria.json` (reserva) y su verificador en
  `catalogo/pruebas/verificar.js`.
- Capturas a 390 px de los momentos de las 4 ideas y de los 60 ejemplos (`--entera --lector`), antes y después de
  corregir.

**Cuentas rehechas aparte** (scripts propios en el scratchpad, sin el código de la unidad):
- Los 60 ejemplos, uno por uno (simétricos con la regla de cada eje hecha a mano, distancias con Pitágoras, áreas y
  perímetros, planos de sólidos contados por clases): 60/60 bien.
- Las 4 predicciones con el valor de cada distractor (idea 1: (1; 5), (−3; 1) en horizontal, (5; 9) en vertical, (3; 3)
  el pie; idea 3: media vuelta; idea 4: 9 = 3 + 6, y 3, 6, 12 como dicen sus `siFuera`), las 4 misiones (P′ en (5; 1)
  con el doblez en x = 1; O(1; 1) para P′(4; 3); espejos a 1,5 para avanzar 3; altura 2,5 para PP′ = 5) y las 4
  preguntas de «En el mundo» (la A, la media vuelta, 2 · 60° = 120°, un plano en la taza): todo bien.
- 200 semillas de «Ahora tú» y 200 de «Así se resuelve» por idea (1600 casos), leyendo el enunciado y resolviéndolo
  con un lector de 37 patrones propio: 1600/1600 bien, una sola correcta, ningún distractor igual a la respuesta.
- El papel de `geo-simetria` (8) y sus 16 casos: bien.
- Los ítems `sim-01` (A: 15 m; B: 25 m) y `sim-02` (A: 6 planos; B: 4 planos), con cada distractor; el verificador halla
  el mínimo por búsqueda numérica del punto de contacto, sin reflejar, y los planos con `nucleo/solidos3d.js`.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso, o la unidad no se puede integrar)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| A1 | Prueba del curso | `catalogo/pruebas/geometria.json`, `sim-01` y `sim-02` | `pruebas.test.js` fallaba en geometría: seis códigos de error fuera del diccionario, `sim-02A` con `lados = 4` como dato visible que no está en el enunciado, y `sim-01A`/`sim-01B` repetían el canal del generador (86 % de palabras en común; los mismos números 3, 4 y 8). `sim-02B` era, palabra por palabra, el prisma triangular del generador. | Ítems rehechos en otros contextos (laguna y huerta, caseta y pileta; pisapapeles pentagonal y carpa triangular), errores al diccionario con respaldo «hipótesis», `lados` en `modelo`, distractor «el doble del ancho» (sin error real detrás) cambiado por «el segmento AB, que no toca la recta». |
| A2 | 10 (nada encima) | figuras de los ejemplos, «Así se resuelve» y «Ahora tú» de las ideas 1 y 2; Mira y la revelación de la Predice 1 | Medido con script: 143 rótulos sobre un trazo en 191 figuras. «P(−1; 5)» cruzaba el eje y y tapaba su nombre («y»); «y = 1» quedaba sobre los ejes de coordenadas; «P(5; 1)» sobre la perpendicular PM al revelar; «P′(1; 5)» sobre el eje y; «P″» sobre el espejo s; «P′» sobre el segmento OP′ del juego de la idea 2. La prueba de la unidad solo medía rótulo contra rótulo y contra punto. | Los rótulos de `fig2` se acomodan solos (prueban lugares alrededor del punto, y los extremos del eje turquesa) y los de las figuras fijas se movieron a mano. Prueba nueva: ningún rótulo pisa un eje de coordenadas ni un segmento (0 de 258 figuras). |

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 10 y 13 (ecuaciones) | La regla de las ideas 1, 2 y 4 | En la captura a 390 px, «recta x = h: (x; y) → (2h − x; ⏎ y)», «(x; ⏎ 2k − y)», «centro O(h; k): (x; y) → ⏎ (2h − x; 2k − y)» y «plano z = c: … (x; y; ⏎ 2c − z)» se partían a la mitad o después de la flecha. | Idea 1 sin la palabra «recta» delante de cada eje; en las ideas 2 y 4, el nombre de la referencia en su renglón y la fórmula en el siguiente. |
| M2 | 3 (presentar antes) y 5 («Vale si») | Idea 2, La regla | El «Vale si» traía notas y no condiciones, y lo que enseñaba (rectángulo y rombo: centro y 2 ejes; cuadrado: 4; polígono regular de n lados: n ejes y centro si n es par) no aparecía antes en Mira; lo usan el ejemplo 11 y «Ahora tú». | Un quinto paso de Mira lo dice con las dos pruebas recién hechas. |
| M3 | 10 (dibujo) | Juego de la idea 4 | Al abrir, la canica a altura 1: P, H, P′, las dos manijas y los rótulos «1» de los dos tramos quedaban amontonados en unos 40 px; «H» y el «1» de abajo se pisaban. | La canica empieza a altura 2; los tramos PH y HP′ llevan marcas de igual en vez del número (la lectura ya lo dice). La regla y los ejemplos que usan la misma figura ganan las marcas. |
| M4 | 19 («En el mundo») | Idea 1, fuente | «En el Perú lo pide la norma técnica … del MINSA (NTS 051). Cita por verificar.» Busqué la NTS N.º 051-MINSA/OGDN-V.01 (R. M. 953-2006/MINSA): solo aparece en resúmenes y diapositivas, que sí dicen «Ambulancia» escrita en reversa en el frente; el texto oficial no se pudo abrir desde aquí. | La fuente ya no cita la norma: «Rotulado habitual de las ambulancias, que se ve en el frente de las del Perú y de muchos otros países». Si aparece el PDF oficial, se puede volver a citar. |
| M5 | 10 (nada encima) | Juego de la idea 1 y Lee | El rótulo «doblez» quedaba sobre el borde inferior de la hoja. | Sube dentro de la hoja. |

### Baja (estilo)

| # | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- |
| B1 | Idea 2, «En el mundo» | «ese gesto les avisaba a los demás jugadores que tenías una figura» es la razón que se cuenta (Britannica y la IPCS hablan de no tener que girar la carta), no un hecho medido. | «se cuenta que ese gesto…». Fuente: IPCS y Britannica («Playing card»: figuras de dos cabezas, siglo XIX). |
| B2 | Idea 3, «En el mundo» | La investigación hablaba de «periscopio (Brewster 1817)»; en la unidad, Brewster va con el caleidoscopio, que es lo correcto: patente británica n.º 4136, de 1817 (Britannica; Wikipedia, «Kaleidoscope»). El periscopio no lleva fecha ni autor. | Fuente con el número de patente. |
| B3 | Predice 2 | «O» quedaba sobre la diagonal BD. | Rótulo corrido hacia abajo, entre las diagonales. |
| B4 | Idea 3, «Ahora tú» | Los errores de traslación («la figura avanzó lo que separa los espejos») usan el código `GE-SIM-angulo` del giro. Es el mismo error (contar un solo reflejo), con otro nombre. | Sin cambio; anotado. |
| B5 | Juego de la idea 1 | El control dice «doblez en x = 0», pero la hoja no muestra ejes ni origen. La lectura en palabras («P a 3 del doblez») sí se entiende. | Sin cambio; para Gerson. |
| B6 | Fugas de forma (medidas con script, en letras y en palabras) | Predice y «En el mundo»: la correcta es la más larga en 2 de 8 (idea 2 «En el mundo», por 2 letras) y la más corta en 1 (Predice 3, por 3 letras). «Ahora tú» (200 semillas por idea): la más larga en letras 0 a 16 %, la más corta 0 a 14 %, nunca la única más larga o más corta en palabras. La app baraja las opciones. | Sin cambio: dentro del azar. |
| B7 | Ítem `sim-02B` | El prisma triangular también sale en la práctica (con otras palabras). Es el único otro de base impar en `nucleo/solidos3d.js`. | Anotado en la propuesta (decisiones del cierre). |

## Lo que se miró en las capturas

Idea 1: «eje» se presenta en Lee (tarjeta 2) antes de que reemplace a «doblez»; «P(5; 1)» tiene aire en la Predice
(la nota de la sesión está cumplida). Ideas 2 a 4: Predice sin la respuesta en el dibujo; Mira y regla con la misma
figura. Los 60 ejemplos: tarjetas completas, ninguna pantalla de error ni repetida (md5).

## Lo que está bien y hay que copiar al molde

- Las cuentas viven en funciones chicas (`refV`, `refH`, `refD`, `refO`) y todo número del texto sale de ahí.
- La prueba propia rehace cada respuesta por otro camino (pie de la perpendicular, media vuelta con seno y coseno,
  búsqueda numérica del mínimo) leyendo lo que ve el alumno.
- «Ahora tú» veta por firma los casos de los ejemplos y de la Predice.
- Acomodar los rótulos con una función que prueba lugares y mide contra trazos, en vez de fijar `lado` a mano.

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
| --- | --- |
| Ningún rótulo pisa un eje de coordenadas, el nombre de un eje ni un segmento (no solo otro rótulo o un punto). | Sí: la prueba nueva de `simetria.test.js` se puede llevar a `geo-figura` como función compartida. |
| En La regla grande, una fórmula con nombre largo («centro O(h; k):») va en dos renglones separados por el separador. | En parte: `ecuaciones-ancho.js` lo ve si se corre. |
| Un ítem de la prueba del curso no puede repetir el sólido o el objeto de un tipo del generador aunque cambie las palabras. | No: lo ve el auditor. |

## Pruebas que hay que invertir al poner `calidad: 2`

Ninguna prueba de la unidad exige que no tenga `calidad: 2` (`simetria.test.js` simula la marca y da 0 problemas).

## Correcciones (10 dic)

| Hallazgo | Qué se hizo | Prueba que lo cuida |
| --- | --- | --- |
| A1 | `sim-01` y `sim-02` rehechos (contextos, números y errores nuevos; seis códigos al diccionario; `lados` en `modelo`); el verificador de `sim-01` calcula «el segmento AB» en vez de «el doble del ancho». Los borradores de `docs/etapa15/borradores/` se borraron (ya no hacen falta). | `catalogo/pruebas/pruebas.test.js` en verde para geometría (fallaba en formas, distractores y parecido con el generador). |
| A2 | Función `acomoda` en la unidad: los rótulos de `fig2` (ejemplos, «Así se resuelve», «Ahora tú») prueban lugares y eligen el primero libre; los de las figuras fijas (Predice 1 y su revelación, Mira 1, juego de la idea 2, mesa de la idea 3, ejemplo 5 de la idea 1) se movieron a mano. De 143 rótulos sobre trazos a 0, en 258 figuras (con todos los estados de los juegos). | Prueba nueva en `simetria.test.js`: «rótulos: ninguno pisa un eje de coordenadas ni un segmento de la figura» (con la versión anterior falla). |
| M1 | Regla 1 sin «recta» delante de cada eje; reglas 2 y 4 con el nombre de la referencia en un renglón y la fórmula en otro. Además, cinco resueltos que `ecuaciones-ancho` partía en mal sitio (ejemplos 13 de la idea 1; 3, 7 y 9 de la idea 2; 15 de la idea 4): el paso se parte en dos o la cuenta se acorta. | `node herramientas/ecuaciones-ancho.js geometria.simetria`: de 7 a 0. |
| M2 | Quinto paso de Mira en la idea 2 (rectángulo, rombo, cuadrado y polígono regular, con las mismas dos pruebas). | El validador con `calidad: 2` simulada (tope de palabras por paso). |
| M3 | Canica a altura 2 al abrir; tramos con marcas de igual. | `simetria.test.js` (misiones no cumplidas al abrir; validador: ningún reto del laboratorio cumplido al abrir). |
| M4 | Fuente de la idea 1 sin la norma dudosa. | — |
| M5, B1 a B3 | Hechos. | — |
| B4 a B7 | Sin cambio (anotados). | — |

Al cerrar: `simetria.test.js` (11), las pruebas de `geo-simetria`, `pruebas.test.js` (geometría en verde; la falla que queda es de aritmética), `avance.test.js` y `catalogo.test.js` en verde; `teoria.test.js` con dos fallas de otras unidades (trigonometría y el glosario de razonamiento matemático). Validador con `calidad: 2` simulada: 0 problemas. Regla del papel simulando la marca: 0 fallas. Cuentas aparte (1600 casos), otra vez bien.
