# Encargo 4 · Bloque A · Razonamiento matemático, parte 1: deducción y parentesco

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-razonamiento-matematico-1.md`.
- **Cobertura:** una unidad, `razonamiento-matematico.razonamiento-deductivo`; sus **5 ideas, 75 ejemplos fijos y 30 instancias generadas**: semillas 0, 1 y 2 de `resuelve` y `ahoraTu` en cada idea.
- **Resultado:** **6 fichas CORREGIR: 0 graves, 5 medias y 1 leve**, más una observación editorial fuera del conteo conceptual. No se encontró una clave errónea en los 75 ejemplos fijos bajo sus datos y figuras. Se precisan condiciones y alcance de algunas formulaciones generales.
- **Continuación:** quedan 18 unidades del curso. Esta parte no certifica el resto.

## Tabla de CORREGIR

| ID | Gravedad | Idea · lugar | Corrección |
|---|---|---|---|
| A-RM-001 | media | conclusion-necesaria y si-entonces · mira/resuelve/ahoraTu | Cambiar «nada con certeza» por lo que concretamente no se puede decidir |
| A-RM-002 | media | si-entonces · predice/mira | Mantener la misma referencia temporal: «no llueve ahora» no equivale a «no llovió» |
| A-RM-003 | media | dos-atributos · condición de la regla | Distinguir la pista que vincula dos atributos de la que niega ese vínculo |
| A-RM-004 | media | parentesco · regla y resuelve | Contar el camino entre personas sin sumar un regreso por la misma rama como parentesco nuevo |
| A-RM-005 | media | parentesco · predice | Indicar que los papeles de padre e hijo se cumplen dentro del grupo presente |
| A-RM-006 | leve | parentesco · E14, datos | Presentar «mismo padre y misma madre» como condición del problema, no como definición exhaustiva de hermano |

## Método y límites

Se leyeron `lee`, predicciones con sus alternativas y devoluciones, todos los pasos de `mira`, reglas y condiciones. Se resolvieron los 15 ejemplos de cada idea y las seis instancias mínimas por idea. Se comprobaron exclusiones y repartos, inclusión e intersección de grupos, los cuatro casos de un condicional y los ocho de una cadena de tres proposiciones, y las relaciones indicadas por las familias.

R0 significa `resuelve.generar(0)`; T0 significa `ahoraTu.generar(0)`; E1 es el primer ejemplo fijo de la idea. Las figuras se contrastaron mediante los datos de personas, relaciones, conjuntos y repartos que contienen. **No se realizó una comprobación visual de la interfaz ni de lectores de pantalla.** No se modificó la app. Se excluyen `mundo` y el glosario, que corresponden a otros encargos.

Fuente de contenido: [razonamiento-deductivo.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/razonamiento-deductivo.js). Los ejemplos y contraejemplos propuestos abajo son propios.

## Fichas

### A-RM-001 · razonamiento-matematico.razonamiento-deductivo · ideas conclusion-necesaria y si-entonces · mira/resuelve/ahoraTu

- **Ubicación:** [L1333](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/razonamiento-deductivo.js#L1333), L1669; caso concreto R0 y T1 de `si-entonces`.
- **Lo que dice el texto:** «Los dos cumplen las premisas y se contradicen: no se asegura nada»; «Nada vale en los dos»; respuesta «Nada con certeza».
- **Veredicto:** **CORREGIR (media)**. Se quiere decir que una relación o una proposición adicional no queda determinada. La frase absoluta también niega lo que sí se sabe por los datos y lo que comparten todos los casos. Dos modelos alternativos tampoco constituyen una contradicción de las premisas: discrepan en la afirmación examinada.
- **Lo correcto:** en los aros: «Ambos dibujos cumplen las premisas, pero uno tiene quenistas que bailan y el otro no. No se puede asegurar que algún quenista baile diablada». En el condicional: «Sabemos que el número es par; no podemos decidir si termina en 0». Adaptar la pregunta a la proposición pendiente y usar como alternativa «No se puede determinar si termina en 0». Cuando el dato es no-p, precisar que no se determina q.
- **Fuente:** Donna Kirk, *Contemporary Mathematics*, OpenStax, 2023, [§2.4, tabla del condicional](https://openstax.org/books/contemporary-mathematics/pages/2-4-truth-tables-for-the-conditional-and-biconditional); Philip B. Stark, *SticiGui*, University of California, Berkeley, s. f., [“Categorical Logic”, “Categories as Sets”](https://www.stat.berkeley.edu/~stark/SticiGui/Text/categoricalLogic.htm). Las aplicaciones siguientes son propias.
- **Contraejemplo propio:** bajo «si termina en 0, es par» y «es par», los números 20 y 24 son dos casos posibles. Discrepan sobre terminar en 0, pero **ambos son pares**: no es verdad que nada valga en los dos.
- **Conservar:** E9 de `si-entonces` ya dice «no se concluye nada de la puerta», una formulación delimitada. También son adecuadas las opciones que precisan «Nada seguro entre ciclistas y cantantes».

### A-RM-002 · razonamiento-matematico.razonamiento-deductivo · idea si-entonces · predice y mira

- **Ubicación:** [L1590–1614](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/razonamiento-deductivo.js#L1590).
- **Lo que dice el texto:** «Pasas por la calle y la pista está seca. ¿Qué se puede asegurar?»; clave «Que no llovió». La alternativa de que llovió y se secó se descarta porque «le agrega tiempo a la regla».
- **Veredicto:** **CORREGIR (media)**. La misma clave cambia de presente a pasado. La regla del texto relaciona lluvia y humedad, pero no establece cuánto dura la humedad ni qué intervalo pasado se examina. El método lógico es correcto si p y q conservan exactamente su significado temporal.
- **Lo correcto:** «En este modelo, siempre que llueve ahora, la pista está mojada ahora. La pista está seca ahora. ¿Qué se concluye sobre la lluvia ahora? — No llueve ahora». Alternativamente, definir expresamente un único intervalo observado y formular ambos hechos respecto de él.
- **Fuente:** Donna Kirk, 2023, [§2.5, “Compose the Converse, Inverse, and Contrapositive of a Conditional Statement”](https://openstax.org/books/contemporary-mathematics/pages/2-5-equivalent-statements): la contraposición conserva las mismas proposiciones y las niega. El contraejemplo temporal es propio.
- **Contraejemplo propio:** a las 8:00 llueve y la pista está mojada; a las 12:00 no llueve y la pista ya está seca. Se cumple «si llueve, está mojada» en ambos momentos. La sequedad a las 12:00 permite negar la lluvia **en ese momento** bajo el modelo, pero no la lluvia de las 8:00.
- **Nota:** la condición de la regla ya exige mantener el significado de p y q. Aplicar esa precisión al lenguaje de la pregunta y de la solución.

### A-RM-003 · razonamiento-matematico.razonamiento-deductivo · idea dos-atributos · regla

- **Ubicación:** [L945](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/razonamiento-deductivo.js#L945).
- **Lo que dice el texto:** «una pista que nombra dos cosas habla de una misma persona».
- **Veredicto:** **CORREGIR (media)**. Falta distinguir la afirmación de una coincidencia de su negación. La propia unidad contiene pistas como «quien toca bombo no vive en Lampa»: los dos atributos nombrados no corresponden a la misma persona.
- **Lo correcto:** «Una pista entre dos listas se marca en el cuadro de esas listas: ✓ si afirma que los dos atributos corresponden a la misma persona; ✗ si lo niega. Después se trasladan esas restricciones a los nombres de las personas».
- **Fuente:** Donna Kirk, 2023, [§2.4, significado del condicional](https://openstax.org/books/contemporary-mathematics/pages/2-4-truth-tables-for-the-conditional-and-biconditional). Aplicación propia a una asignación uno a uno; las condiciones de unicidad de ambas listas ya están declaradas en la unidad.
- **Contraejemplo propio:** tres alumnos tienen instrumentos y ciudades sin repetir. Ana toca bombo y vive en Puno; Beto toca quena y vive en Lampa; Ciro toca charango y vive en Juliaca. Es verdadera «quien toca bombo no vive en Lampa», pero unir bombo y Lampa con ✓ daría una asignación falsa.
- **Conservar:** E3, E6 y E9 resuelven correctamente las pistas negativas. El cambio es la generalización de la regla, no sus claves.

### A-RM-004 · razonamiento-matematico.razonamiento-deductivo · idea parentesco · regla y resuelve

- **Ubicación:** [L1883–1887](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/razonamiento-deductivo.js#L1883), L1934.
- **Lo que dice el texto:** «primo: sube 2, baja 2»; en la explicación generada: «sumo los tramos».
- **Veredicto:** **CORREGIR (media)**. Contar subidas y bajadas funciona para el camino que conecta a las personas en el árbol utilizado; no basta contar todos los movimientos verbales si se vuelve por una línea ya recorrida. La excepción está bien explicada en ejemplos avanzados, pero falta en la regla que el alumno reutiliza.
- **Lo correcto:** «Sigue a las personas mencionadas, en orden. Si vuelves por la misma línea, has regresado a alguien ya identificado. Para reconocer el parentesco, cuenta el camino entre la persona inicial y la final sin esos regresos. Subir dos y bajar dos por otra rama lleva a un primo».
- **Fuente:** RAE y ASALE, *Diccionario de la lengua española*, edición en línea consultada el 1-12-2026, voces [“primo”, acepción de parentesco](https://dle.rae.es/primo) y [“tío”, acepción de hermano de uno de los padres](https://dle.rae.es/t%C3%ADo). La distinción entre un recorrido con regreso y el camino de parentesco se demuestra aquí, sin atribuir al diccionario un algoritmo.
- **Contraejemplo propio:** Mateo es hijo único de Diego, y Diego es hijo único de Ernesto. «El hijo del único hijo de mi abuelo paterno», dicho por Mateo, conduce a Ernesto, luego a Diego y después al propio Mateo. Se subieron dos líneas y bajaron dos; no apareció un primo.
- **Conservar:** E7, E11 y E15 ya reconocen regresos por la misma rama. El generador de cadenas revisado evita combinaciones que producirían ese problema. No se reporta una clave errónea de esos ejemplos.
- **Límite adicional:** el esquema presentado usa relaciones de progenitores e hijos. No extender sus tablas automáticamente al tío por matrimonio ni a cualquier uso coloquial de «tío».

### A-RM-005 · razonamiento-matematico.razonamiento-deductivo · idea parentesco · predice

- **Ubicación:** [L1859](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/razonamiento-deductivo.js#L1859).
- **Lo que dice el texto:** «Dos padres y dos hijos fueron a pescar a la laguna. ¿Cuántas personas son, como mínimo?»; clave «Tres».
- **Veredicto:** **CORREGIR (media)**. Tres es el mínimo del acertijo cuando cada papel corresponde a un vínculo entre integrantes del grupo. Esa condición está escrita en otros ejercicios de la unidad, pero falta aquí. Ser padre e hijo en términos absolutos no exige que estén presentes los familiares correspondientes.
- **Lo correcto:** añadir: «Cada padre tiene a uno de sus hijos en el grupo y cada hijo tiene a su padre en el grupo». Con esa lectura, una cadena de abuelo, padre y nieto satisface los dos papeles de cada tipo.
- **Fuente:** demostración propia de mínimo, a partir de relaciones dirigidas padre–hijo sin ciclos. El criterio de explicitar convenciones forma parte de [encargo-chatgpt-4.md, §3, razonamiento matemático](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/docs/etapa9/encargo-chatgpt-4.md).
- **Contraejemplo propio:** dos hermanos adultos, cada uno con un hijo que quedó en casa, son ambos padres y ambos hijos. Si solo esos dos van a la laguna, hay dos padres y dos hijos en el sentido absoluto.
- **Comprobación del mínimo corregido:** con dos personas no pueden ser ambas padres de un integrante y a la vez hijos de otro integrante sin un ciclo imposible. Con tres en línea hay dos padres y dos hijos. Por tanto, el mínimo corregido es 3.
- **Conservar:** T2 y E13 ya definen los papeles por familiares presentes en el almuerzo. Reutilizar esa precisión en la predicción.

### A-RM-006 · razonamiento-matematico.razonamiento-deductivo · idea parentesco · E14, datos

- **Ubicación:** [L2567](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/razonamiento-deductivo.js#L2567).
- **Lo que dice el texto:** «Hermanos: hijos del mismo padre y de la misma madre».
- **Veredicto:** **CORREGIR (leve)**. Como restricción local del acertijo es admisible y no cambia la respuesta 4. Escrita como definición general, excluye a quienes comparten solo uno de sus progenitores.
- **Lo correcto:** «En esta familia, todos los hermanos comparten padre y madre». Si se ofrece una definición, «hermanos» incluye a quienes comparten ambos progenitores o solo uno; «hermanos carnales» precisa que comparten ambos.
- **Fuente:** RAE y ASALE, *Diccionario de la lengua española*, edición en línea consultada el 1-12-2026, [“hermano”, acepción de parentesco y “hermano carnal”](https://dle.rae.es/hermano).
- **Contraejemplo propio:** Elena y Sara tienen la misma madre y distintos padres. Son hermanas de madre; la frase general las dejaría fuera.
- **Conservar:** la condición siguiente de E14 y su cuenta de tres varones y una hermana. En E6, los datos del árbol identifican a Pedro como padre de Luis y Rosa; por ello su abuelo paterno común sí está justificado. No se marcó ese ejemplo como ambiguo.

## Comprobaciones que conviene conservar

| Idea | Ejemplos fijos revisados | Generados revisados | Resultado y evidencia |
|---|---:|---:|---|
| doble-entrada | E1–E15 | R0–R2, T0–T2 | Repartos y claves consistentes. Sin pistas hay 6 permutaciones de tres objetos; prohibir un emparejamiento deja 4. Una asignación segura tacha otras 4 casillas del cuadro 3×3 |
| dos-atributos | E1–E15 | R0–R2, T0–T2 | 6×6=36 repartos sin pistas. E13 deja 3 repartos y en los tres Vilma usa azul. T2 deja un reparto: Fito ajedrez/7, Beto básquet/5, Eva fútbol/10, Dina vóley/9 |
| conclusion-necesaria | E1–E15 | R0–R2, T0–T2 | Claves defendibles. E12 y E14 declaran que cada grupo tiene integrantes; esa condición permite las conclusiones existenciales y debe conservarse |
| si-entonces | E1–E15 | R0–R2, T0–T2 | Las inferencias de proposiciones fijas son correctas. E14 deja cuatro combinaciones para p,q,r: VVV, FVV, FFV y FFF; la recíproca r→p no se sigue. Aplican las precisiones A-RM-001 y 002 |
| parentesco | E1–E15 | R0–R2, T0–T2 | Claves consistentes con árboles y condiciones. E11 da la misma persona; E13 da 3; E14 da 4; E15 da tío. T2 exige 4 padres, 4 hijos, 3 abuelos y 3 nietos presentes: una cadena de 5 cumple y menos de 5 no alcanza |

Unidad `razonamiento-matematico.razonamiento-deductivo`: idea 1 sin observaciones; ideas 2–5 con las precisiones anteriores, sin otros hallazgos en el alcance revisado.

No se cuestiona «algunos» como al menos uno, posiblemente todos: está correctamente declarado. Tampoco se exige que una premisa «todos» implique existencia por sí sola. La existencia añadida en ejercicios concretos está expresamente indicada y se utilizó al resolverlos.

## Observación editorial fuera del conteo conceptual

**E-RM-01 · E13 de conclusion-necesaria:** el ejemplo de [L2253](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/razonamiento-matematico/razonamiento-deductivo.js#L2253) usa la categoría «fumador». Para cumplir el criterio del proyecto de evitar drogas como contexto, sustituirla por una actividad escolar neutral, por ejemplo «integrante del coro», en premisas, opciones, figuras y solución. La forma lógica es válida; no se cuenta como error matemático. La instrucción de referencia es [encargo 4, §1, regla 4](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/docs/etapa9/encargo-chatgpt-4.md).

## Dudas y límites pendientes

- Se comprobaron las semillas mínimas 0, 1 y 2, no todo el espacio de semillas.
- Las palabras «15 o 17», «médico o profesor» y otras opciones de respuesta parcial en preguntas que piden un valor exacto no se contaron automáticamente como segunda clave: no dan el valor determinado. Conviene conservar claramente la diferencia entre pedir un valor exacto y preguntar qué proposición es verdadera.
- No se infiere respaldo empírico de los distractores por el hecho de que sus explicaciones sean lógicamente compatibles. Su respaldo documental corresponde al bloque C.
