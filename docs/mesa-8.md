# Mesa 8: qué unidades ganan con 3D y cuáles no (22 dic 2026)

Encargo de Gerson: avanzar todo el 3D que se pueda, sin tocar lo que corrige la otra cuenta. Base: `origin/main` en `ea7cfc44`. Cada unidad va en su rama `mesa8/<unidad>`. Nada va a `main` sin su visto bueno.

**Lista confirmada.** De las 158 unidades, 56 no tienen una pieza 3D ni en `main` ni en ninguna rama `mesa1` a `mesa7`, `claude/auditoria-contenido-lab` o `claude/admiring-pascal-iy5wnz`: 39 de los otros cursos y las 17 de razonamiento verbal.

**La pregunta** es la de `docs/auditoria-laboratorio.md`: ¿qué se pierde si la mesa se mira desde una vista fija? Esta clasificación se hizo leyendo las ideas, las mesas y las Predice de cada unidad, antes de construir. Si al armar una mesa resulta que un caso se entiende igual en plano, se cambia ese caso y se anota abajo.

## Ganan con volumen (22)

| Lote | Unidad | Qué se ve solo al girar o al salir del plano |
| --- | --- | --- |
| 1 (lista) | geometria.congruencia | Dos figuras de orientación contraria calzan solo si una se voltea fuera del plano |
| 1 (lista) | algebra.sucesiones-y-series | Capas de un cubo que se cancelan, mitades que lo llenan |
| 1 (lista) | algebra.division-de-polinomios | Volumen entre área de la base da la altura; el resto no completa una capa |
| 1 (lista) | algebra.polinomios | x³, x² y x son cubo, losa y barra: el grado es la dimensión |
| 1 (lista) | fisica.magnitudes-y-vectores | 1 m³ son 10 × 10 × 10 dm³: el factor se usa en tres direcciones |
| 1 (lista) | aritmetica.divisibilidad | El cubo de 1000 se parte en 8, la placa de 100 en 4 |
| 1 (lista) | aritmetica.razones-y-proporciones | Tres medidas con la misma razón: cambia el tamaño y no la forma |
| 1 (lista) | geometria.triangulos | Los ángulos se juntan doblando el papel fuera del plano |
| 2 (lista) | geometria.segmentos-y-angulos | Un ángulo se mide en su plano: su sombra en la pared da otro número |
| 2 (lista) | geometria.poligonos-y-cuadrilateros | Un toldo de cuatro esquinas parece plano desde arriba, y sus ángulos no suman 360° |
| 2 (lista) | algebra.ecuaciones-polinomiales | Dos raíces son dos bandejas distintas con el mismo volumen; otra raíz no cabe en el objeto |
| 2 (lista) | aritmetica.interes-y-descuento | Tres períodos de interés compuesto son tres direcciones de un bloque |
| 2 (lista) | aritmetica.conjuntos | Los subconjuntos de tres elementos son los vértices de un cubo; A × B × C es una caja |
| 2 (lista) | aritmetica.porcentajes | Largo, ancho y alto cambian cada uno en su porcentaje: ¿y el volumen? |
| 2 (lista) | razonamiento-matematico.trazos-y-perimetros | Recorrer las aristas de un sólido de un solo trazo |
| 2 (lista) | razonamiento-matematico.arreglos-numericos | En un cubo cada vértice se cuenta en tres caras |
| 3 (lista) | trigonometria.ecuaciones-trigonometricas | La hélice: desde arriba dos puntos, de costado infinitas soluciones |
| 3 (lista) | trigonometria.reduccion-al-primer-cuadrante | Quitar vueltas es bajar pisos de una escalera de caracol |
| 3 (lista) | algebra.tipos-de-funciones-e-inversa | Voltear una lámina transparente: f(−x) y la inversa se ven por detrás |
| 3 (lista) | razonamiento-matematico.tablas-graficos-y-suficiencia | Un gráfico en perspectiva engaña: al girarlo, la misma barra parece otra |
| 4 (lista) | algebra.valor-absoluto-y-radicales | El alcance de una antena es una esfera: la calle queda cubierta en un tramo, y la altura que lo acorta no se ve desde arriba |
| 4 (lista) | trigonometria.arcos-compuestos | El fondo del ropero no se ve de frente, y decide si se puede parar bajo el techo |

Las dos del lote 4 estaban primero en 2D (22 dic). Al releer sus ideas apareció una escena donde sí se pierde algo en vista fija.

## Se quedan en 2D (17)

| Unidad | Motivo |
| --- | --- |
| algebra.exponentes-y-productos-notables | Lado, cuadrado y cubo ya están en «Cuatro construcciones con N piezas» (potenciación); lo demás son reglas de escritura |
| algebra.inecuaciones | Signos sobre la recta |
| algebra.logica-y-conjuntos | Tablas y diagramas de Venn. El cubo de subconjuntos va en aritmetica.conjuntos; aquí se repetiría |
| algebra.numeros-reales | Intervalos en la recta |
| aritmetica.cuatro-operaciones | Cifras en columnas y bolsitas en fila; los bloques por orden ya están en numeración |
| aritmetica.logica-proposicional | Tablas de verdad: filas y columnas |
| aritmetica.razonamiento-numerico | Cuentas paso a paso, sin figura |
| razonamiento-matematico.diagramas-de-flujo | El diagrama es plano por definición |
| razonamiento-matematico.frecuencia-de-sucesos | Sucesos sobre una línea de tiempo |
| razonamiento-matematico.planteo-de-ecuaciones | Barras y repartos; un tanque en 3D sería adorno |
| razonamiento-matematico.razonamiento-deductivo | Cuadro de doble entrada: en un cubo de casillas unas tapan a otras |
| razonamiento-matematico.verdades-y-mentiras | Se comparan frases |
| trigonometria.arcos-multiples | Los giros van en un solo plano |
| trigonometria.areas-y-lineas-notables | Triángulos y cuadriláteros planos: la perspectiva deforma justo lo que se mide |
| trigonometria.funciones-trigonometricas-inversas | La rama que se elige se ve en la rueda y en la gráfica |
| trigonometria.identidades-fundamentales | Triángulos en la circunferencia, un solo plano |
| trigonometria.transformaciones-trigonometricas | Alturas de dos puntos de la misma rueda |

Y las 17 de **razonamiento verbal** (analogías, cohesión y coherencia, compatibilidad, conectores, definiciones, eliminación de oraciones, extrapolación, inferencias, lectura en inglés, plan de redacción, resumen y síntesis, sentido contextual, tema e idea principal, texto y contexto, textos argumentativos, textos filosóficos y científicos, tipología textual): lo que se mira es un texto. El 3D no muestra ninguna relación nueva y le quita lectura.

## Para Gerson: decisiones pendientes

Las 22 tarjetas, con sus capturas, están en la Mesa de revisión (ronda 20, ids `m8-*`). Diez traen pregunta: congruencia, magnitudes, divisibilidad, triángulos, segmentos, porcentajes, polígonos, reducción al primer cuadrante, arcos compuestos y valor absoluto. Casi todas son de la Regla 3: con qué caso abre la mesa.

Lo que no se probó en ninguna: un celular real, la lupa, «Muéstrame» y el modo ahorro. Los objetos son dibujos de prueba hechos con código.

## Cómo integrar

1. Se unen las ramas `mesa8/<unidad>` una por una. Los únicos choques son de `app/datos/`, que se genera solo: se acepta cualquiera de las dos versiones y al final se corre `npm run catalogo`.
2. El 22 dic se unieron las 22 ramas en un ensayo local, sin choques, y la suite entera pasó: 17 204 pruebas, 0 fallas. Si solo entran algunas mesas, hay que correrla de nuevo. Falta subir `VERSION` en `app/sw.js`.
3. Qué mesa entra a main lo decide Gerson en una conversación aparte con Fable 5.2, a partir de las tarjetas de la mesa de revisión.
4. `mesa8/congruencia` cambia una mesa que ya existía («Las escuadras que crecen»); las demás agregan una mesa.
