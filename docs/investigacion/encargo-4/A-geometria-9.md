# Encargo 4 · Bloque A · Geometría, parte 9: analítica y razonamiento con figuras

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-geometria-9.md`.
- **Cobertura:** unidades 17 y 18 de 18; **12 ideas y 37 instancias generadas**: semillas 0,1,2 de `ahoraTu` en cada idea, más T5 de `conteo-de-triangulos`. Estos archivos no definen `lee`, `resuelve` ni ejemplos fijos en el corte auditado.
- **Resultado:** **6 fichas CORREGIR: 0 graves, 3 medias y 3 leves**. Las 36 variantes mínimas tienen la clave prevista, con las precisiones de condición y redondeo indicadas. En T5 adicional, enunciado y datos de figura no representan la misma cantidad de transversales.
- **Cierre del curso:** con esta parte se completa la auditoría A de las **18 unidades de geometría** del corte indicado. El resumen acumulado está al final.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-GEO-050 | media | razonamiento-con-figuras · conteo-de-triangulos | Exigir transversales paralelas, o que no se crucen dentro del abanico |
| A-GEO-051 | media | razonamiento-con-figuras · distribucion y rutas | Las descripciones deben dar los datos necesarios; la de rutas anticipa la clave |
| A-GEO-052 | media | razonamiento-con-figuras · conteo-de-triangulos | T5 pide tres transversales, pero los datos de figura contienen dos |
| A-GEO-053 | leve | geometria-analitica · distancia-y-division y distancia-punto-recta | Conservar el signo de los incrementos y agrupar números negativos al elevar |
| A-GEO-054 | leve | geometria-analitica · distancia-punto-recta | 45/13 es aproximadamente 3,46, no exactamente |
| A-GEO-055 | leve | razonamiento-con-figuras · series-y-analogias | Distinguir un giro de 90° antihorario de su orientación equivalente tras 270° horario |

## Método y alcance efectivo

Se revisaron predicciones, opciones y devoluciones, todos los pasos de `mira`, las reglas y condiciones, y las 36 instancias mínimas. Se añadió una comprobación dirigida, T5 de conteo de triángulos, tras localizar la variante de tres transversales. T significa `ahoraTu` y el número es la semilla. El rastreo para localizar T5 no se presenta como una auditoría completa de otras semillas.

En distribución y rutas se recuperaron los valores y segmentos que componen las figuras para recalcular los resultados. La comparación se hizo con los datos de contenido, no con una captura ni una sesión de lector de pantalla. No se modificó la app. Se excluyeron `mundo` y glosarios. Los contraejemplos y cálculos son propios.

Archivos: [geometria-analitica.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/geometria-analitica.js) y [razonamiento-con-figuras.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/razonamiento-con-figuras.js).

## Fichas

### A-GEO-050 · geometria.razonamiento-con-figuras · idea conteo-de-triangulos · regla

- **Ubicación:** [L392–394](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/razonamiento-con-figuras.js#L392).
- **Lo que dice el texto:** «Con k transversales, k veces eso»; condición: «todos los rayos salen del mismo vértice y cada transversal los corta a todos».
- **Veredicto:** **CORREGIR (media)**. Si dos transversales se cruzan dentro del abanico, pueden formar triángulos adicionales sin el vértice común. Las figuras usadas para los casos mínimos tienen transversales paralelas; falta trasladar esa condición al texto.
- **Lo correcto:** «Con n+1 rayos y k transversales paralelas, distintas y que cortan todos los rayos, hay k·n(n+1)/2 triángulos». Se puede admitir una condición más general de no intersección dentro del dibujo, pero la versión paralela es suficiente y fácil de reconocer.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, [§13.5, “Find the Number of Combinations Using the Formula”](https://openstax.org/books/algebra-and-trigonometry-2e/pages/13-5-counting-principles): elección de dos rayos sin importar el orden. La restricción geométrica se demuestra con el contraejemplo propio siguiente.
- **Contraejemplo propio:** vértice O=(0;0), rayos sobre y=0 y y=x en el primer cuadrante. Una transversal va de A=(2;0) a B=(2;2); otra, de C=(3;0) a D=(1,5;1,5). Se cruzan en E=(2;1). Hay cuatro triángulos: OAB, OCD, ACE y BDE. La fórmula sin condición daría 2·1·2/2=2. Los dos adicionales usan ambas transversales.

### A-GEO-051 · geometria.razonamiento-con-figuras · ideas distribucion y rutas · textos de las figuras

- **Ubicación:** [L272](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/razonamiento-con-figuras.js#L272), L328, L442 y L501.
- **Lo que dice el texto:** distribución: «Triángulos con un número en cada vértice y otro en el centro». Rutas T1: «Cuadrícula de 3 por 3 cuadras: 10 rutas de A a B avanzando a la derecha o arriba, con una cuadra cerrada».
- **Veredicto:** **CORREGIR (media)**. La descripción de distribución omite todos los números que permiten resolver el ejercicio. La de rutas da la respuesta, pero omite qué tramo está cerrado. Se trata de una incoherencia entre los datos matemáticos del problema y su descripción; no de una prueba de comportamiento de un lector de pantalla.
- **Lo correcto:** describir las posiciones y los datos, dejando el resultado para la solución. Ejemplo listo para distribución T0: «En cada triángulo, el orden es izquierda, derecha, arriba, centro. Los tres completos son (7;2;2;12), (6;4;2;22) y (2;5;4;6). En el cuarto, los vértices son (6;3;4) y falta el centro». Para rutas T1: «Cuadrícula de 3 columnas y 3 filas de cuadras. A=(0;0), B=(3;3). Está cerrado el segmento de (2;3) a (3;3). Solo se avanza a la derecha o arriba».
- **Fuente:** W3C Web Accessibility Initiative, s.f., [*Complex Images*, “Overview” y “Long descriptions”](https://www.w3.org/WAI/tutorials/images/complex/): la representación textual extensa debe contener la información esencial de diagramas complejos. La decisión de reservar la respuesta para la solución es una aplicación didáctica propia, no una cita de esa guía.
- **Comprobación propia:** en la cuadrícula 3×3 hay 20 rutas sin bloqueo. Cerrar (2;3)–(3;3) elimina 10 y deja 10; cerrar en cambio (1;1)–(2;1) elimina 2·3=6 y deja 14. “Una cuadra cerrada” no distingue ambos problemas. El texto alternativo debe indicar cuál es, sin incluir el número que se pregunta.

### A-GEO-052 · geometria.razonamiento-con-figuras · idea conteo-de-triangulos · ahoraTu T5

- **Ubicación:** [L400–409](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/razonamiento-con-figuras.js#L400).
- **Lo que dice el texto:** «Desde un vértice salen rayos que forman 4 espacios, y 3 transversales cortan todos los rayos». La solución dice «3 · 10 = 30».
- **Veredicto:** **CORREGIR (media)**. La salida T5 contiene cinco rayos, pero solo dos segmentos transversales: uno en y=0 y otro en y=2. Corresponden a 20 triángulos. El enunciado y la clave corresponden a tres transversales y 30 triángulos. No se afirma haber observado el renderizado: la discrepancia está en los datos enviados a la figura.
- **Lo correcto:** representar tres transversales paralelas y describirlas, manteniendo 30; o reformular toda esta variante con dos transversales y clave 20. La cantidad debe coincidir en enunciado, figura, descripción y solución.
- **Fuente:** Abramson, 2021, [OpenStax §13.5, combinaciones](https://openstax.org/books/algebra-and-trigonometry-2e/pages/13-5-counting-principles), más recuento directo de los segmentos de la salida T5.
- **Comprobación propia:** con cinco rayos hay C(5,2)=10 triángulos por transversal. Dos transversales paralelas dan 20; tres dan 30. Los dos segmentos de la salida son `b0-0`–`b0-4` y `b1-0`–`b1-4`; no hay un tercer conjunto de puntos ni un tercer segmento transversal. Esto permite reproducir el hallazgo sin depender de una estimación visual.

### A-GEO-053 · geometria.geometria-analitica · ideas distancia-y-division y distancia-punto-recta · ahoraTu

- **Ubicación:** distancia-y-division T0; distancia-punto-recta T0/T2, devolución `sin-div`, [L317](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/geometria-analitica.js#L317).
- **Lo que dice el texto:** para A(−3;−1), B(−15;4), «Δx = 12, Δy = 5»; en la distancia a la recta con B=−4, «√(3² + -4²) = 5».
- **Veredicto:** **CORREGIR (leve)**. De A a B, Δx=−12. Se puede usar 12 como longitud del avance horizontal, pero debe escribirse |Δx|. Al elevar −4, el signo debe quedar dentro de paréntesis. Las claves numéricas son correctas.
- **Lo correcto:** «Δx=−15−(−3)=−12 y Δy=4−(−1)=5; d=√((−12)²+5²)=13». En el denominador: «√(3²+(−4)²)=5».
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§2.1, “Using the Distance Formula”](https://openstax.org/books/algebra-and-trigonometry-2e/pages/2-1-the-rectangular-coordinate-systems-and-graphs); Eric W. Weisstein, s.f., [*2-Dimensional Point-Line Distance*, ecuación (11)](https://mathworld.wolfram.com/2-DimensionalPoint-LineDistance.html).
- **Comprobación propia:** (−4)²=16, mientras que −4²=−16. La primera lectura da √(9+16)=5; la segunda llevaría a √(−7), que no es una distancia real. Cambiar el signo de Δx no altera su cuadrado, pero sí alteraría una pendiente calculada posteriormente con ese incremento.

### A-GEO-054 · geometria.geometria-analitica · idea distancia-punto-recta · ahoraTu T1

- **Ubicación:** [L321](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/geometria-analitica.js#L321).
- **Lo que dice el texto:** «|45| / 13 = 3,46».
- **Veredicto:** **CORREGIR (leve)**. Es una aproximación a dos decimales.
- **Lo correcto:** «d=45/13≈3,46». Ofrecer 45/13 o pedir expresamente la aproximación a dos decimales.
- **Fuente:** Weisstein, s.f., [*2-Dimensional Point-Line Distance*, ecuación (11)](https://mathworld.wolfram.com/2-DimensionalPoint-LineDistance.html); división aritmética propia.
- **Comprobación propia:** para P=(2;4) y 12x+5y+1=0, el numerador es 24+20+1=45 y el denominador √(144+25)=13. Como 3,46·13=44,98, no es igualdad exacta. En T0 y T2, 18/5=3,6 y 8/5=1,6 sí son exactos.

### A-GEO-055 · geometria.razonamiento-con-figuras · idea series-y-analogias · ahoraTu T0/T2

- **Ubicación:** [L233–242](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/razonamiento-con-figuras.js#L233).
- **Lo que dice el texto:** T0 pide «90° antihorario», pero la solución calcula «giro 8 · 270° = 2160°» y la descripción habla de 270° horario por término.
- **Veredicto:** **CORREGIR (leve)**. Ambos giros producen la misma orientación final, pero recorren ángulos distintos y en sentidos distintos. El resultado “arriba, con 10 puntos” sigue siendo correcto.
- **Lo correcto:** mantener el sentido dado: «Ocho giros de 90° antihorario suman 720°, dos vueltas; la flecha vuelve a apuntar arriba». Para T2, cuatro giros suman 360°. Si se usa 270° horario, explicar que se sustituye por una orientación equivalente módulo 360°, no que sea el mismo movimiento.
- **Fuente:** Abramson, *Precalculus 2e*, OpenStax, 2021, [§5.1, ángulos orientados y coterminales](https://openstax.org/books/precalculus-2e/pages/5-1-angles).
- **Comprobación propia:** tomando positivo el sentido antihorario, +90° y −270° difieren en 360° y tienen el mismo lado final. Ocho pasos son +720° o −2160°: dos vueltas antihorarias frente a seis horarias. El número de puntos es independiente del giro: 2+8=10.

## Verificación de las instancias

### Geometría analítica: 18 casos

| Idea | T0 | T1 | T2 |
|---|---|---|---|
| distancia-y-division | desplazamiento (−12;5), distancia 13 | P=(3A+B)/4=(2;−1) | desplazamiento (12;5), distancia 13 |
| pendiente-y-recta | 4/3 | 5/4 | −4 |
| distancia-punto-recta | 18/5=3,6 | 45/13≈3,46 | 8/5=1,6 |
| circunferencia | (x−6)²+(y+3)²=16 | centro (0;0), radio 5 | (x−5)²+(y+5)²=1 |
| parabola | x²=16y: F=(0;4) | y²=−4x: F=(−1;0) | x²=2y: directriz y=−0,5 |
| elipse | c=√(289−64)=15 | c=5, a=13, e=5/13 | c=√(289−64)=15 |

Se comprobó en el contenido estructurado que la regla de distancia punto–recta **sí contiene valor absoluto** y que la ecuación de circunferencia **sí eleva los paréntesis completos**. La extracción a texto simple puede perder esos delimitadores; no se reportan como errores de la app. En la circunferencia T2, r=1 hace coincidir r y r²; la alternativa duplicada se omite. En pendiente T2, Δx=1 hace coincidir Δy con la pendiente; tampoco queda una segunda opción correcta.

En la parábola T1, F=(−1;0) y directriz x=1 son coherentes con la apertura a la izquierda. En el desarrollo de `mira`, √(x²+(y−p)²)=y+p se aplica al caso mostrado p=2, y+2≥0; para una deducción que abarque p<0 habría que usar |y+p|. No se confundió esa demostración particular con la condición general de la regla.

### Razonamiento con figuras: 18 casos mínimos y uno adicional

| Idea | T0 | T1 | T2 |
|---|---|---|---|
| perimetro | 2(10+4)+2·3=34 | 2(7+5)+2·4=32 | 2(10+3)+2·1=28 |
| series-y-analogias | 9.º: arriba, 10 puntos | 9.º: arriba, 19 puntos | 5.º: arriba, 5 puntos |
| distribucion | regla a·b−c: 14 | regla a+b+c+1: 14 | regla (a+b)c: 36 |
| conteo-de-triangulos | 1·C(8,2)=28 | 2·C(5,2)=20 | 1·C(8,2)=28 |
| rutas | 15 | 10 | 5 |
| cubos-ocultos | n=7, tres caras pintadas: 8 | n=5, dos caras pintadas: 36 | n=7, una cara pintada: 150 |

**Caso adicional:** `conteo-de-triangulos`, T5, cuatro espacios y tres transversales según el texto: 30. Los datos de figura incluyen dos transversales: 20. Véase A-GEO-052.

Datos de distribución, en orden (a;b;c;centro), para permitir un cotejo independiente:

| Semilla | Tres figuras completas | Cuarta figura | Comprobación de la clave |
|---|---|---|---|
| T0 | (7;2;2;12), (6;4;2;22), (2;5;4;6) | (6;3;4;?) | 6·3−4=14 |
| T1 | (4;4;3;12), (7;2;1;11), (4;2;3;10) | (4;6;3;?) | 4+6+3+1=14 |
| T2 | (7;1;1;8), (2;3;4;20), (6;5;4;44) | (5;4;4;?) | (5+4)·4=36 |

Se cotejaron las cinco reglas que maneja la actividad: ab−c, a+b+c+1, (a+b)c, ac−b y 2a+b−c. En cada una de estas tres semillas, una sola de esas cinco cumple los tres ejemplos. Esa unicidad es **dentro de este conjunto de hipótesis**, no una prueba de que tres datos determinen una única función imaginable. La advertencia de la idea de series sobre varias reglas posibles es pertinente y se conserva.

Las rutas se comprobaron por un segundo procedimiento, restando las que atraviesan el tramo cerrado:

- T0: cuadrícula 4×2 sin cierre, C(6,2)=15.
- T1: cuadrícula 3×3, cierre (2;3)→(3;3). Total 20; por el cierre pasan C(5,2)·1=10. Quedan 10.
- T2: cuadrícula 4×2, cierre (0;0)→(1;0). Total 15; por el cierre pasan 1·C(5,2)=10. Quedan 5.
- Predicción: cuadrícula 3×2, cierre (1;1)→(2;1). Total 10; por el cierre pasan 2·2=4. Quedan 6.

Para los cubos pintados se comprobó el reparto completo: con n=7, 8+60+150+125=343; con n=5, 8+36+54+27=125. La condición n≥2 evita aplicar la clasificación a un único cubito con seis caras pintadas. En perímetros, las muescas de los casos generados son rectangulares, están en el interior de un lado y no atraviesan la figura; por eso el ancho retirado se repone y solo se agregan dos profundidades.

## Predicciones y límites de la parte

Las doce predicciones dan: división interna (3;4); pendiente vertical no definida; distancia punto–recta 4; circunferencia de centro (2;−3) y radio 4; foco (0;2); distancia focal de elipse 4; perímetro con muesca 22; flecha arriba con 6 puntos; distribución indeterminada entre las dos reglas propuestas, con resultados 16 o 12; abanico con dos transversales paralelas, 12 triángulos; rutas bloqueadas, 6; y un cubito interior sin pintura.

En la distribución inicial, (3;4;2) da 10 tanto con ab−c como con a+b+c+1; (5;2;1) da 9 con ambas. El ejemplo añadido (4;4;3;13) distingue esas dos hipótesis: la segunda daría 12. No se presentó esa elección como un teorema de unicidad entre todas las reglas posibles.

**Sin hallazgos propios en esta parte:** `pendiente-y-recta`, `circunferencia`, `parabola`, `elipse`, `razonamiento-con-figuras.perimetro` y `cubos-ocultos`, dentro de las secciones y semillas auditadas. Las otras ideas conservan sus resultados con las precisiones señaladas.

**Límites:** no se probaron todos los valores de todos los generadores. Las descripciones y las discrepancias de figura se informan como hallazgos de contenido; queda pendiente comprobar cómo se presentan efectivamente en la interfaz y en tecnologías de apoyo. La unidad de geometría analítica auditada contiene circunferencia, parábola y elipse; la hipérbola pertenece al contenido de cónicas revisado en trigonometría, no se inventó aquí una séptima idea.

## Resumen de A-geometria, partes 1–9

| Archivo | Unidades | Ideas | Ejemplos fijos | Instancias generadas revisadas | Graves | Medias | Leves |
|---|---|---:|---:|---:|---:|---:|---:|
| [A-geometria-1.md](A-geometria-1.md) | Segmentos y ángulos; triángulos | 12 | 180 | 72 | 1 | 2 | 3 |
| [A-geometria-2.md](A-geometria-2.md) | Congruencia; polígonos y cuadriláteros | 12 | 180 | 72 | 0 | 1 | 1 |
| [A-geometria-3.md](A-geometria-3.md) | Circunferencia; proporcionalidad y semejanza | 12 | 180 | 72 | 0 | 4 | 4 |
| [A-geometria-4.md](A-geometria-4.md) | Puntos notables; relaciones métricas | 12 | 90 | 54 | 3 | 1 | 1 |
| [A-geometria-5.md](A-geometria-5.md) | Polígonos regulares; simetría | 7 | 0 | 36 | 0 | 5 | 1 |
| [A-geometria-6.md](A-geometria-6.md) | Áreas poligonales; longitud y áreas circulares | 10 | 0 | 30 | 0 | 4 | 3 |
| [A-geometria-7.md](A-geometria-7.md) | Geometría del espacio; poliedros | 9 | 0 | 45 | 0 | 5 | 1 |
| [A-geometria-8.md](A-geometria-8.md) | Prisma y pirámide; sólidos de revolución | 12 | 0 | 36 | 0 | 4 | 5 |
| A-geometria-9.md | Geometría analítica; razonamiento con figuras | 12 | 0 | 37 | 0 | 3 | 3 |
| **Total** | **18 unidades** | **98** | **630** | **454** | **4** | **29** | **22** |

**55 fichas matemáticas o de coherencia del problema**, A-GEO-001 a A-GEO-055, más **E-GEO-01** editorial en la parte 5, fuera del conteo. Las 454 instancias incluyen 450 del muestreo mínimo y cuatro adicionales: tres de simetría en la parte 5 y T5 de conteo en esta parte. Las secciones inexistentes en el corte se declararon como tales; no se contabilizaron como revisadas.

Prioridad de las cuatro graves, ya desarrolladas en sus partes: la afirmación que excluía el paso de una mediatriz por un vértice (A-GEO-001); datos imposibles de perímetro e inradio (A-GEO-017); un dato incompatible de longitud de bisectriz (A-GEO-018); y datos que no permiten aplicar Ptolomeo como cuadrilátero cíclico (A-GEO-019). Las demás fichas precisan condiciones, ambigüedades, correspondencia con figuras o notación, sin convertir una convención peruana bien anunciada en un error.

La auditoría corresponde al main fijado en la cabecera. No certifica la aplicación posterior de las correcciones por Claude ni versiones posteriores de los contenidos. Continúa pendiente el resto del encargo; el siguiente curso en el orden del usuario es razonamiento matemático.
