# Encargo 4 · Bloque A · Razonamiento matemático, parte 2: trazos y perímetros

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-razonamiento-matematico-2.md`.
- **Cobertura:** unidad `razonamiento-matematico.trazos-y-perimetros`, **4 ideas y 24 instancias generadas**: semillas 0, 1 y 2 de `resuelve` y `ahoraTu` en cada idea. No hay una colección de ejemplos fijos en este archivo del corte auditado.
- **Resultado:** **4 fichas CORREGIR: 0 graves, 3 medias y 1 leve**, más una observación editorial. Las cuatro predicciones y las 24 variantes mínimas tienen la clave correcta; los hallazgos afectan explicaciones y límites de las reglas.
- **Acumulado del curso:** 2 unidades de 19, 9 ideas, 75 ejemplos fijos y 54 variantes; **10 fichas: 0 graves, 8 medias y 2 leves**. Continúa en la parte 3.

## Tabla de CORREGIR

| ID | Gravedad | Idea · lugar | Corrección |
|---|---|---|---|
| A-RM-007 | media | recorrido-minimo · ahoraTu, T0 y T2 | En un recorrido cerrado no basta repetir el palo corto |
| A-RM-008 | media | deslizar-lados · regla | La suma de dos profundidades requiere entrantes rectangulares interiores a un lado y sin solaparse |
| A-RM-009 | media | arcos-que-suman · resuelve | Llamar arco a πD/2; el borde completo de un semicírculo incluye su diámetro |
| A-RM-010 | leve | deslizar-lados · devoluciones | W+H no es la mitad del contorno con entrante; W·H da área en unidades cuadradas |

## Método y alcance

Se leyeron `lee`, preguntas y devoluciones de `predice`, todos los pasos de `mira`, `regla` y sus condiciones. Se resolvieron R0–R2 y T0–T2 de cada idea. R corresponde a `resuelve` y T a `ahoraTu`.

En los grafos se recontó el grado de cada vértice y se comprobó la conexión mediante las aristas declaradas. En los polígonos se sumaron las longitudes del contorno a partir de sus puntos y de la escala indicada. En las semicircunferencias se usaron los diámetros y la longitud de arco exacta, no la aproximación poligonal usada para dibujarlas. Se verificaron los mínimos de los recorridos abiertos y cerrados del rectángulo con cruz. No se ejecutó una auditoría visual de la interfaz ni se modificó la app. Se excluyeron `mundo` y glosario.

Archivo: [trazos-y-perimetros.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/trazos-y-perimetros.js). Las demostraciones y los contraejemplos de este informe son propios.

## Fichas

### A-RM-007 · razonamiento-matematico.trazos-y-perimetros · idea recorrido-minimo · ahoraTu

- **Ubicación:** [L315](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/trazos-y-perimetros.js#L315), devolución de la alternativa `largo`; T0 y T2.
- **Lo que dice el texto:** «Se repitió el palo largo; el corto basta».
- **Veredicto:** **CORREGIR (media)**. Esa explicación solo sirve cuando se puede terminar en otro punto. T0 y T2 exigen regresar al inicio. Repetir únicamente el palo corto deja dos vértices impares y no permite un recorrido cerrado que use las demás líneas una vez.
- **Lo correcto:** para el caso cerrado: «Repetiste solo un palo y todavía quedan dos puntos impares. Para volver al inicio también debes emparejar esos dos». Para el caso abierto, conservar la comparación entre palo largo y corto.
- **Fuente:** Donna Kirk, *Contemporary Mathematics*, OpenStax, 2023, [§12.5, “Euler Circuits” y “Eulerization”](https://openstax.org/books/contemporary-mathematics/pages/12-5-euler-circuits). Para el mínimo ponderado: Richard C. Larson y Amedeo R. Odoni, *Urban Operations Research*, 1981, versión web MIT, [§6.4.4, algoritmo 6.5](https://web.mit.edu/urban_or_book/www/book/chapter6/6.4.4.html).
- **Cuenta rehecha:** T0 tiene ancho 12 y alto 6 cm. Las líneas suman 3(12+6)=54 cm. Repetir el palo corto da 60 cm y permite un recorrido abierto; repetir el largo da 66 cm y también deja dos impares. Para cerrar, el mínimo añade 12+6=18 cm: **72 cm**. T2: 3(12+4)+(12+4)=**64 cm**, no 52 ni 60.
- **Conservar:** las claves y soluciones finales de ambos ejercicios. El problema está en la explicación del distractor.

### A-RM-008 · razonamiento-matematico.trazos-y-perimetros · idea deslizar-lados · regla

- **Ubicación:** [L396–398](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/trazos-y-perimetros.js#L396).
- **Lo que dice el texto:** «Cada entrante agrega dos veces su profundidad»; ecuación «2 · entrantes».
- **Veredicto:** **CORREGIR (media)**. La regla necesita identificar qué corte se hace y qué significa sumar los entrantes. No todo recorte cóncavo añade dos profundidades: el de una esquina puede conservar el perímetro. Tampoco se suman profundidades de cortes que se unen como si sus paredes siguieran separadas.
- **Lo correcto:** «Un entrante rectangular abierto en el interior de un lado, sin llegar a otra parte del borde, sustituye un tramo por otro del mismo ancho y añade dos paredes de profundidad h: el perímetro aumenta 2h. Para varios entrantes separados, se suman sus profundidades». Escribir **P=2(ancho+alto)+2(h₁+…+hₖ)** y definir cada h.
- **Fuente:** Donna Kirk, 2023, [§10.4, “Perimeter”](https://openstax.org/books/contemporary-mathematics/pages/10-4-polygons-perimeter-and-circumference): perímetro como suma de las longitudes del contorno. La restricción del corte y su demostración son propias.
- **Demostración propia:** un entrante de boca a y profundidad h sustituye una longitud a por h+a+h. La diferencia es 2h, siempre que esos tres tramos queden efectivamente en el nuevo contorno.
- **Contraejemplo propio:** de un rectángulo de 10×6 cm se quita en una esquina un rectángulo de 2×3 cm. Se eliminan bordes de 2 y 3 cm y se incorporan otros de 2 y 3 cm. El perímetro permanece en **32 cm**; no aumenta 6 cm.
- **Conservar:** las figuras revisadas usan un entrante interior al lado superior y de profundidad menor que la altura. Sus perímetros sí responden a la fórmula prevista.

### A-RM-009 · razonamiento-matematico.trazos-y-perimetros · idea arcos-que-suman · resuelve

- **Ubicación:** [L527](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/trazos-y-perimetros.js#L527), paso de regla de R0–R2.
- **Lo que dice el texto:** «El borde de medio círculo mide π por su diámetro, entre dos».
- **Veredicto:** **CORREGIR (media)**. πD/2 mide el arco semicircular. Si «borde de medio círculo» significa el perímetro de la región semicircular, falta D. En la figura compuesta de la actividad el diámetro es interior y se omite correctamente, pero esa razón no convierte el arco en el borde completo de un semicírculo aislado.
- **Lo correcto:** «El arco de una semicircunferencia mide πD/2. Aquí sumamos los arcos que forman el borde exterior; el segmento común queda dentro de la figura». Si se explica un semicírculo aislado, añadir: «Su perímetro completo es πD/2+D».
- **Fuente:** Donna Kirk, 2023, [§10.4, “Perimeter” y “Circumference”](https://openstax.org/books/contemporary-mathematics/pages/10-4-polygons-perimeter-and-circumference). La separación entre arco e interior compartido se obtiene al identificar el contorno de cada figura.
- **Contraejemplo propio:** un semicírculo aislado de diámetro 10 cm tiene arco de 5π cm, pero para rodearlo completo se recorren **5π+10 cm**. Si se unen otro semicírculo o varios por el lado opuesto, la parte del diámetro compartida deja de ser borde exterior.
- **Conservar:** la suma exacta de los arcos pequeños es π(d₁+…+dₙ)/2=πD/2. No hace falta que los diámetros pequeños sean iguales; basta que particionen el grande sin huecos ni solapamientos, condición que la regla sí declara.

### A-RM-010 · razonamiento-matematico.trazos-y-perimetros · idea deslizar-lados · ahoraTu, devoluciones

- **Ubicación:** [L434–436](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/trazos-y-perimetros.js#L434).
- **Lo que dice el texto:** opción W+H: «Eso es la mitad del contorno». Opción W·H presentada en cm: «Eso es el área del rectángulo, no su borde».
- **Veredicto:** **CORREGIR (leve)**. Con entrante, W+H es la mitad del perímetro del rectángulo envolvente, no de la figura completa. La segunda devolución debe señalar también el cambio de dimensión: multiplicar longitudes produce cm², mientras la opción conserva cm.
- **Lo correcto:** para W+H: «Sumaste ancho y alto: falta duplicarlos y, si hay entrante, añadir sus dos paredes». Para W·H: «Multiplicar ancho por alto calcula el área del rectángulo en cm²; para el perímetro se suman longitudes en cm».
- **Fuente:** Donna Kirk, 2023, [§10.4, “Perimeter”](https://openstax.org/books/contemporary-mathematics/pages/10-4-polygons-perimeter-and-circumference), magnitud lineal. Comprobaciones numéricas y dimensionales propias.
- **Cuenta rehecha:** T1: W=10, H=7, h=4; P=42 cm, luego P/2=21 cm y **17 cm no es la mitad**. T2: P=36 cm; 13+4=17 cm frente a P/2=18 cm. T0: el producto 14 cm×5 cm es 70 cm², no 70 cm.
- **Conservar:** las claves 42, 36 y 38 cm. Se pide corregir la devolución, no convertir un distractor de confusión entre área y perímetro en una respuesta válida.

## Recuento y resolución de las variantes mínimas

### Un solo trazo

Todos los grafos de esta muestra son conexos. Los grados se recontaron directamente desde sus aristas.

| Instancia | Grados, en el orden de los seis vértices | Impares | Resultado |
|---|---|---:|---|
| R0 | 1, 4, 2, 1, 2, 2 | 2 | Abierto, de un impar al otro |
| R1 | 1, 4, 3, 3, 3, 2 | 4 | No sale sin repetir |
| R2 | 1, 2, 3, 2, 4, 2 | 2 | Abierto |
| T0 | 2, 4, 2, 2, 2, 2 | 0 | Cerrado |
| T1 | 3, 5, 2, 3, 5, 2 | 4 | No sale sin repetir |
| T2 | 2, 3, 2, 3, 4, 2 | 2 | Abierto |

La casita de la predicción tiene grados 4,4,3,3,2: sus dos esquinas inferiores son los extremos obligados. Se conserva la explicación de `lee` que distingue un cruce sin punto marcado de una unión. La conectividad es indispensable: dos triángulos separados tienen cero impares, pero no forman un único trazo.

Fuente del criterio: Kirk, 2023, [§12.5](https://openstax.org/books/contemporary-mathematics/pages/12-5-euler-circuits) y [§12.6, “Euler Trails”](https://openstax.org/books/contemporary-mathematics/pages/12-6-euler-trails). Se aplica a las conexiones no dirigidas del dibujo.

### Recorridos, polígonos y arcos

| Idea | R0 | R1 | R2 | T0 | T1 | T2 |
|---|---:|---:|---:|---:|---:|---:|
| recorrido-minimo | 64 cm | 46 cm | 64 cm | 72 cm | 56 cm | 64 cm |
| deslizar-lados | 32 cm | 34 cm | 36 cm | 38 cm | 42 cm | 36 cm |
| arcos-que-suman | 12π cm | 8π cm | 10π cm | 10π cm | 12π cm | 10π cm |

**Justificación propia de los mínimos:** el marco rectangular de ancho w y alto h más la cruz tiene longitud total 3(w+h). Los cuatro puntos medios del marco son impares. Las distancias mínimas entre puntos medios opuestos son w y h; entre dos adyacentes, (w+h)/2. Si se puede elegir libremente dónde empezar y terminar, basta emparejar el par más cercano, de costo min(w,h): el mínimo abierto es 3(w+h)+min(w,h). Para cerrar, los tres emparejamientos posibles de los cuatro impares cuestan w+h; el mínimo cerrado es 4(w+h). El objetivo es minimizar la longitud total repetida, no elegir pares de manera codiciosa sin comparar la suma.

La predicción usa w=6, h=4: total 30 cm, recorrido abierto 34 cm y cerrado 40 cm. La predicción de escalones da 2(10+6)+2·2=36 cm. La de arcos da 6π+6π=12π cm.

Unidad `razonamiento-matematico.trazos-y-perimetros`: idea 1 sin observaciones conceptuales; ideas 2–4 con las precisiones anteriores, sin otros hallazgos en las variantes mínimas.

## Observación editorial fuera del conteo conceptual

**E-RM-02 · arcos-que-suman, lee:** [L472](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/trazos-y-perimetros.js#L472) introduce «puertas de las iglesias de Puno». Por la [regla 4 del encargo](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/docs/etapa9/encargo-chatgpt-4.md), sustituir el contexto religioso por una puerta o ventana de arco semicircular, sin atribuirle una frecuencia arquitectónica local que no se ha comprobado. No cambia la matemática.

## Dudas y límites pendientes

- Las figuras de semicircunferencias contienen puntos por encima del límite nominal superior de sus datos de dibujo. Sin revisar el encuadre real de la pieza no se puede afirmar que la interfaz recorte el arco. Se deja como comprobación visual pendiente, fuera del conteo conceptual.
- El muestreo de generadores cubre 0,1,2; no certifica todas las semillas.
- Los códigos de distractores nuevos siguen necesitando la revisión de respaldo del bloque C. Este informe no convierte una explicación plausible en evidencia sobre errores frecuentes de alumnos.
