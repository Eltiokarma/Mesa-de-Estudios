# B · Errores documentados de alumnos: Trigonometría

30 de noviembre de 2026. Encargo 3. Referencia: `main@e6e22a7d52bfb7d13a26d96cf64f6c8d67fc5681`. **19 unidades inventariadas; 21 fichas.** Investigación para fundamentar alternativas; no auditoría de los distractores actuales.

## CORREGIR antes de redactar alternativas

| Gravedad | Problema | Decisión |
|---|---|---|
| Grave | Tratar razones de longitudes como coordenadas con signo, sin explicar la transición. | Separar triángulo rectángulo, ángulo de referencia y punto de la circunferencia. |
| Grave | Confundir función inversa con recíproco, o dar una sola solución principal como conjunto solución. | Hacer explícitos dominio, intervalo y periodicidad. |
| Media | Atribuir a una muestra mexicana los errores que su artículo cita de estudios anteriores. | BT18 identifica el antecedente y su verificación incompleta. |
| Media | Usar frecuencias de categorías amplias como frecuencias de una fórmula errónea. | No se asigna porcentaje a las formulaciones adaptadas. |
| Media | Repetir sin revisar las cifras de Tuna (2013), Gür (2009) o Setiawan y Sunardi (2023). | Hay discordancias internas; se aprovechan respuestas cualitativas localizadas, no sus porcentajes globales. |
| Leve | Ubicar el estudio chileno de Castro y Cárcamo en Atacama. | La afiliación es Universidad Austral de Chile. Su muestra de 2023 es de 60 estudiantes; no mezclarla con comunicaciones anteriores. |

## Criterio de evidencia

**D:** pasaje pertinente del texto primario leído. **D-espejo:** copia del mismo artículo. **R:** antecedente citado por otro estudio, todavía sin comprobación del original. **Transferencia:** el patrón está documentado, pero su aplicación a un subtema nuevo es propuesta nuestra. Ninguno de estos estudios mide prevalencia entre postulantes peruanos.

Los ejemplos son **adaptaciones nuestras**, no transcripciones. Cada código remite a autor, año, población, enlace y localizador en las fuentes. «Sin porcentaje» significa que no se verificó una frecuencia para ese error específico. La gravedad es grave si cambia una propiedad central; media si afecta una condición o representación; leve si es una precisión acotada. Se distingue una dificultad explicativa de una respuesta matemáticamente falsa.

## Fichas por unidad

### 01 · `trigonometria.angulo-trigonometrico`

- **BT01 · Grave · D.** Confundir las medidas de una vuelta en grados y radianes. **Ejemplo:** «Una vuelta mide 360 radianes». Tuna (2013), [T01], tabla 3, recoge esa respuesta. Sin porcentaje por discordancia entre tabla y comentario. **Devolución propuesta:** recorrer una vuelta con el radio como unidad del arco y obtener 2π rad.

### 02 · `trigonometria.longitud-de-arco-y-sector`

- **BT02 · Grave · D.** Leer una medida en radianes como si estuviera en grados. **Ejemplo:** usar 3° cuando el dato es 3 rad para calcular el radio de un arco. [T01], pregunta 4. Sin porcentaje. **Devolución:** escribir primero θ=s/r; convertir únicamente si se necesita cambiar de unidad. La evidencia se refiere al arco, no acredita errores específicos de área de sector.

### 03 · `trigonometria.razones-trigonometricas-agudas`

- **BT03 · Grave · D.** Cambiar los lados que forman una razón. **Ejemplo:** tan α = hipotenusa/cateto adyacente. Gür (2009), [T02], pregunta 3. El artículo recoge esa formulación en una tarea sobre tangente; su uso aquí diagnostica la definición básica. Sin porcentaje específico. **Devolución:** identificar opuesto y adyacente respecto de α antes de dividir.

### 04 · `trigonometria.triangulos-rectangulos`

- **BT04 · Media · D.** No identificar el cateto opuesto y el adyacente en la figura de trabajo. **Ejemplo:** «No sé cuál de estos lados es el adyacente al ángulo señalado». [T02], pregunta 5. Es una dificultad explícita, no una regla falsa universal. Sin porcentaje. **Devolución:** rotar la misma figura conservando α y pedir que se marquen sus lados; no asociar «adyacente» con «horizontal».

### 05 · `trigonometria.recta-en-el-plano`

- **BT05 · Grave · D.** Creer que pasar por el origen implica pendiente cero. **Ejemplo:** «y=2x tiene pendiente cero porque pasa por (0,0)». Birgin (2012), [T03], pregunta Q6, entrevistas S5/S2. Sin porcentaje específico. **Devolución:** comparar dos desplazamientos sobre la recta y separar pendiente de ordenada al origen.

### 06 · `trigonometria.angulos-en-posicion-normal`

- **BT06 · Grave · D-espejo.** Asignar signos por la fracción escrita sin comprobar el cuadrante. **Ejemplo:** con tan θ=−15/8 y θ en II, tomar cos θ=8/17 y csc θ=−17/15. Setiawan y Sunardi (2023), [T04], S4. Sin porcentaje. **Devolución:** en II, x<0, y>0, r>0; el cociente negativo no fija por sí solo cuál coordenada es negativa.

### 07 · `trigonometria.reduccion-al-primer-cuadrante`

- **BT07 · Grave · D.** Cambiar de argumento sin la cofunción correspondiente. **Ejemplo:** sen(π/2−α)=sen α. Castro y Cárcamo (2023), [T05], E3. Sin porcentaje. **Devolución:** contrastar con α=30° y justificar sen(90°−α)=cos α.

### 08 · `trigonometria.circunferencia-trigonometrica`

- **BT08 · Grave · D.** Recuperar un valor notable con el signo equivocado. **Ejemplo:** cos π=1. [T05], E12. Sin porcentaje. **Devolución:** localizar el punto (−1,0); no resolverlo únicamente con una tabla memorizada.

### 09 · `trigonometria.identidades-fundamentales`

- **BT09 · Grave · D.** Sustituir una identidad por otra falsa. **Ejemplo:** cos²x−sen²x=1 para cualquier x. [T05], E19. Sin porcentaje. **Devolución:** un contraejemplo basta para refutarla; la identidad válida lleva suma.
- **BT10 · Media · D.** Dar un solo valor numérico como demostración de una identidad. **Ejemplo:** «La igualdad vale para 30°, luego está demostrada». [T02], pregunta 1. Sin porcentaje reutilizado. **Devolución:** distinguir comprobación puntual y argumento para todos los valores admisibles.

### 10 · `trigonometria.arcos-compuestos`

- **BT11 · Grave · D.** Distribuir una función sobre una resta. **Ejemplo:** sen(a−b)=sen a−sen b. [T05], E9. Sin porcentaje. **Devolución:** comparar ambos miembros con a=90°, b=30° y reconstruir la fórmula correcta.

### 11 · `trigonometria.arcos-multiples`

- **BT12 · Grave · D.** Alterar simultáneamente argumento, potencia y signo de una identidad. **Ejemplo:** cos²(2x)=2cos²x+1. [T05], E54. Sin porcentaje. **Devolución:** separar cos(2x) de [cos(2x)]² y verificar con x=0.

### 12 · `trigonometria.transformaciones-trigonometricas`

- **BT13 · Grave · Transferencia de BT11.** La falsa distribución de seno documentada en [T05] puede servir como antecedente para comprobar una transformación de sumas. **Ejemplo de diagnóstico propuesto:** sen a+sen b=sen(a+b). Esta formulación exacta no se atribuye a E9. Sin porcentaje. **Límite:** falta evidencia específica de errores en las fórmulas de suma a producto de esta unidad; no presentar una ficha transferida como estudio directo de esas fórmulas.

### 13 · `trigonometria.funciones-trigonometricas`

- **BT14 · Media · D.** Considerar que no se puede estimar un seno sin recibir un triángulo con medidas. **Ejemplo:** «No puedo aproximar sen 170° si no me dan los lados». Weber (2005), [T06], entrevista de Steve. Es una limitación de representación documentada, no una respuesta numérica inventada. Sin porcentaje. **Devolución:** construir una circunferencia y estimar signo y orden de magnitud.

### 14 · `trigonometria.funciones-trigonometricas-inversas`

- **BT15 · Grave · D.** Interpretar el exponente −1 de la función inversa como recíproco. **Ejemplo:** arccos x=1/cos x. Mesa y grupo TMCC (2014), [T07], entrevista, p. 102. Sin porcentaje. **Devolución:** escribir arccos para la inversa y sec para el recíproco, contrastando entrada y salida.

### 15 · `trigonometria.ecuaciones-trigonometricas`

- **BT16 · Grave · D.** Dar solo soluciones del primer cuadrante. **Ejemplo:** para sen x=1/2 en [0°,360°), entregar únicamente 30°. [T05], E45, patrón adaptado. Sin porcentaje. **Devolución:** revisar intersecciones con la circunferencia y el intervalo pedido.
- **BT17 · Media · D-espejo.** Dejar ± después de extraer una raíz aunque el cuadrante determine un signo. **Ejemplo:** θ en II, sen θ=3/5, concluir cos θ=±4/5. [T04], S5, patrón adaptado. Sin porcentaje. **Devolución:** ± describe dos posibilidades algebraicas; la condición geométrica selecciona −4/5.

### 16 · `trigonometria.triangulos-oblicuangulos`

- **BT18 · Grave · R; uso condicionado.** Aplicar razones de triángulo rectángulo a cualquier triángulo llamando hipotenusa al lado mayor. **Ejemplo:** en un triángulo sin ángulo recto, escribir sen A=lado opuesto/lado mayor. Torres-Corrales y Montiel-Espinosa (2021), [T08], p. 204, atribuyen el patrón a De Kee, Mura y Dionne (1996). **No es resultado de su muestra mexicana.** La población original y su frecuencia no quedaron verificadas; el antecedente es útil, pero requiere consultar el original antes de presentarlo como ficha empírica plenamente cerrada. **Devolución:** comprobar primero la existencia de un ángulo recto; en el caso general emplear ley de senos o cosenos según los datos.

### 17 · `trigonometria.areas-y-lineas-notables`

- **BT19 · Grave · D.** Reconocer como altura solo el segmento vertical de un dibujo con base horizontal. **Ejemplo:** «No se pueden comparar las áreas porque no aparecen las alturas», aunque las bases compartan la misma altura oblicua. Krajcevski y Sears (2019), [T09], tabla 1 y análisis pp. 95–97. Sin porcentaje por esa explicación exacta. **Devolución:** elegir otra base, trazar la perpendicular y conservar el área al rotar el dibujo.

### 18 · `trigonometria.conicas`

- **BT20 · Grave · D-espejo.** Omitir la potencia que distingue una parábola de una recta. **Ejemplo:** «La ecuación de esta parábola es y=4ax». Sudihartinih y Purniati (2020), [T10], entrevista de la tarea 1. Sin porcentaje del patrón; los porcentajes de la tabla 3 son de respuestas incorrectas completas, con denominadores por tarea. **Devolución:** comparar la gráfica lineal con y²=4ax e identificar foco, directriz y vértice.

### 19 · `trigonometria.coordenadas-polares-y-complejos`

- **BT21 · Grave · D-espejo.** Interpretar la coordenada radial como altura cartesiana. **Ejemplo:** medir r verticalmente desde el eje horizontal de una curva polar. Habre (2017; publicación electrónica 2016), [T11], entrevista de Lisa, §5.4. Sin porcentaje. **Devolución:** marcar el rayo del ángulo θ y medir sobre él; contrastar r positivo y negativo. La ficha acredita coordenadas polares, no errores específicos de operaciones con complejos o de De Moivre.

## Fuentes y población

| Código | Autor, año, documento y enlace | Población y localizador consultado |
|---|---|---|
| T01 | Tuna, A. (2013). [A Conceptual Analysis of the Knowledge of Prospective Mathematics Teachers about Degree and Radian](https://files.eric.ed.gov/fulltext/EJ1158633.pdf). | Turquía; 93 futuros profesores, 3.º/4.º universitario; cinco entrevistas. Tablas 3–4. No reutilizar sus porcentajes: tabla y prosa no coinciden. Su clasificación de «grado» también exige cautela: una fracción angular de vuelta no depende del radio. |
| T02 | Gür, H. (2009). [Trigonometry Learning](https://files.eric.ed.gov/fulltext/EJ860819.pdf). | Turquía; 140 alumnos de 10.º y seis docentes; resultados, preguntas 1, 3 y 5. Algunas respuestas clasificadas como correctas contienen notación o razonamientos cuestionables; no se adopta toda la rúbrica del artículo. |
| T03 | Birgin, O. (2012). [Investigation of Eighth-Grade Students’ Understanding of the Slope of the Linear Function](https://files.eric.ed.gov/fulltext/ED561782.pdf). | Turquía; 115 alumnos de 8.º, seis entrevistas; Q6, pp. 151–153. |
| T04 | Setiawan, Y. E., y Sunardi (2023). [Classification of errors in determining trigonometry function values at standard positions](https://journals2.ums.ac.id/jramathedu/article/view/1625). [Texto consultado](https://www.researchgate.net/publication/383583450_Classification_of_errors_in_determining_trigonometry_function_values_at_standard_positions). | Indonesia, Malang; primer semestre de formación docente. Método: 92 evaluados, 46 con errores, ocho entrevistados; el resumen dice 34 con errores. Se conservan los casos S4/S5 y se excluyen porcentajes por esa inconsistencia. |
| T05 | Castro, T., y Cárcamo, A. (2023). [Errores en la Resolución de Ecuaciones Trigonométricas: un Estudio Exploratorio con Estudiantes de Primer Año de Ingeniería](https://www.scielo.br/j/bolema/a/YjNnLWWKfbN9ByDFHzCvwWH/?lang=es). | Chile; 60 estudiantes de primer año de Ingeniería, asignatura de geometría; §4.1–4.4, casos individualizados. No hay porcentaje verificado para cada formulación seleccionada. |
| T06 | Weber, K. (2005). [Students’ Understanding of Trigonometric Functions](https://files.eric.ed.gov/fulltext/EJ747914.pdf). | Estados Unidos; estudiantes universitarios, enseñanza convencional y experimental; entrevista Steve, pp. 101–102. No inferir prevalencia poblacional ni superioridad causal universal de un método. |
| T07 | Mesa, V., y The Teaching Mathematics in Community Colleges Research Group (2014). [Using Community College Students’ Understanding of a Trigonometric Statement to Study Their Instructors’ Practical Rationality in Teaching](https://journalofmathed.scholasticahq.com/article/90052-using-community-college-students-understanding-of-a-trigonometric-statement-to-study-their-instructors-practical-rationality-in-teaching/attachment/186635.pdf). | Estados Unidos; community college, trigonometría, precálculo y cálculo; entrevistas y pruebas 2010–2011. Caso de confusión inversa/recíproca, p. 102; sin frecuencia general. |
| T08 | Torres-Corrales, D. C., y Montiel-Espinosa, G. (2021). [Resignificación de la razón trigonométrica en estudiantes de primer año de Ingeniería](https://funes.uniandes.edu.co/wp-content/uploads/tainacan-items/32454/1203920/Torres2021Resignificaci25C325B3n.pdf). | Estudio de diseño en México, primer año de Ingeniería. Para BT18 se leyó su revisión, p. 204, que atribuye el error a De Kee et al. (1996); no usar la población mexicana para ese antecedente. |
| T09 | Krajcevski, M., y Sears, R. (2019). [Common Visual Representations as a Source for Misconceptions of Preservice Teachers in a Geometry Connection Course](https://cimt.org.uk/ijmtl/index.php/IJMTL/article/download/189/67). | Estados Unidos; 16 futuros profesores de middle school; examen final de geometría, tabla 1 y análisis de altura. |
| T10 | Sudihartinih, E., y Purniati, T. (2020). [Students’ Mistakes and Misconceptions on the Subject of Conics](https://ejournal.upi.edu/index.php/ije/article/view/19130). [Copia consultada](https://pdfs.semanticscholar.org/dced/d7e3bbc99a38eebfdcf478682cdae3e61766.pdf). | Indonesia; 91 universitarios de primer semestre, datos de 2017. Entrevista de tarea 1; tablas con 46/47 respuestas según tarea, no 91 por cada ítem. |
| T11 | Habre, S. (2017). [Students’ challenges with polar functions](https://doi.org/10.1080/0020739X.2016.1220027). [Texto consultado](https://www.academia.edu/107756985/Students_challenges_with_polar_functions_covariational_reasoning_and_plotting_in_the_polar_coordinate_system). | Líbano, universidad de modelo estadounidense, cálculo de nivel sophomore; entrevista individual de Lisa. No convertir diferencias entre exámenes y entrevistas en un único porcentaje de alumnos. |

## Cobertura y uso

Las 19 unidades tienen entrada explícita. BT13 es transferencia y BT18 un antecedente secundario pendiente de cerrar; por ello **no se declara evidencia empírica directa para las 19**. No se encontró en esta revisión una muestra peruana que documente estos patrones concretos con frecuencia comprobable. Tampoco se cubren todos los subtemas de cada unidad: sectores, suma a producto, leyes de triángulos oblicuos y operaciones complejas requieren ampliación específica.

Para llevar una ficha al banco de alternativas: conservar el código de fuente, formular un único error por opción y añadir una devolución que explique la condición violada. Probar por separado un fallo de cálculo y una concepción: una respuesta aislada no permite diagnosticar con certeza la causa. Los casos adaptados se deben pilotar localmente; su utilidad como distractores peruanos aún no está medida.

Fin del informe B-trigonometria.
