# Auditoría de contenido: «Rectas y planos en el espacio» (geometria.geometria-del-espacio)

10 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 16, `docs/metodo/unidad/cierre-delegado.md`), que no
escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md`. Reglas automáticas:
`docs/metodo/unidad/reglas-validador.md` y `docs/metodo/unidad/lecciones-e10-e11.md`. Decisiones:
`docs/etapa16/propuesta-geometria.md` (§9 y «Estado al cerrar el constructor»). Lo que vio el lector en frío está en
`rutinas/frio/geometria.geometria-del-espacio.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/geometria/geometria-del-espacio.js` (sin `calidad: 2`): 6 ideas con sus momentos y «En el
  mundo», los 90 ejemplos, «Ahora tú» y «Así se resuelve», el glosario y las mesas.
- La práctica `plantillas/geo-rectas-planos/` (18 tipos, `casos.json`, `papel.json`), la escena `plantillas/geometria-espacio`
  y el p7 de `plantillas/geo-proporcionalidad`.
- Los pares ge-01 y ge-02 de `catalogo/pruebas/geometria.json`.
- La app a 390 px con `--entera --lector` (puerto 4716): 48 momentos y 90 ejemplos antes (`…/scratchpad/geometria/aud/lector/`,
  138 capturas) y después de corregir (`…/aud/cap4/`), sin pantallas de error ni repetidas por md5.

**Cuentas.** Rehechas aparte, por otro camino que el de la unidad (coordenadas en un cubo con A en el origen, producto
punto y producto cruz para ángulos y distancias entre rectas, Pitágoras directo y fuerza bruta para los triedros):
- **Los 30 ejemplos de nivel 3** con cada alternativa (los 150 valores): todos bien salvo el ejemplo 14 de la idea 3 (dos
  respuestas, ver A1).
- **Los 60 ejemplos de niveles 1 y 2**: bien.
- **Las 6 predicciones con sus distractores** (90° · ≈ 8,66 / 5 / 10 / ≈ 11,55 · 13 / 12 / 17 / √119 ≈ 10,91 · 12 / 12√3 ≈ 20,78
  / 24 / 8 · 2√2 / 4 / 4√2 / 0 · 70° con 80°, 20° y 100° fuera): bien; la de la idea 6 tiene una sola alternativa posible
  (20° < x < 80°; 80° da 360° justos y 20° iguala 150°).
- **«Ahora tú» y «Así se resuelve»**: unas 25 semillas a mano (todas las plantillas de pregunta de las 6 ideas, incluido el
  cubo con AC y DE, AD y FH, CH y AF por producto punto) y la prueba de la unidad, que rehace 400 semillas por idea desde el
  texto: bien.
- **Práctica**: 3 semillas por tipo de `geo-rectas-planos` (54): bien. **ge-01 y ge-02** en sus dos formas, con cada
  distractor (23, 8, √161 ≈ 12,69; 59° = ángulo con la arista): bien.
- **«En el mundo»**: 3 m del tubo a 60°, 1,2 m del panel a 37° (y 1,6 m y 2 · 37/90 ≈ 0,82 m), 300 m de los aviones,
  120 + 120 + 108 = 348° y 3 · 135 = 405°: bien.
- Validador con `calidad: 2` simulada, 200 semillas: 0 problemas antes y después.

## Hallazgos

| # | Gravedad | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- | --- |
| A1 | Alta | 13 (una sola respuesta) | idea 3, ejemplo 14 | Dos rectas que se cortan forman 60° y 120°. P «a 10 cm de cada recta» puede estar sobre la abertura de 120°: entonces OA = 6 ÷ (√3/2) = 4√3, que es una alternativa. Dos respuestas defendibles. | Decir «P, sobre esa abertura (la de 60°)» y explicar por qué A cae en su bisectriz. |
| A2 | Alta | 10 (aprende algo falso) | idea 4: aprendizaje, condición de la regla, ejemplo 3 | «Con trazos inclinados sale un ángulo menor». Falso en general: con rayos que forman a y b con la arista, cos γ = cos a cos b + sen a sen b cos α; si se inclinan hacia lados opuestos, γ > α. Solo es menor si los dos se inclinan hacia el mismo lado (como en el juego). | «Sale otro ángulo; menor si los dos se inclinan hacia el mismo lado, como en el juego». |
| A3 | Alta | 8 (el juego adelanta la Predice) | idea 2, Juega | La viga del juego mide 10 m, como la de Predice, y abre a 30°: la lectura inicial dice «AB′ ≈ 8,66 m», la respuesta de Predice. La decisión 9 de la propuesta lo aceptó; la nota de la sesión pide comprobarlo. | Viga del juego de 8 m: la sombra a 30° es ≈ 6,93 m y la misión (60°) da 4 m, la mitad. |
| M1 | Media | 5 (una palabra, un sentido) | ideas 1 a 4 y 5 | «Cruzar» se usa por «cortar» (el nivel «en dos direcciones que se cruzan», «PB cruza el borde a 90°», «AC cruza a BD») y después la idea 5 define «rectas cruzadas» como las que no se cortan. | «Cortar» donde se cortan; «cruzar» solo para rectas cruzadas. |
| M2 | Media | 13 (Datos sin el paso) | idea 4, Predice | Los Datos traían «12√3 ≈ 20,78 cm», la cuenta hecha del distractor, y la figura estaba a escala (la altura dibujada medía la mitad de 24). | Datos: el triángulo de 30° y 60° y √3 ≈ 1,732; figura «no a escala». |
| M3 | Media | 13 | idea 3, Predice | «Cuadrados: … 13² = 169 …» casi da la respuesta. | Dar solo 12² y 5². |
| M4 | Media | 8 | idea 6, Predice | El abanico se dibuja con 150°, 130° y 45°: se mide el hueco y sale 80° como tope. | Dibujo «no a escala», con otras medidas. |
| M5 | Media | 8 | idea 5, ejemplo 3 | La figura resalta BC con sus dos ángulos rectos: es la respuesta antes del resuelto. | Solo AB y CG resaltadas. |
| M6 | Media | 9 (niveles), resuelve-repite | idea 5 | Predice (AE y BD, cubo de 4), «Así se resuelve» (AE y BD, CG y BD) y «Ahora tú» (las mismas) son el mismo problema con otro número. | «Así se resuelve» con pares de caras opuestas (AB y CG, AD y BF, AC y FH); «Ahora tú» con una caja de base 3k por 4k (altura sobre la hipotenusa). |
| M7 | Media | 13 | glosario, «perpendicular común» | El ejemplo «En un cubo de 4 cm, entre AE y BD va de A al centro de la base» es el camino de la Predice 5. | Otro ejemplo (los cables a distinta altura). |
| M8 | Media | 9 | idea 3, ejemplos 11 y 12 | Mismos números (3,6 y 4,8 → 6 cm) y casi las mismas alternativas. | Rombo de 18 y 24 cm con PO = 5,4 cm (9 cm). |
| B1 | Baja | 10 | idea 3, «En el mundo» | «perpendicular al piso … y desde ese pie otra perpendicular a la línea de la canaleta»: la canaleta no está en el piso. | «al plano horizontal que pasa por la canaleta». |
| B2 | Baja | 15 | idea 2 ej. 14 (30° y 60°), idea 4 ej. 11 (75°), idea 5 ej. 11 (30° y 120°), ej. 14 (30° y 55°) | Distractores «de medir el dibujo» o «no corresponden» sin cuenta exacta. | Se deja: son errores de lectura del dibujo (GE-ESP2) y la regla `distractor-valor` no los marca. Anotado para Gerson. |
| B3 | Baja | estilo | idea 4 ej. 2, idea 6 ej. 15 | Títulos que no dicen lo que pasa («Puerta entreabierta» con 90°; «La menor cara entera» pide el mayor x). | Anotado, no se cambió. |

## Correcciones (10 dic)

Cada una con su prueba en `contenido/teoria/geometria/geometria-del-espacio.test.js` (pruebas «el juego de la proyección
no muestra el valor que pide la Predice», «auditoría: una sola respuesta, sin «cruzar» por «cortar», sin regalos…» y «el
glosario no trae el camino de la Predice»), que fallan con la versión anterior.
- **A1:** «P, sobre esa abertura»; el resuelto dice por qué las dos distancias del pie son iguales (las tres
  perpendiculares) y por qué A cae en la bisectriz; 4√3 cm se explica como «si P estuviera sobre la abertura de 120°». Lleva
  figura nueva (las dos rectas, P, A, PA de 8 cm, 10 cm y OA con «?»).
- **A2:** aprendizaje, condición y ejemplo 3 de la idea 4 dicen «otro ángulo; menor si los dos se inclinan hacia el mismo
  lado». El juego ya los inclina hacia el mismo lado (su prueba `x <= α` sigue).
- **A3:** viga del juego de 8 m (consigna, leyenda, lectura, «Lee» y misión); la prueba de las lecturas se rehízo con 8.
- **M1:** «cortar» en 11 textos de las ideas 1, 3 y 5 y en dos explicaciones de `plantillas/geo-rectas-planos/generador.js`.
- **M2 a M8 y B1:** como en la tabla. M6 trajo una plantilla nueva en «Ahora tú» (`casoDist5`, caja de 6 a 20 cm de lado),
  rehecha en la prueba con `entreRectas` sobre coordenadas, y el texto de «Así se resuelve» nombra la arista que hace de
  perpendicular común (BC para AB y CG, AB para AD y BF; centros de caras para AC y FH).
- Validador con `calidad: 2` simulada: 0 problemas (200 semillas). Pruebas de la unidad (20), de `geo-rectas-planos`,
  `geometria-espacio`, `geo-proporcionalidad` y `catalogo/pruebas/pruebas.test.js`: en verde.

## Lo que está bien y hay que copiar al molde

- La prueba de la unidad rehace con coordenadas los 90 ejemplos, la grilla de cada juego y 400 semillas de «Ahora tú» y
  «Así se resuelve» leyendo el texto.
- Fidelidad 3D: ángulos rectos como cuadraditos en el espacio y arcos en su propio plano; nada de marcas planas.
- Predice de la idea 6 con una sola alternativa posible y cada distractor en un borde distinto (360° justos, igualdad,
  suma de 380°).
- «En el mundo» con fuentes comprobadas: separación vertical de 1 000 pies (OACI, Anexo 2), Telstar 1970 (icosaedro
  truncado, 20 + 12 paneles), paso del sol por el cenit en Juliaca y Puno (latitud 15,5° y 15,8° S), y la guía de cuencas
  de la BWSR de Minnesota («el agua baja perpendicular a las curvas de nivel»). El nivel de burbuja y la inclinación de
  paneles quedan como regla práctica, sin cifra que verificar.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `juego-revela-valor` | Ninguna lectura de la grilla del juego muestra el valor de la respuesta de Predice. | Sí: barrer la grilla con `lectura(v)` y buscar el número de la correcta (es lo que hace la prueba nueva de la idea 2). |
| `palabra-tecnica-antes` | Una palabra que una idea define como término («cruzadas») no se usa antes con otro sentido. | Parcial: por glosario, buscar sus formas en ideas anteriores; lo revisa el auditor. |
| `abertura-ambigua` | Un enunciado con «dos rectas que se cortan y forman α» dice en qué abertura está el punto. | No; lista de verificación del auditor. |
| `figura-predice-escala` | Si la Predice pide un largo o un ángulo que se puede medir en su figura, la pregunta dice «no está a escala» y el dibujo usa otra medida. | Sí para geo-figura: comparar la medida dibujada con la respuesta. |
