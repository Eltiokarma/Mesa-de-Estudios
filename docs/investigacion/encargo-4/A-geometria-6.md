# Encargo 4 · Bloque A · Geometría, parte 6: áreas poligonales y circulares

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-geometria-6.md`.
- **Cobertura:** unidades 11 y 12 de 18; **10 ideas, 30 instancias de ahoraTu**, semillas 0, 1 y 2 por idea. Estos dos archivos no definen `lee`, `resuelve` ni ejemplos fijos en el corte auditado.
- **Resultado:** **7 fichas CORREGIR: 0 graves, 4 medias y 3 leves**. Las 30 claves revisadas corresponden al resultado correcto, con los redondeos indicados abajo. Las correcciones afectan condiciones, explicaciones y notación.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-GEO-028 | media | areas-poligonales · area-del-triangulo | El distractor atribuido al coseno debe usar el ángulo del problema |
| A-GEO-029 | media | areas-poligonales · relaciones-cuadrilateros | En Varignon, precisar que se agrupan esquinas opuestas |
| A-GEO-030 | media | longitud-y-areas-circulares · area-del-circulo | Explicar el paso al límite al reacomodar sectores |
| A-GEO-031 | media | longitud-y-areas-circulares · segmento-y-corona | Distinguir segmento menor y mayor al sumar o restar el triángulo |
| A-GEO-032 | leve | longitud-y-areas-circulares · trapecio-circular-y-lunulas | 25π suma círculos completos de radios 3 y 4, no sus semicírculos |
| A-GEO-033 | leve | longitud-y-areas-circulares · arco-y-sector y trapecio-circular-y-lunulas | Identificar como aproximados los coeficientes decimales de π |
| A-GEO-034 | leve | longitud-y-areas-circulares · pi y area-del-circulo | Explicar también el error de unidades en los distractores |

## Método y alcance efectivo

Se leyeron las diez predicciones, sus opciones y devoluciones, los pasos de `mira`, las reglas y sus condiciones. Se recalcularon las treinta instancias generadas y se contrastaron las explicaciones con sus operaciones. T0, T1 y T2 designan las semillas de `ahoraTu`. No se comprobó la apariencia en pantalla; la inspección de datos y textos alternativos no equivale a una prueba visual. No se modificó la app. Se excluyeron `mundo` y glosarios, que pertenecen a otros bloques.

Archivos: [areas-poligonales.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/areas-poligonales.js) y [longitud-y-areas-circulares.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/longitud-y-areas-circulares.js).

Los ejemplos de comprobación son propios. Las fuentes respaldan los conceptos; no se copiaron ejercicios comerciales. Un distractor calculable no constituye por sí solo evidencia empírica de que los alumnos cometan ese error: aquí se coteja la coherencia entre la alternativa y la devolución existente.

## Fichas

### A-GEO-028 · geometria.areas-poligonales · idea area-del-triangulo · ahoraTu, T1

- **Ubicación:** [L147](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/areas-poligonales.js#L147).
- **Lo que dice el texto:** en el triángulo de lados 7 y 8 con ángulo comprendido de 90°, la opción 14 devuelve «El área usa el seno del ángulo, no el coseno».
- **Veredicto:** **CORREGIR (media)**. La clave 28 es correcta, pero 14 no resulta de sustituir sen 90° por cos 90°: esa operación daría 0. Se está empleando cos 60° para fabricar esa alternativa.
- **Lo correcto:** conservar S=7·8·sen 90°/2=28. Si se mantiene la confusión seno/coseno como distractor del catálogo existente, su resultado en este caso es 0 y su devolución puede decir: «cos 90°=0; la altura se obtiene con el seno, que vale 1». También puede retirarse esta alternativa. No atribuir al estudiante un cambio de ángulo no explicado.
- **Fuente:** Jay Abramson, *Precalculus 2e*, OpenStax, 2021, [§5.2, “Calculating Sines and Cosines along an Axis”, ejemplo 2](https://openstax.org/books/precalculus-2e/pages/5-2-unit-circle-sine-and-cosine-functions); y *Algebra and Trigonometry 2e*, 2021, [§10.1, “Finding the Area of an Oblique Triangle Using the Sine Function”](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-1-non-right-triangles-law-of-sines).
- **Comprobación propia:** con lados 4 y 9 perpendiculares, el área es 18. Usar el coseno del ángulo dado produce 0, mientras que usar cos 60° produce 9: son operaciones diferentes. En la idea de paralelogramos, sen 150°=sen 30° sí permite calcular la altura con el ángulo suplementario; no se considera falsa esa equivalencia.

### A-GEO-029 · geometria.areas-poligonales · idea relaciones-cuadrilateros · ahoraTu, T1

- **Ubicación:** [L560](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/areas-poligonales.js#L560).
- **Lo que dice el texto:** «Un cuarto es lo que se recorta en cada par de esquinas».
- **Veredicto:** **CORREGIR (media)**. Falta decir que son esquinas opuestas. Dos esquinas consecutivas no tienen por qué sumar un cuarto del cuadrilátero.
- **Lo correcto:** «Cada par de esquinas opuestas suma un cuarto del área original. Las cuatro esquinas suman la mitad; el paralelogramo de los puntos medios ocupa la otra mitad». La clave 34 para un cuadrilátero de área 68 se conserva.
- **Fuente:** University of Kentucky, MA 341, *Quadrilateral Geometry, Lecture 19*, 2011, [pp. 8–9 del PDF, “Varignon’s Theorem II”, diapositivas 23–25](https://www.ms.uky.edu/~droyster/courses/fall11/ma341/Classnotes/Lecture%2019%20Handouts.pdf). La demostración agrupa los triángulos de vértices opuestos.
- **Contraejemplo propio:** A=(0;0), B=(6;0), C=(4;2), D=(0;2) forman un trapecio de área 10. Al unir puntos medios, las esquinas A y B tienen área 1,5 cada una, y C y D, área 1 cada una. Las consecutivas A+B suman 3, distinto de 10/4=2,5; las opuestas A+C y B+D sí suman 2,5. El paralelogramo interior tiene área 5.

### A-GEO-030 · geometria.longitud-y-areas-circulares · idea area-del-circulo · mira

- **Ubicación:** [L215–221](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/longitud-y-areas-circulares.js#L215).
- **Lo que dice el texto:** «La fila de sectores se vuelve un rectángulo»; «La altura es el radio»; «El rectángulo tiene área base por altura».
- **Veredicto:** **CORREGIR (media)**. La fórmula final es correcta, pero una cantidad finita de sectores conserva bordes curvos. `juega` ya usa “≈” y el texto alternativo dice “casi”; falta conservar esa precisión en la explicación.
- **Lo correcto:** «Al cortar sectores cada vez más delgados, la figura se parece cada vez más a un rectángulo. Su base se acerca a πr y su altura a r. En ese límite obtenemos exactamente S=πr²». No hace falta introducir cálculo diferencial para explicar la aproximación y el límite intuitivo.
- **Fuente:** Australian Mathematical Sciences Institute, s.f., [*Area of circles*, “Dissection by sectors”](https://amsi.org.au/ESA_middle_years/Year8/Year8_2cT/Year8_2cT_R2_pg1.html), que distingue el reacomodo aproximado y su mejora al reducir los sectores.
- **Comprobación propia:** en los datos geométricos del reacomodo con n sectores, la separación de las filas de centros es r cos(π/n), y la suma horizontal de n/2 cuerdas es nr sen(π/n). Para r=2 y n=4 dan √2 y 4√2, respectivamente; no son 2 y 2π. Esto comprueba el carácter aproximado de esas medidas rectas, sin afirmar cómo se ve la figura en pantalla.

### A-GEO-031 · geometria.longitud-y-areas-circulares · idea segmento-y-corona · regla

- **Ubicación:** [L398–401](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/longitud-y-areas-circulares.js#L398).
- **Lo que dice el texto:** «Segmento circular: el sector menos el triángulo de sus dos radios y la cuerda». La condición solo especifica que θ está en radianes.
- **Veredicto:** **CORREGIR (media)**. Restar el área geométrica positiva del triángulo describe el segmento menor. Para el mayor, el triángulo se suma al sector mayor. La fórmula escrita r²(θ−sen θ)/2 sí sirve para ambos si θ corresponde al arco del segmento y está entre 0 y 2π.
- **Lo correcto:** «Para el segmento menor, resta el triángulo al sector menor. Para el mayor, resta el segmento menor al círculo completo, o suma el triángulo al sector mayor. En S=r²(θ−sen θ)/2, θ es el ángulo en radianes del arco que limita el segmento». En θ=π se obtiene un semicírculo y el término triangular es cero. En esa igualdad no hay un segmento estrictamente menor que el otro.
- **Fuente:** Eric W. Weisstein, s.f., [*Circular Segment*, MathWorld, definición y ecuaciones (14)–(15)](https://mathworld.wolfram.com/CircularSegment.html). La deducción por sustracción se presenta para 0<θ<π; la extensión al mayor se comprueba aquí por complementariedad.
- **Contraejemplo propio:** con r=2 y θ=3π/2, el sector mayor mide 3π y el triángulo mide 2. El segmento mayor mide 3π+2, no 3π−2. El menor mide π−2; ambos suman 4π. La expresión de la app da correctamente 2(3π/2−(−1))=3π+2. No reemplazar el seno por su valor absoluto.

### A-GEO-032 · geometria.longitud-y-areas-circulares · idea trapecio-circular-y-lunulas · predice

- **Ubicación:** [L492](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/longitud-y-areas-circulares.js#L492).
- **Lo que dice el texto:** para la alternativa 25π, «Eso suma los semicírculos de los catetos sin restar nada».
- **Veredicto:** **CORREGIR (leve)**. La suma de esos semicírculos es 12,5π. La clave 24 y la demostración de `mira` son correctas.
- **Lo correcto:** «25π corresponde a sumar los círculos completos de radios 3 y 4. Aquí sus semicírculos suman 12,5π; al sumar el triángulo y restar el semicírculo de la hipotenusa, quedan 24».
- **Fuente:** AMSI, s.f., [*Area of circles*, fórmula y descomposición](https://amsi.org.au/ESA_middle_years/Year8/Year8_2cT/Year8_2cT_R2_pg1.html). El cotejo numérico de los tres semicírculos es propio.
- **Comprobación propia:** en el caso publicado, π·3²/2+π·4²/2=12,5π. El semicírculo de diámetro 10 también vale 12,5π. Por tanto, 12,5π+6·8/2−12,5π=24. Como ejemplo adicional, catetos 9 y 12 dan radios 4,5 y 6 y suma de semicírculos 28,125π, igual al de radio 7,5; las dos lúnulas de la configuración de Hipócrates suman 54.

### A-GEO-033 · geometria.longitud-y-areas-circulares · ideas arco-y-sector y trapecio-circular-y-lunulas · ahoraTu

- **Ubicación:** soluciones generadas de `arco-y-sector` T1 y T2, y `trapecio-circular-y-lunulas` T0.
- **Lo que dice el texto:** «120/360 · 2π · 7 = 4,67π»; «240/360 · π · 2² = 2,67π»; «60/360 · π(12² − 4²) = 21,33π».
- **Veredicto:** **CORREGIR (leve)**. Son redondeos del coeficiente de π, no igualdades exactas. La alternativa prevista se reconoce, pero debe anunciarse el redondeo.
- **Lo correcto:** conservar 14π/3, 8π/3 y 64π/3; si se ofrecen coeficientes con dos decimales, escribir respectivamente “≈4,67π”, “≈2,67π” y “≈21,33π”. Pedir explícitamente ese formato cuando se evalúe una aproximación.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, [§10.1, recomendación sobre conservar exactitud hasta el paso final](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-1-non-right-triangles-law-of-sines). Los coeficientes se verifican por fracción del círculo.
- **Comprobación propia:** 14/3=4,666… y no 4,67. Al multiplicar ambos por π la diferencia sigue existiendo: π/300. El área del trapecio de radios 11 y 1, ángulo 30°, sí es exactamente 10π: no añadir aproximación donde no hace falta.

### A-GEO-034 · geometria.longitud-y-areas-circulares · ideas pi y area-del-circulo · ahoraTu

- **Ubicación:** `pi` T0/T2, alternativa `area`; `area-del-circulo` T0/T1/T2, alternativa `long`.
- **Lo que dice el texto:** ante «225π cm», «Ese es el área, πr²»; ante «40π cm²», «Esa es la longitud de la circunferencia, 2πr».
- **Veredicto:** **CORREGIR (leve)**. Esas alternativas pueden representar la confusión buscada, pero sus unidades también están equivocadas. La devolución no debe identificar la cantidad escrita como un área o longitud válida.
- **Lo correcto:** «Aplicaste πr², una fórmula de área; además, esa área tendría unidades cm². Se pide longitud: 2πr cm». En el otro sentido: «Aplicaste 2πr, que calcula longitud en cm. Se pide área en cm²». Se pueden conservar las alternativas incorrectas, corrigiendo la explicación.
- **Fuente:** AMSI, s.f., [*Area of circles*, definición de área y fórmula r²](https://amsi.org.au/ESA_middle_years/Year8/Year8_2cT/Year8_2cT_R2_pg1.html); comprobación dimensional propia con C=2πr.
- **Comprobación propia:** para r=3 cm, C=6π cm y S=9π cm². “9π cm” no es el área; combina el número obtenido con la fórmula de área y la unidad de longitud. No altera la clave correcta del ejercicio.

## Verificación de las treinta instancias

### Áreas poligonales

| Idea | T0 | T1 | T2 |
|---|---|---|---|
| area-del-triangulo | 12·4/2=24 | 7·8·sen 90°/2=28 | 11·2/2=11 |
| razon-de-areas | 28·5/(5+2)=20 | 30·3/(3+3)=15 | 9·2²=36 |
| paralelogramos-y-rombos | 20·8/2=80 | 8·7·sen 150°=28 | 18·4/2=36 |
| trapecios-y-trapezoides | (16+6)·5/2=55 | 9·9·sen 150°/2=20,25 | (15+3)·2/2=18 |
| relaciones-cuadrilateros | 120/2−19=41 | 68/2=34 | 108/2−6=48 |

En los triángulos obtusángulos, la altura exterior no se suma a la base ni se reemplaza por el lado oblicuo. En los rombos, las áreas alternativas 116 y 85 corresponden al cuadrado del lado, obtenido con las semidiagonales: 10²+4² y 9²+2². Para el reparto 3:3, la salida ofrece una sola opción 15; las alternativas que repetirían ese mismo valor se omiten. No hay dos claves correctas en esa salida.

En la relación de áreas con un punto interior de un paralelogramo, las alturas de los triángulos apoyados en bases opuestas suman la altura del paralelogramo. Por eso sus áreas suman S/2. En T0 la otra área es 41, compatible con 19+41=60; en T2, 6+48=54.

### Longitud y áreas circulares

| Idea | T0 | T1 | T2 |
|---|---|---|---|
| pi | r=15: 30π cm | 7 vueltas, r=8: 112π cm | d=14: 14π cm |
| area-del-circulo | r=20: 400π cm² | d=10: 25π cm² | r=18: 324π cm² |
| arco-y-sector | sector: 270·25π/360=18,75π | arco: 120·14π/360=14π/3 | sector: 240·4π/360=8π/3 |
| segmento-y-corona | (12²−4²)π=128π | 60°, r=6: 6π−9√3 | (11²−1²)π=120π |
| trapecio-circular-y-lunulas | (12²−4²)π/6=64π/3 | catetos 5 y 12: 30 | (11²−1²)π/12=10π |

En el segmento T1, el triángulo de radios iguales tiene área 6²·sen 60°/2=9√3. El área resultante es positiva y menor que el sector 6π. En las lúnulas T1, la hipotenusa es 13; su semicírculo mide 169π/8≈66,37 y coincide con la suma de los de los catetos. El resultado pedido es 30, sin π.

## Predicciones, afirmaciones conservadas y límites

Las diez predicciones mantienen sus resultados: área del triángulo obtusángulo 6; parte correspondiente a dos tercios de la base, 12; rombo de diagonales 10 y 6, 30; cuadrilátero de diagonales 10 y 8 y ángulo 30°, 20; Varignon sobre área 40, 20; rueda de radio 0,5 en diez vueltas, 10π m; al duplicar radio, área por cuatro; sector de radio 6 y 60°, 6π; corona de radios 5 y 3, 16π; lúnulas del triángulo 6–8–10, 24.

La fórmula del cuadrilátero convexo con diagonales p,q y ángulo θ es pq sen θ/2; no exige que las diagonales sean perpendiculares. La del trapecio exige bases paralelas y altura perpendicular. Ambas condiciones ya están en las reglas. La cuerda del círculo exterior tangente al interior de una corona concéntrica mide 2√(R²−r²); para R=5,r=3 da 8. Se conservaron estos resultados.

Las desigualdades 223/71<π<22/7 son cotas, no igualdades. La regla distingue correctamente π de sus aproximaciones. Referencia primaria histórica: Arquímedes, traducción de T. L. Heath, *The Works of Archimedes*, 1897, pp. 91–98, [*Measurement of a Circle*, proposición 3](https://media.bloomsbury.com/rep/files/primary-source-13-archimedes-measurement-of-a-circle.pdf).

**Sin hallazgos propios en esta parte:** `razon-de-areas`, `paralelogramos-y-rombos` y `trapecios-y-trapezoides`, dentro de las secciones y semillas revisadas. Las demás ideas tienen las observaciones identificadas; ello no invalida sus fórmulas principales.

**Límites:** tres semillas por generador no prueban todas sus variantes. La condición de convexidad ya aparece en la regla de Varignon; la ficha 029 concierne únicamente a cómo se agrupan las esquinas. No se convirtió la mención de un cuadrilátero “cualquiera” en otro error de clave: para un cuadrilátero simple cóncavo el resultado de mitad de área también se conserva. Las construcciones de lúnulas se entienden con semicírculos en la disposición de Hipócrates, como la figura asociada; no se afirma que cualquier colocación de tres semicírculos produzca esas dos regiones.

Acumulado entregado de geometría: **12 de 18 unidades, 65 ideas, 630 ejemplos fijos, 336 instancias generadas y 34 fichas: 4 graves, 17 medias y 13 leves**, más **E-GEO-01** editorial. La siguiente parte corresponde a geometría del espacio y poliedros.
