# Encargo 4 · Bloque A · Geometría, parte 1: segmentos, ángulos y triángulos

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-geometria-1.md`.
- **Cobertura:** 2 de 18 unidades, 12 ideas, **180 ejemplos fijos** y **72 instancias generadas**, correspondientes a las semillas 0, 1 y 2 de cada `resuelve` y `ahoraTu`.
- **Resultado:** **6 fichas CORREGIR: 1 grave, 2 medias y 3 leves**. Las respuestas finales de los ejemplos y ejercicios revisados son correctas bajo las configuraciones indicadas; los hallazgos afectan definiciones, condiciones y explicaciones.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-GEO-001 | grave | triangulos · lineas-notables | Una mediatriz sí puede pasar por un vértice |
| A-GEO-002 | media | segmentos-y-angulos · abertura | Completar los límites de las clases de ángulos |
| A-GEO-003 | media | triangulos · desigualdad | Usar la diferencia absoluta o declarar cuál de los dos lados es mayor |
| A-GEO-004 | leve | segmentos-y-angulos · abertura | Distinguir los rayos de los segmentos con que se dibujan |
| A-GEO-005 | leve | segmentos-y-angulos · suma-de-segmentos | La media de AC y BD no se justifica como BC por eliminar un solapamiento |
| A-GEO-006 | leve | segmentos-y-angulos · quiebre | Una bisectriz no cambia el ángulo total pedido por su mitad |

## Método y fuentes del contenido

Se revisaron `lee`, `predice`, `mira`, `regla`, todos los ejemplos fijos y las semillas declaradas, incluidas las devoluciones de alternativas. Se excluyeron `mundo` y glosarios. No se modificó la app ni se comprobó la apariencia en pantalla. Las configuraciones geométricas se interpretaron a partir del enunciado y de los datos originales de las figuras; no se declararon problemas por posiciones que la propia figura ya fija.

Archivos: [segmentos-y-angulos.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/segmentos-y-angulos.js) y [triangulos.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/triangulos.js).

## Fichas

### A-GEO-001 · geometria.triangulos · idea lineas-notables · lee / regla

- **Ubicación:** [L2480](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/triangulos.js#L2480) y L2536.
- **Lo que dice el texto:** «La mediatriz de BC es la recta perpendicular a BC por su punto medio: no sale de A»; «no sale de un vértice».
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** «La mediatriz de BC es la recta perpendicular a BC por su punto medio. No tiene que pasar por A; pasa por A precisamente cuando AB=AC». Una recta tampoco tiene un punto inicial: conviene hablar de «pasar por» en vez de «nacer» o «salir».
- **Fuente:** Wayne Bishop, *Modern Geometry*, edición web 2022, [§1.2, proposición 10 y teorema de la mediatriz como lugar de puntos equidistantes](https://math.libretexts.org/Bookshelves/Geometry/Modern_Geometry_(Bishop)/01:_Euclids_Elements_Props_1-28_of_Book_1/1.02:_Book_1_Definitions).
- **Nota:** Contraejemplo propio: B=(−3;0), C=(3;0), A=(0;4). La mediatriz de BC es x=0 y pasa por A; el triángulo tiene AB=AC=5. El texto de la regla acaba de admitir que las líneas coinciden en el isósceles, pero después excluye a la mediatriz del vértice sin condición. La escena escalena puede decir «en esta figura no pasa por A». En las devoluciones de L2381, no convertir esa característica de una figura concreta en la definición general de mediatriz.

### A-GEO-002 · geometria.segmentos-y-angulos · idea abertura · lee / regla / datos de ejercicios

- **Ubicación:** [L1622](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/segmentos-y-angulos.js#L1622), L1690 y las referencias comunes de clasificación.
- **Lo que dice el texto:** «agudo si mide menos de 90°»; «no convexo si pasa de 180°».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Agudo: 0°<α<90°. Recto: α=90°. Obtuso: 90°<α<180°. Llano: α=180°. No convexo o entrante: 180°<α<360°. El ángulo nulo mide 0° y una vuelta completa mide 360°». Para esta clasificación de una vuelta, explicitar el rango que se está usando.
- **Fuente:** Educactiva/Norma, *Construye Matemática 2 Secundaria*, muestra peruana, s.f., [p. impresa 22, “Clasificación de los ángulos”](https://www.reddeapoyodigital.com/Normalab/files/clic/normapack/Peru/CONSTRUYE_SECUNDARIA/Matematica/Flipping%20book%20alumno/Construye-Matematica-2-Secundaria-MUESTRA-NORMA-PACK/24/), que incluye 0°<α<90°; UNAM, Colegio de Ciencias y Humanidades, Portal Académico, s.f., [“Clasificación de ángulos por su medida”](https://portalacademico.cch.unam.mx/matematicas2/angulos/clasificacion-de-angulos-por-su-medida), para entrante y perígono.
- **Nota:** Tomadas literalmente, las desigualdades abreviadas incluyen 0° entre los agudos y 360° entre los no convexos. No se encontró una clave errónea por esos extremos en las semillas revisadas. El ejemplo fijo 12 de `bisectrices` ya define correctamente agudo como mayor que 0° y menor que 90°: unificar la redacción. La muestra de Norma es material de una editorial peruana, no una publicación del Minedu; no se presenta como norma ministerial.

### A-GEO-003 · geometria.triangulos · idea desigualdad · regla

- **Ubicación:** [L2141–2143](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/triangulos.js#L2141).
- **Lo que dice el texto:** «mayor que su diferencia»; ecuación: CB−BA<AC<CB+BA.
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «El tercer lado está entre la diferencia del mayor y el menor y la suma de ambos: |CB−BA|<AC<CB+BA». Si se mantiene la fórmula sin barras, añadir la condición CB≥BA.
- **Fuente:** Euclides, *Elementos*, libro I, [proposición 20, edición digital de David E. Joyce, Clark University, s.f.](https://mathcs.clarku.edu/~djoyce/java/elements/bookI/propI20.html). El límite inferior se deduce aplicando la desigualdad a los otros dos lados: AC>CB−BA y AC>BA−CB.
- **Nota:** La lámpara introductoria tiene CB=40 y BA=25, de modo que allí la resta escrita es correcta. Pero como regla general sin orden declarado, CB=5 y BA=8 producirían −3<AC<13, condición que aceptaría AC=2 aunque 5+2<8. La fórmula completa exige 3<AC<13. Las cuentas revisadas de máximos, mínimos y conteos usan bien el lado mayor menos el menor; no hay que cambiar sus respuestas.

### A-GEO-004 · geometria.segmentos-y-angulos · idea abertura · ejemplos / E4

- **Ubicación:** [L1421](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/segmentos-y-angulos.js#L1421).
- **Lo que dice el texto:** «sus lados miden 2 cm»; después se alargan a 10 cm.
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «Dibujamos 2 cm de cada lado del ángulo de 40°. Si prolongamos el dibujo hasta 10 cm, ¿cambia su medida?» Los lados del ángulo son rayos; lo que tiene una longitud finita es la parte dibujada o la aguja que los representa.
- **Fuente:** Educactiva/Norma, *Construye Matemática 2 Secundaria*, muestra peruana, s.f., [p. 22, elementos del ángulo](https://www.reddeapoyodigital.com/Normalab/files/clic/normapack/Peru/CONSTRUYE_SECUNDARIA/Matematica/Flipping%20book%20alumno/Construye-Matematica-2-Secundaria-MUESTRA-NORMA-PACK/24/).
- **Nota:** La respuesta 40° es correcta y la regla de la app ya identifica los lados como rayos. Se elimina una imprecisión del enunciado que puede alimentar justamente el error que intenta corregir: medir un ángulo por la longitud de sus lados.

### A-GEO-005 · geometria.segmentos-y-angulos · idea suma-de-segmentos · ahoraTu / siFuera

- **Ubicación:** [L383](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/segmentos-y-angulos.js#L383), semilla 1.
- **Lo que dice el texto:** «Partir la suma entre dos serviría si AC y BD no se pisaran.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «Sumaste AC y BD y calculaste su promedio. Pero se pide BC: como AC+BD=AD+BC, hay que restar AD a la suma». No atribuir al promedio una validez condicional que no responde a la pregunta.
- **Fuente:** Deducción propia por adición de segmentos, con los datos del ejercicio: AC=AB+BC y BD=BC+CD. Referencia para la suma y resta de magnitudes iguales: Euclides, *Elementos*, libro I, [nociones comunes 2 y 3, edición digital de David E. Joyce, Clark University, s.f.](https://mathcs.clarku.edu/~djoyce/java/elements/bookI/cn.html). La comprobación numérica es propia.
- **Nota:** T1 tiene AC=15, BD=17 y AD=24. Entonces BC=15+17−24=8, mientras la alternativa calcula (15+17)/2=16. Con A,B,C,D en ese orden, los dos segmentos siempre comparten BC; quitar ese solapamiento no convierte el promedio en la medida pedida. La clave 8 es correcta.

### A-GEO-006 · geometria.segmentos-y-angulos · idea quiebre · ahoraTu / siFuera

- **Ubicación:** [L2555](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/segmentos-y-angulos.js#L2555), semilla 0.
- **Lo que dice el texto:** «Partir en mitades serviría si la paralela fuera bisectriz; x es la suma entera.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «35° es la mitad del ángulo total. Aquí se pide todo el quiebre x: se suman 45° y 25°, que dan 70°. Además, esas dos partes no son iguales, así que la paralela no es su bisectriz».
- **Fuente:** Educactiva/Norma, *Construye Matemática 2 Secundaria*, muestra peruana, s.f., [p. 22, bisectriz](https://www.reddeapoyodigital.com/Normalab/files/clic/normapack/Peru/CONSTRUYE_SECUNDARIA/Matematica/Flipping%20book%20alumno/Construye-Matematica-2-Secundaria-MUESTRA-NORMA-PACK/24/). La distinción entre el total pedido y una mitad se verifica directamente en la pregunta.
- **Nota:** Incluso si una bisectriz dividiera un quiebre de 70° en dos partes de 35°, x seguiría siendo 70°, no 35°. La segunda mitad de la devolución actual ya dice que x es la suma entera; conviene que la primera no sugiera una excepción falsa. No se cambia la clave.

## Registro de recálculo: ejemplos fijos

Cada fila enumera las respuestas **E1 a E15**, en ese orden. Se revisaron también los pasos intermedios, unidades y condiciones, no solo la coincidencia de la última cifra.

### Segmentos y ángulos: 90 ejemplos

| Idea | Resultados E1–E15 |
|---|---|
| suma-de-segmentos | 12 km; 7 km; A en medio; 13 km; 12 km; recorrido 16 km; 1500 m; 5 km; 5 km; 12 km; 11 cm; 9 cm; 32 m; 7 o 17 cm; 48 m |
| punto-medio | 7 m; 5 km; 5 cm; x=8; 4 m; 750 m; 2 m; 4 cm; 10 m; 22 cm; 23 cm; 8 cm; 13 cm; 9 cm; 8 cm |
| abertura | 90° recto; obtuso; 85°; 40°; 110°; 60° agudo; 120° obtuso; 100° y 50°; 60°; 220°; 144°; 150°; 110° obtuso; 140°; 30° |
| bisectrices | 55°; 132°; 38°; 65°; sin complemento y suplemento 60°; 120°; 30°; 145°; 35°; 65° y 155°; 60°; máximo entero x=24; 90°; 30°; 80° |
| paralelas | x=70; 115; 115; 40; 130; x=20 y ángulos 70°; x=30; x=68; x=40; no paralelas; 85°; sí, ángulos 70°; 72° y 108°; 220°; 90° |
| quiebre | x=80; 40°; x=70, agudo; 55°; 85°; y=15; x=75; 60°; 40° y 60°; x=80; 65°; y=20; b=20; 84°; x=65 |

Comprobaciones de estructura: AC+BD=AD+BC cuando A,B,C,D están en orden; la distancia entre puntos medios de AB y CD es (AC+BD)/2; si B está entre A y C, BM=|AB−BC|/2. La regla local de `punto-medio` sí restringe B al tramo entre M y C, por lo que su versión sin valor absoluto es correcta en esa condición. E15 de esa idea trata correctamente la posición opuesta, con AM−AB.

En los serruchos de `quiebre`, se comprobaron las sumas alternadas según la orientación de la figura: E11, 30+75=65+40; E12, (2y+10)+(y+50)=70+50, de donde y=20; E15, 25+x+40=65+65, de donde x=65. No se sustituyó el criterio por una suma indiscriminada de todos los giros.

### Triángulos: 90 ejemplos

| Idea | Resultados E1–E15 |
|---|---|
| suma-de-angulos | 60°; 52°; 110°; obtusángulo; no, suma 190°; 80°; 70°; 76°; 70°; obtusángulo; x=30; rectángulo; máximo entero x=17; 65°; 45° |
| angulo-exterior | 120°; 108°; 120°; 125°; 55°; x=25; 70°; 75°; 90°; 110°; 115°; 75°; 75°; 40°; 30° |
| isosceles | 65°; 52°; 60°; 7 cm; AB mayor; 55°; 50°; 16 cm; isósceles y acutángulo; BC>AB>AC; 11 cm; 105°; 90°; 80°; AB=14 cm y BC mayor |
| desigualdad | no; sí; 12<AC<48 cm; no, alineados; 14 cm; 13 valores; perímetro 22 cm; 9 valores; perímetro mínimo 21 cm; 3 triángulos; 9 valores; 4 valores; máximo BC=11 cm; 7 triángulos; 4 triángulos |
| lineas-notables | altura; 3 km; 35°; 38°; 3 cm; 22 cm; 70°; 30°; 80°; 100°; 25°; 75°; 70°; 90°; 135° |
| angulo-de-bisectrices | 115°; 35°; 55°; 90°; 32°; 110°; 80°; 54°; x=30; rectángulo; 30°; 115°; 60°; 60°; 115° |

En los conteos de `desigualdad`: E6 admite x=6,…,18; E8 admite x=2,…,10; E10 admite lados pares 6,8,10; E11 exige simultáneamente 3<x<13 y 3<x<15, quedando enteros 4,…,12; E12 exige 7/3<x<7, con x=3,4,5,6 y todos los lados positivos. E14 tiene exactamente siete tríos: (2,3,4), (2,4,5), (2,5,6), (3,4,5), (3,4,6), (3,5,6), (4,5,6). E15, de perímetro 20, admite bases 2,4,6,8 y lados iguales 9,8,7,6, respectivamente.

En `lineas-notables`, E13 tiene x=25 y ángulos B=80°, C=30°, A=70°; la diferencia entre altura y bisectriz es 25°. E14 usa AM=BM=CM y da A=90°; E15 usa el suplemento del ángulo obtuso en B y da B=135°. Las fórmulas de cruces de bisectrices se comprobaron con los triángulos que forman: BIC=90°+A/2, BEC=A/2 y BQC=90°−A/2 en las configuraciones indicadas.

## Registro de recálculo: generadores

R=`resuelve`; T=`ahoraTu`. Cada celda enumera semillas 0, 1 y 2.

| Unidad · idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| segmentos-y-angulos · suma-de-segmentos | 5 km; 500 m; 800 m | R en medio; 8 km; 900 m |
| segmentos-y-angulos · punto-medio | 52 cm; 52 cm; 66 cm | 1 cm; 12 cm; 10 cm |
| segmentos-y-angulos · abertura | 60° agudo; 115° obtuso; 135° obtuso | 95° obtuso; 30°; 80° |
| segmentos-y-angulos · bisectrices | 130°; 115°; 110° | 90°; x=40; 80° |
| segmentos-y-angulos · paralelas | x=17; x=6; x=5 | x=100; x=5; no paralelas |
| segmentos-y-angulos · quiebre | b=45; b=20; b=20 | x=70; a=60; x=95 |
| triangulos · suma-de-angulos | 55°; 64°; 63° | 75°; rectángulo; 45° |
| triangulos · angulo-exterior | 30°; 70°; 40° | 140°; 130°; 55° |
| triangulos · isosceles | 72°; 40°; 82° | 73°; 82°; 19 cm |
| triangulos · desigualdad | sí: 5+10>14; BC máximo 20 cm; sí: 9+12>13 | 7 valores; máximo 19 cm; mínimo 7 cm |
| triangulos · lineas-notables | 100°; 28 cm; 50° | altura; pie en B; 35° |
| triangulos · angulo-de-bisectrices | 54°; 62°; 66° | 120°; 40°; 65° |

Se sustituyeron los valores de x en las expresiones originales: por ejemplo, las mitades de segmentos en R0,R1,R2 de `punto-medio` valen 26,26,33 cm; los pares correspondientes de `paralelas` valen 80°,70°,60°; los lados iguales de `isosceles`, T2, valen 19 cm y la base 22 cm, compatibles con la desigualdad triangular. Los máximos y mínimos excluyen los extremos degenerados.

Las predicciones también son correctas: el desvío de la combi tiene recorrido 5+√45>10 km; las bancas quedan a (12+18)/2=15 m; 60° es mayor que 30° pese al tamaño de las agujas; las bisectrices de 50° y 130° forman 90°; los correspondientes del ejemplo dejan de ser iguales al girar 8° una recta; el quiebre de 40° y 30° mide 70°. En triángulos, 100°+95° impide un tercer ángulo; los exteriores suman 360°; con lados AB=3, AC=4, BC=6, B≈36,34°>C≈26,38°; la lámpara exige 15<AC<65 cm; la altura con B=120° cae fuera; y el cruce interior/exterior con A=60° da 30°.

## Ideas sin observaciones y límites

- **Unidad segmentos-y-angulos:** ideas 2 (`punto-medio`), 4 (`bisectrices`) y 5 (`paralelas`) sin observaciones nuevas.
- **Unidad triangulos:** ideas 1 (`suma-de-angulos`), 2 (`angulo-exterior`), 3 (`isosceles`) y 6 (`angulo-de-bisectrices`) sin observaciones nuevas.

Se mantiene la convención local declarada de ángulos adyacentes suplementarios. No se cambia por el uso más amplio de “adjacent angles” de algunos textos en inglés. Tampoco se convierte la clasificación isósceles/equilátero en un hallazgo: las propiedades auditadas son válidas para el equilátero y no se encontró aquí una clave que dependiera de excluirlo de los isósceles.

En ejercicios con un punto O sobre una recta, el orden de los rayos lo fijan la figura y los datos de adyacencia; este informe no afirma que la sola colinealidad determine ese orden. No se agotaron todas las semillas ni se verificó visualmente la interfaz. Quedan 16 unidades de geometría, comenzando por congruencia y polígonos y cuadriláteros.
