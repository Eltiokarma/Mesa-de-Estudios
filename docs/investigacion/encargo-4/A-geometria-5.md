# Encargo 4 · Bloque A · Geometría, parte 5: polígonos regulares y simetría

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-geometria-5.md`.
- **Cobertura:** unidades 9 y 10 de 18; **7 ideas y 36 instancias generadas**: 33 de las semillas mínimas 0,1,2 y tres comprobaciones adicionales identificadas abajo. Estas unidades no definen ejemplos fijos en el corte auditado.
- **Resultado:** **6 fichas CORREGIR: 0 graves, 5 medias y 1 leve**, más una observación editorial separada, E-GEO-01. Las cuentas de las semillas mínimas producen la clave prevista; hay que corregir algunas condiciones y la forma de presentar medidas y redondeos. La pregunta adicional sobre la pirámide triangular no determina una única respuesta sin precisar el tipo de pirámide.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-GEO-022 | media | poligonos-regulares · central-y-apotema | Decir «rombo que no es cuadrado» al excluirlo de los regulares |
| A-GEO-023 | media | simetria · simetria-axial y simetria-plano | Incluir los puntos del espejo: su imagen es el mismo punto |
| A-GEO-024 | media | simetria · simetria-plano | Excluir el tetraedro regular si se pretende contar tres planos en la pirámide triangular |
| A-GEO-025 | media | poligonos-regulares · central-y-apotema | La descripción accesible de la figura debe usar las medidas del problema |
| A-GEO-026 | media | simetria · simetria-central | Una simetría central no necesariamente cambia ambas coordenadas |
| A-GEO-027 | leve | poligonos-regulares · varias ideas | Conservar radicales y φ hasta el final; distinguir igualdad y aproximación |

La observación editorial E-GEO-01 aplica la regla del proyecto sobre ejemplos; no se suma a los errores de matemática.

## Método y alcance efectivo

En `poligonos-regulares` se revisaron las cuatro ideas, sus tarjetas `lee`, `predice`, `mira`, `regla` y las semillas 0,1,2 de `resuelve` y `ahoraTu`: 24 instancias. En `simetria` se revisaron las tres ideas, sus predicciones, demostraciones y reglas, y las semillas 0,1,2 de `ahoraTu`: nueve instancias. Este segundo archivo no define `lee` ni `resuelve`; ninguno de los dos define ejemplos fijos. Se añadieron tres comprobaciones dirigidas de simetría: `simetria-plano`, T3; y `simetria-central`, T22 y T26. No se presenta el rastreo de semillas como una auditoría exhaustiva del generador.

Se revisaron enunciados, soluciones, claves y devoluciones, además de los datos y las descripciones textuales de las figuras. No se comprobó la apariencia en pantalla. Se excluyeron `mundo` y glosarios. No se modificó la app. R significa `resuelve`; T, `ahoraTu`; el número identifica la semilla. Los contraejemplos y cuentas de este informe son propios.

Archivos: [poligonos-regulares.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/poligonos-regulares.js) y [simetria.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/simetria.js).

## Fichas

### A-GEO-022 · geometria.poligonos-regulares · idea central-y-apotema · lee

- **Ubicación:** [L104](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/poligonos-regulares.js#L104).
- **Lo que dice el texto:** «Un rombo tiene sus cuatro lados iguales, pero sus ángulos no lo son; por eso no es regular».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Un rombo que no es cuadrado tiene los cuatro lados iguales, pero no los cuatro ángulos iguales; por eso no es regular. El cuadrado sí es regular». Se conserva la definición de regular: lados y ángulos iguales.
- **Fuente:** Valerie J. Schwarz, *Measuring All Around, Inside and Out: A Unit about Perimeter and Area*, Yale National Initiative, septiembre de 2019, [apartado “Special Quadrilaterals”](https://teachers.yale.edu/curriculum/units/2019/5/9/5). También Nikki Masson y Brook Buckelew, University of Georgia, EMAT 6690, s.f., [“Rhombuses”, definición inicial](https://jwilson.coe.uga.edu/EMAT6680/Masson/6690/article2/rhombuses_masson.html).
- **Nota:** El cuadrado de vértices (0;0), (2;0), (2;2), (0;2) tiene cuatro lados de longitud 2 y cuatro ángulos de 90°. Cumple la definición inclusiva de rombo y es regular. La propia unidad anterior de cuadriláteros de la app admite esa inclusión. No hace falta cambiar de convención: basta con restringir el ejemplo al rombo no cuadrado. La variante de ejercicio que da un ángulo expresamente distinto de 90° sí tiene esa restricción y su conclusión «no regular» se mantiene.

### A-GEO-023 · geometria.simetria · ideas simetria-axial y simetria-plano · regla

- **Ubicación:** [simetria-axial, L124–126](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/simetria.js#L124); [simetria-plano, L357–360](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/simetria.js#L357).
- **Lo que dice el texto:** «el eje de simetría es la mediatriz de cada segmento PP′»; en el espacio, «a la misma distancia y en lados opuestos».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Si P está en el eje, su imagen es el mismo punto: P′=P. Si P está fuera del eje, P y P′ quedan en lados opuestos y el eje es la mediatriz de PP′». Para un plano: «Los puntos del plano permanecen fijos. Para un punto exterior al plano, este es perpendicular a PP′ y pasa por su punto medio».
- **Fuente:** University of Illinois, curso Math 403, [“Reflections in Lines”, §§1 y 3, actualización del 15 de noviembre de 2009](https://gkfweb.math.illinois.edu/oldnew/math403/public/isometries/reflections.html). La extensión al plano se comprueba con la misma definición de proyección perpendicular.
- **Nota:** Respecto del eje x, P=(4;0) se transforma en P′=(4;0), no en un punto del otro lado. Respecto del plano xy, P=(2;−3;0) también permanece fijo. Cuando los dos extremos coinciden, PP′ no determina una mediatriz o plano mediador único. Las fórmulas de coordenadas de la app ya producen estas imágenes correctamente; es la explicación general la que necesita incluirlas.

### A-GEO-024 · geometria.simetria · idea simetria-plano · ahoraTu / semilla 3

- **Ubicación:** [L375–380](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/simetria.js#L375).
- **Lo que dice el texto:** «¿Cuántos planos de simetría tiene una pirámide regular de base triangular?»; marca **3** y descarta **6**.
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** Si se conserva la respuesta 3: «¿Cuántos planos de simetría tiene una pirámide regular de base triangular que no es un tetraedro regular?». Explicación: «Tiene tres planos que pasan por el vértice y por los tres ejes de simetría de la base». Si se desea preguntar por el tetraedro regular, la respuesta es **6** y requiere otra explicación: cada plano contiene una arista y el punto medio de su arista opuesta.
- **Fuente:** Eric W. Weisstein, Wolfram MathWorld, s.f., [“Regular Tetrahedron”, definición y descripción de los seis planos por aristas](https://mathworld.wolfram.com/RegularTetrahedron.html), y [“Tetrahedral Group”, clase de las seis reflexiones, 6σd](https://mathworld.wolfram.com/TetrahedralGroup.html). La demostración concreta que sigue es propia.
- **Nota:** Un tetraedro regular es también una pirámide regular de base triangular. Por ejemplo, los vértices A=(1;1;1), B=(1;−1;−1), C=(−1;1;−1), D=(−1;−1;1) tienen todas las aristas de longitud 2√2. Los seis planos x=y, x=−y, x=z, x=−z, y=z e y=−z reflejan el conjunto sobre sí mismo. Así, «3» corresponde al caso ordinario no tetraédrico y «6» al caso especial que el enunciado no excluye. La solución genérica de contar solo planos verticales y eventualmente uno horizontal no cubre ese caso especial. La observación es una falta de condición; no afirma que una misma pirámide tenga a la vez tres y seis planos.

### A-GEO-025 · geometria.poligonos-regulares · idea central-y-apotema · resuelve y ahoraTu / descripción de figuras

- **Ubicación:** [descripción predeterminada, L67](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/poligonos-regulares.js#L67); usos en R1, [L173 y L181](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/poligonos-regulares.js#L173); R2, L190 y L198; y T1, L244.
- **Lo que dice el texto:** R1 pregunta por un hexágono de «lado ℓ = 16», pero la descripción dice «radio 3: lado 3, apotema 2,6».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** Describir la figura con las medidas matemáticas del ejercicio. Antes de resolver R1: «Hexágono regular de lado 16; se pide su apotema». Después: «Hexágono regular de lado y radio 16, con apotema 8√3». En R2: «Cuadrado de lado 18 y apotema 9; se pide su área». En T1: «Hexágono regular de lado 12; se pide su apotema». Evitar revelar la incógnita en la descripción previa.
- **Fuente:** Recálculo propio mediante los triángulos centrales y Pitágoras; para la relación radio, lado y apotema se aplica la definición de triángulo rectángulo de la propia regla. Como fundamento: Euclides, *Elementos*, edición digital de David E. Joyce, s.f., [I.47, teorema de Pitágoras](https://mathcs.clarku.edu/~djoyce/java/elements/bookI/propI47.html).
- **Nota:** El 3 pertenece a la escala utilizada para dibujar, mientras que las etiquetas del ejercicio se sustituyen por las medidas del problema. La descripción predeterminada sigue calculándose con ese radio de dibujo. En R2 dice lado 4,24 y apotema 2,12, aunque el enunciado fija 18 y 9. La pieza `geo-figura` entrega ese campo `alt` al SVG: no es solo un comentario interno. Esto no exige dibujar a tamaño real ni eliminar la escala: requiere coherencia entre dos textos destinados al alumno. No se comprobó aquí cómo lo anuncia un lector de pantalla concreto.

### A-GEO-026 · geometria.simetria · idea simetria-central · ahoraTu / devolución del distractor eje

- **Ubicación:** [L254](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/simetria.js#L254); reproducido con contradicción en la semilla dirigida 26.
- **Lo que dice el texto:** «respecto del punto O cambian las dos coordenadas».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «La simetría central deja O en el punto medio de P y P′: si O=(h;k), entonces P′=(2h−x;2k−y). No basta con reflejar en una recta que pasa por O». Una coordenada puede conservarse cuando coincide con la correspondiente coordenada del centro.
- **Fuente:** University of Illinois, Math 403, s.f., [“Dilatations, Euler’s Line and Feuerbach’s Nine-point Circle”, §3, definición de reflexión central X↦2Q−X](https://gkfweb.math.illinois.edu/public403/dilatations/dilatations.html).
- **Nota:** En T26, P=(−3;4), O=(−3;−2) y la respuesta correcta es P′=(−3;−8). La abscisa **no cambia**. El distractor señalado es (−3;4), el propio P; la devolución lo describe como si hubiera sido llevado al otro lado de O y exige además cambiar ambas coordenadas. Lo que debe comprobarse es el punto medio: ((−3−3)/2;(4−8)/2)=(−3;−2). Las respuestas de T0, T2, T22 y T26 están bien calculadas; se corrige la generalización de la devolución.

### A-GEO-027 · geometria.poligonos-regulares · varias ideas · resuelve y ahoraTu

- **Ubicación:** `dos-n-lados`, [L467–469](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/poligonos-regulares.js#L467) y L489; también `central-y-apotema`, T1, y `seccion-aurea`, L593, L612, L631 y L640. En `inscritos-notables`, las alternativas decimales necesitan indicar aproximación.
- **Lo que dice el texto:** En T1 de duplicación: «ℓ = √(2 · 5² − 2 · 5 · 3,54) = 3,83»; en R2 y T2: «ℓ = √(2 · 9² − 2 · 9 · 7,79) = 4,66».
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** Conservar las apotemas exactas hasta el último paso. Octógono de R=5: «a₄=5√2/2; ℓ₈=5√(2−√2)≈3,83». Dodecágono de R=9: «a₆=9√3/2; ℓ₁₂=9√(2−√3)≈4,66». Para la sección áurea, conservar φ=(1+√5)/2 y escribir, por ejemplo, «d=18φ≈29,12», sin tratar 1,618 como valor exacto de φ. Indicar «aproximadamente» o «a las centésimas» cuando las opciones sean decimales redondeados.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, 2021, [§10.1, recomendación de conservar valores exactos hasta el resultado final](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-1-non-right-triangles-law-of-sines). Los recálculos concretos son propios.
- **Nota:** La cuenta literalmente impresa para el octógono da √14,6≈3,82099, que redondea a **3,82**, no 3,83. El valor exacto del lado es 3,82683…, que sí redondea a **3,83**. Para el dodecágono, usar 7,79 da √21,78≈4,66690, que redondea a **4,67**; con la apotema exacta sale 4,65874… y **4,66**. Las claves finales actuales son las que corresponden a la precisión completa, pero sus pasos escritos no permiten reproducirlas. En los otros casos basta corregir el signo de aproximación, por ejemplo a=6√3≈10,39 en T1 de `central-y-apotema`.

## Observación editorial, fuera del recuento conceptual

### E-GEO-01 · geometria.poligonos-regulares · idea seccion-aurea · lee

- **Ubicación:** [L531](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/poligonos-regulares.js#L531).
- **Lo que dice el texto:** «para adornar la fiesta de la Candelaria, en Puno».
- **Veredicto:** **AJUSTE EDITORIAL por una regla expresa del proyecto; no es un error matemático**.
- **Lo correcto:** «para adornar una feria escolar en Puno». Conserva el lugar, la cinta de 10 m y el problema de comparación de razones.
- **Fuente:** [Encargo 4, §1, regla 4](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/docs/etapa9/encargo-chatgpt-4.md): se evita la religión como tema de ejemplo. UNESCO, [ficha de la festividad, inscripción de 2014, descripción](https://ich.unesco.org/es/RL/la-fiesta-de-la-virgen-de-la-candelaria-en-puno-00956), incluye su componente religioso junto al festivo y cultural.
- **Nota:** El alcance de la corroboración externa es el texto indexado de la ficha oficial; la apertura directa presentó un control de acceso. No se cuestiona su valor cultural ni se propone quitar las referencias a Puno. El ajuste responde únicamente a la selección de ejemplos que establece el encargo.

## Registro de recálculo: 36 instancias

### Polígonos regulares: 24 instancias

Cada celda enumera las semillas **0; 1; 2**. Los decimales indicados con ≈ son aproximaciones, aunque el texto de la app omita a veces ese signo.

| Idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| central-y-apotema | central 24°; apotema 8√3≈13,86; área 324 | central 36°; apotema 6√3≈10,39; área 324 |
| inscritos-notables | lado 8√3≈13,86; lado 12√2≈16,97; apotema 8√3≈13,86 | lado 16√3≈27,71; lado 8√2≈11,31; apotema 7√3≈12,12 |
| dos-n-lados | lado 5; lado 8√(2−√2)≈6,12; lado 9√(2−√3)≈4,66 | lado 10; lado 5√(2−√2)≈3,83; lado 9√(2−√3)≈4,66 |
| seccion-aurea | diagonal 9φ≈14,56; parte mayor 15/φ≈9,27; diagonal 18φ≈29,12 | diagonal 20φ≈32,36; parte mayor 11/φ≈6,80; diagonal 18φ≈29,12 |

Comprobaciones:

- `central-y-apotema`: 360/15=24; para lado 16, a²=16²−8²=192; para el cuadrado de lado 18, a=9, P=72 y S=72·9/2=324. La pregunta generada de área usa datos geométricamente compatibles en las semillas revisadas. La discrepancia de su descripción de figura está aislada en A-GEO-025.
- `inscritos-notables`: se usaron ℓ₃=R√3, ℓ₄=R√2 y a₆=R√3/2. Todos los lados resultan menores que el diámetro y todas las apotemas menores que R. Los radios de los enunciados y los usados en sus respuestas coinciden.
- `dos-n-lados`: a₃=R/2 da ℓ₆=R. Con a₄=R√2/2 se obtiene ℓ₈²=R²(2−√2). Con a₆=R√3/2 se obtiene ℓ₁₂²=R²(2−√3). Cada lado nuevo es mayor que la mitad del anterior y menor que el anterior; el perímetro aumenta. No se reemplazó el lado por el arco.
- `seccion-aurea`: φ²=φ+1 y 1/φ=φ−1. Así, las partes de un segmento L son L/φ y L/φ², suman L y su cociente es φ. Para L=15, las longitudes exactas son aproximadamente 9,27051 y 5,72949. Para L=11, la parte mayor es aproximadamente 6,79837. En el pentágono, las diagonales de lados 9,18,20 valen aproximadamente 14,56231; 29,12461; 32,36068.

### Simetría: nueve instancias mínimas y tres adicionales

| Idea | T0 | T1 | T2 |
|---|---|---|---|
| simetria-axial | (6;3), reflexión en eje x | (−2;3), reflexión en eje y | (−5;5), reflexión en y=x |
| simetria-central | (−6;7), centro (0;2) | centro (1;3) | (−11;−1), centro (−3;−3) |
| simetria-plano | (5;2;3), reflexión en xz | 4 planos, pirámide regular cuadrada | (4;−5;5), reflexión en xy |

En la simetría axial T2, el punto coincide numéricamente con el reflejo respecto del origen, pero esa alternativa duplicada no se ofrece en la salida observada. Se conserva una sola opción correcta. En la simetría central se comprobaron los puntos medios: para T0, ((6−6)/2;(−3+7)/2)=(0;2); para T2, ((5−11)/2;(−5−1)/2)=(−3;−3).

Comprobaciones adicionales:

| Idea y semilla | Resultado de la revisión |
|---|---|
| simetria-plano, T3 | El enunciado admite el caso tetraédrico; precisar para elegir entre 3 y 6. A-GEO-024 |
| simetria-central, T22 | P=(−1;1), O=(1;−3), P′=(3;−7): cálculo correcto; ambas coordenadas cambian en este caso |
| simetria-central, T26 | P=(−3;4), O=(−3;−2), P′=(−3;−8): cálculo correcto; la abscisa permanece igual y contradice la devolución general. A-GEO-026 |

## Predicciones, reglas y límites

Las siete predicciones mantienen su clave: apotema del hexágono de lado 6 igual a 3√3; apotema del equilátero de circunradio 6 igual a 3; lado del octógono unitario √(2−√2); diagonal del pentágono de lado 1 igual a φ; reflejo de (5;1) en y=x igual a (1;5); composición de los reflejos en los ejes coordenados igual a un giro de 180°; y nueve planos de simetría del cubo.

Para el cubo centrado en el origen, los nueve planos son x=0, y=0, z=0 y x=±y, x=±z, y=±z. Esto comprueba el conteo 3+6 sin confundir planos con aristas. Para la composición de reflejos, (x;y)↦(−x;y)↦(−x;−y): se conserva la orientación del plano, aunque la letra quede girada media vuelta. Se interpretó «vuelve derecha» en ese sentido de orientación y no se convirtió esa expresión por sí sola en otro hallazgo.

El texto histórico sobre duplicar lados en el trabajo de Arquímedes es compatible con el procedimiento de *Medida del círculo*, proposición 3, que utiliza polígonos inscritos y circunscritos. Fuente primaria en traducción: Arquímedes, T. L. Heath, *The Works of Archimedes*, 1897, pp. 91–98, [extracto editorial de Bloomsbury, proposiciones 1 y 3](https://media.bloomsbury.com/rep/files/primary-source-13-archimedes-measurement-of-a-circle.pdf). La unidad se concentra en los inscritos; no se exige desarrollar aquí todo el método histórico. No se volvió a auditar `mundo`.

No hay ideas enteramente sin observaciones en esta parte: las precisiones de aproximación alcanzan las cuatro ideas de polígonos regulares, y las de simetría alcanzan las tres. No se encontraron errores adicionales en sus fórmulas principales ni en las claves de las 33 instancias mínimas con las condiciones que se indicaron.

**Límites de fuentes:** la primera ruta en minúsculas de la página de University of Georgia no abrió, pero sí su ruta alternativa indicada en la ficha; la ficha de UNESCO se corroboró mediante el texto oficial indexado, con bloqueo en apertura directa. Una ficha PDF de UCLA sobre simetrías agotó el tiempo de acceso y un PDF de University of Sydney devolvió 404; no se usaron como pruebas de los seis planos. Ese resultado se apoya en las páginas abiertas de MathWorld y en la comprobación por coordenadas.

Acumulado entregado de geometría: **10 de 18 unidades, 55 ideas, 630 ejemplos fijos, 306 instancias generadas y 27 fichas: 4 graves, 13 medias y 10 leves**, más **E-GEO-01** editorial. La siguiente parte corresponde a áreas poligonales y longitud y áreas circulares.
