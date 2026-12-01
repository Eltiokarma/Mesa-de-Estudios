# Encargo 4 · Bloque A · Aritmética, parte 5: razonamiento numérico y razones y proporciones

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [`3745e17a047d6e9ede6afee4024f2eddd58abc36`](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-aritmetica-5.md`.
- **Cobertura:** 2 unidades, 10 ideas, 60 instancias generadas de `resuelve` y `ahoraTu`, semillas 0, 1 y 2, más una comprobación dirigida de `suficiencia.ahoraTu`, semilla 23. Estas unidades no traen bancos adicionales de ejemplos fijos.
- **Resultado:** 9 fichas CORREGIR: **2 graves, 5 medias y 2 leves**. Las claves numéricas de la muestra mínima son correctas bajo las condiciones previstas; los hallazgos afectan la procedencia de un ejercicio, explicaciones y condiciones.
- **Acumulado de las partes 1–5:** 10 de 19 unidades, 57 ideas, 630 ejemplos fijos y 342 instancias de la muestra mínima, además de la semilla 23 dirigida. Faltan 9 unidades de aritmética.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Qué corregir |
|---|---|---|---|
| A-ARI-024 | **grave** | `razones-y-proporciones` · `restar-dividir` | Reemplazar el problema reconocible del Sr. Bajo y Sr. Alto por contenido propio |
| A-ARI-025 | **grave** | `razonamiento-numerico` · `suficiencia` | En la semilla 23 se presenta un par que no satisface el dato |
| A-ARI-026 | **media** | `razonamiento-numerico` · `suficiencia` | El feedback de la semilla 2 dice que se pide la suma cuando se pide x |
| A-ARI-027 | **media** | `razones-y-proporciones` · `proporcion` y `restar-dividir` | Explicitar positividad y orden de la diferencia donde determinan la respuesta |
| A-ARI-028 | **media** | `razones-y-proporciones` · `restar-dividir` | Para conservar un cociente, multiplicar ambos términos por el mismo factor no nulo |
| A-ARI-029 | **media** | `razones-y-proporciones` · `restar-dividir` | k representa dos números distintos en la misma regla |
| A-ARI-030 | **media** | `razonamiento-numerico` · `edades` | La razón de edades iguales permanece en 1; el cociente requiere denominador positivo |
| A-ARI-031 | **leve** | `razonamiento-numerico` · `falsa-suposicion` | El contexto genera monedas de S/ 4 |
| A-ARI-032 | **leve** | `razonamiento-numerico` · `suficiencia` | «Puede tomar dos valores» debe decir «al menos dos valores» |

## Alcance y método

Se leyeron `lee`, `predice`, `mira`, `regla` y todas las instancias de las semillas 0, 1 y 2, incluidos pasos y explicaciones de alternativas. Se recalcularon canjes, operaciones inversas, edades, encuentros y alcances, valores posicionales, razones, medias y sumas de razones.

Para el triángulo de suficiencia se enumeraron, fuera de la app, las 720 permutaciones de los números del 1 al 6 en sus seis posiciones. Se verificó que las sumas posibles son exactamente 9, 10, 11 y 12. La lectura del generador señaló un caso especial que podía producir un contraejemplo inválido; una búsqueda dirigida encontró y materializó la semilla 23. Ese diagnóstico adicional no equivale a una auditoría completa de las demás semillas.

No se revisaron `mundo`, glosario como bloque independiente ni funcionamiento visual de `juega`. No se modificó la app.

## Fichas

### A-ARI-024 · aritmetica.razones-y-proporciones · idea restar-dividir · predice y mira

- **Ubicación:** [razones-y-proporciones.js, L98](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/razones-y-proporciones.js#L98); el mismo problema sostiene los pasos de `mira`, L114–117, y los datos de sus representaciones.
- **Lo que dice el texto:** «El Sr. Bajo mide 4 botones o 6 clips. El Sr. Alto mide 6 botones. ¿Cuántos clips mide el Sr. Alto?»
- **Veredicto:** **CORREGIR (grave, regla de contenido propio del proyecto)**.
- **Lo correcto:** Sustituir personajes, situación, datos y desarrollo por un problema redactado desde cero que permita distinguir una relación multiplicativa de una aditiva. Propuesta propia: «Una máquina teje 18 cm de cinta en 12 segundos y mantiene el mismo ritmo. ¿Cuántos centímetros teje en 20 segundos?» Clave: 30 cm. El distractor 26 cm puede representar sumar los 8 segundos adicionales a los 18 centímetros.
- **Fuente:** Francis P. Collea, Robert Fuller, Robert Karplus, Lester G. Paldy y John W. Renner, *Workshop on Physics Teaching and the Development of Reasoning*, 1975, módulo 1, «The Ratio Puzzle», desde p. 1-6 y respuestas de estudiantes siguientes. [Ficha institucional de la University of Nebraska–Lincoln](https://digitalcommons.unl.edu/karplusworkshop/2/); [reproducción del documento cuyo texto se pudo leer](https://www.academia.edu/77211557/Module_1_How_Students_Think). Criterio de entrega: [encargo 4, §1, regla 2](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/docs/etapa9/encargo-chatgpt-4.md).
- **Nota:** La coincidencia va más allá de usar una proporción: conserva los dos personajes, su medición con botones y clips, las alturas de cuatro y seis botones y la pregunta por la altura del personaje mayor. La fuente también contiene respuestas basadas en seis clips para el menor y en añadir dos unidades. La inferencia es que la app adapta ese problema reconocible; no se afirma conocer el archivo exacto del que se tomó ni se emite una conclusión jurídica. La clave matemática 9 es correcta, pero citar el estudio no convierte el enunciado en contenido propio según la regla del proyecto. Se puede conservar la referencia como respaldo del error aditivo y redactar otro ejercicio. El PDF institucional devolvió 403; el texto del mismo módulo se leyó en la reproducción enlazada.

### A-ARI-025 · aritmetica.razonamiento-numerico · idea suficiencia · ahoraTu, semilla 23

- **Ubicación:** [razonamiento-numerico.js, L763](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/razonamiento-numerico.js#L763), caso especial que alimenta el feedback de L767.
- **Lo que dice el texto:** Para «x + y = 12, con x e y enteros positivos», la alternativa incorrecta recibe: «Un caso no prueba nada: x = 6, y = 6 o x = 36, y = 1.»
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** «Encontrar un par sirve para comprobar que hay una solución, pero no demuestra que sea única. Aquí (6, 6) y (5, 7) cumplen x + y = 12 y dan valores distintos de x; por eso el dato no basta.»
- **Fuente:** Lynn Marecek, MaryAnne Anthony-Smith y Andrea Honeycutt Mathis, *Elementary Algebra 2e*, OpenStax, 2020, §5.1, «Solutions of a System of Equations» y comprobación por sustitución: [texto](https://openstax.org/books/elementary-algebra-2e/pages/5-1-solve-systems-of-equations-by-graphing). La comprobación y los pares propuestos son propios.
- **Nota:** 36 + 1 = 37, no 12. Ese segundo par serviría para conservar el producto 36, pero no la suma 12. El caso especial para dos factores iguales se está usando también en el problema de suma. La clave «No basta» sigue siendo correcta: hay once valores posibles de x, del 1 al 11. La corrección debe mantener dos casos que satisfagan **el dato de esa pregunta**, no solo producir dos pares diferentes.

### A-ARI-026 · aritmetica.razonamiento-numerico · idea suficiencia · ahoraTu, semilla 2

- **Ubicación:** [razonamiento-numerico.js, L767](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/razonamiento-numerico.js#L767).
- **Lo que dice el texto:** «No hace falta saber x e y por separado; se pide solo la suma.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** Para esta pregunta: «Se pide x. Al sumar x + y = 11 y x − y = 7, obtienes 2x = 18; por eso x = 9 y los datos sí bastan.» Reservar la explicación sobre «solo la suma» para los ejercicios que realmente preguntan por x + y.
- **Fuente:** Marecek, Anthony-Smith y Honeycutt Mathis, *Elementary Algebra 2e*, OpenStax, 2020, §5.3, resolución de sistemas por eliminación: [texto](https://openstax.org/books/elementary-algebra-2e/pages/5-3-solve-systems-of-equations-by-elimination). Aplicación directa al sistema de la app.
- **Nota:** La solución escrita y la clave «Sí, basta» son correctas. El problema es que el feedback cambia la incógnita pedida y puede hacer creer que los datos solo determinan x + y. En esta instancia se determinan x = 9 e y = 2.

### A-ARI-027 · aritmetica.razones-y-proporciones · ideas proporcion y restar-dividir · predice y ejercicios

- **Ubicación:** [razones-y-proporciones.js, L215](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/razones-y-proporciones.js#L215), `predice` de `proporcion`; `regla.condicion`, L238. Revisar también los enunciados de `restar-dividir` con «su diferencia».
- **Lo que dice el texto:** «En la proporción continua 4/x = x/9, ¿cuánto vale x?» En `restar-dividir.resuelve`, semilla 1: «Dos números a y b están en razón 4 a 5, y su diferencia es 5. ¿Cuánto vale b?»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** En el primer enunciado, decir «con x positivo». Presentar la media proporcional entre dos positivos como la raíz positiva de su producto. En los problemas con diferencia, escribir «dos números positivos a y b» y «b − a = 5» o «el mayor supera al menor en 5».
- **Fuente:** Marecek, Anthony-Smith y Honeycutt Mathis, *Elementary Algebra 2e*, OpenStax, 2020, §10.1, «Square Root Property»: [texto](https://openstax.org/books/elementary-algebra-2e/pages/10-1-solve-quadratic-equations-using-the-square-root-property). Las alternativas de signo del caso con diferencia se comprobaron algebraicamente.
- **Nota:** Sin x > 0, tanto 6 como −6 satisfacen 4/x = x/9. No hay dos opciones correctas entre las mostradas, pero falta la condición que permite descartar la solución negativa. En la razón 4:5, si «diferencia» se entiende como distancia entre los números, tanto (20, 25) como (−20, −25) tienen esa razón y diferencia absoluta 5. Con números positivos, la clave b = 25 es inequívoca. Para `ahoraTu.proporcion`, semilla 1, la media positiva de 12 y 75 es 30; no se propone cambiar esa convención, sino declararla antes de usarla.

### A-ARI-028 · aritmetica.razones-y-proporciones · idea restar-dividir · regla.texto

- **Ubicación:** [razones-y-proporciones.js, L121](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/razones-y-proporciones.js#L121).
- **Lo que dice el texto:** «Multiplicar las dos cantidades conserva la geométrica».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Multiplicar ambas cantidades por **el mismo número distinto de cero** conserva su razón geométrica.» Mantener además que el consecuente no sea cero.
- **Fuente:** Marecek, Anthony-Smith y Honeycutt Mathis, *Prealgebra 2e*, OpenStax, 2020, §4.1, «Equivalent Fractions Property»: [texto](https://openstax.org/books/prealgebra-2e/pages/4-1-visualize-fractions).
- **Nota:** Multiplicar 3 y 5 por 2 conserva 3/5. Multiplicarlos por factores distintos no lo garantiza; multiplicar ambos por cero produce 0/0, que no está definido. La condición «b no es cero» de la app solo cubre el denominador inicial: hay que preservar esa condición tras el cambio.

### A-ARI-029 · aritmetica.razones-y-proporciones · idea restar-dividir · regla.ecuacion y condicion

- **Ubicación:** [razones-y-proporciones.js, L122](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/razones-y-proporciones.js#L122), seguida de L123.
- **Lo que dice el texto:** La ecuación escribe «a/b = k»; la condición dice: «“a y b están en razón 3 a 5” quiere decir a = 3k y b = 5k.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** Usar letras distintas para la razón y para el tamaño de cada parte: «a/b = r. Si a:b = 3:5, entonces a = 3t y b = 5t, con t distinto de cero; por tanto r = 3/5.» Para cantidades positivas, t > 0.
- **Fuente:** Marecek, Anthony-Smith y Honeycutt Mathis, *Prealgebra 2e*, OpenStax, 2020, §4.1, propiedad de fracciones equivalentes: [texto](https://openstax.org/books/prealgebra-2e/pages/4-1-visualize-fractions). La distinción entre los dos parámetros se obtiene sustituyendo en las expresiones de la app.
- **Nota:** Con a = 6 y b = 10, la razón es 3/5, mientras que cada parte vale 2. El mismo k no puede valer a la vez 3/5 y 2 en ese bloque. Cada uso por separado es habitual, pero reunirlos sin avisar crea una incompatibilidad. En los ejercicios de reparto, k como valor de una parte funciona correctamente.

### A-ARI-030 · aritmetica.razonamiento-numerico · idea edades · regla

- **Ubicación:** [razonamiento-numerico.js, L323](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/razonamiento-numerico.js#L323).
- **Lo que dice el texto:** «Con el tiempo, todas las edades aumentan lo mismo: la diferencia queda fija y la razón entre las edades cambia.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Al pasar el mismo tiempo para dos personas, su diferencia de edades queda fija. Si sus edades son distintas y el denominador es positivo, la razón cambia. Si tienen la misma edad, la razón se mantiene en 1.»
- **Fuente:** Marecek, Anthony-Smith y Honeycutt Mathis, *Prealgebra 2e*, OpenStax, 2020, §4.1, significado de cociente y denominador no nulo: [texto](https://openstax.org/books/prealgebra-2e/pages/4-1-visualize-fractions). La condición sobre edades iguales es una deducción propia de la fórmula de la app.
- **Nota:** Dos personas de 10 años pasan a tener 15: 10/10 = 15/15 = 1. En general, con denominadores no nulos, `(P+t)/(H+t) − P/H = t(H−P)/[H(H+t)]`. Para t distinto de cero, la razón solo se conserva cuando P = H. Los ejemplos de padres e hijos tienen edades distintas y sus claves se conservan. La condición actual de no bajar de cero tampoco basta para formar una razón si se divide entre la edad cero.

### A-ARI-031 · aritmetica.razonamiento-numerico · idea falsa-suposicion · ahoraTu, semilla 2

- **Ubicación:** [razonamiento-numerico.js, L141](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/razonamiento-numerico.js#L141), contexto de monedas combinado con cantidades generadas.
- **Lo que dice el texto:** «28 monedas, unas de 2 y otras de 4 soles, suman 62 soles. ¿Cuántas son de 4?»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** Si se quieren conservar los datos y la clave 3, cambiar «monedas» por «entradas» o «vales» de esos precios. Para monedas peruanas de uso corriente, elegir denominaciones existentes y recalcular el total. Por ejemplo, 28 monedas de S/ 2 y S/ 5 que suman S/ 65 contienen 3 monedas de S/ 5.
- **Fuente:** Banco Central de Reserva del Perú, Circular 004-2016-BCRP, 26 de febrero de 2016, artículo 1, publicada el 28 de febrero: [publicación oficial en El Peruano](https://busquedas.elperuano.pe/dispositivo/NL/1350005-1). Contraste reciente: BCRP, *Memoria 2025*, cuadro «Estructura del circulante emitido por denominación: diciembre 2025», p. 182, [PDF oficial](https://www.bcrp.gob.pe/docs/Publicaciones/Memoria/2025/memoria-bcrp-2025.pdf#page=182).
- **Nota:** La operación con valores 2 y 4 es correcta; la imprecisión está en presentarlos como denominaciones de monedas del contexto peruano. El cuadro oficial de 2025 enumera monedas de 0,10; 0,20; 0,50; 1; 2 y 5 soles, sin una de 4. Ese cuadro se recuperó en el índice del buscador; el acceso directo al PDF devolvió 403. La circular sí se leyó en su publicación oficial. No se hace aquí una afirmación sobre todas las emisiones numismáticas históricas.

### A-ARI-032 · aritmetica.razonamiento-numerico · idea suficiencia · resuelve.respuesta

- **Ubicación:** [razonamiento-numerico.js, L737](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/razonamiento-numerico.js#L737), semillas 1 y 2.
- **Lo que dice el texto:** «No basta: x puede tomar dos valores.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «No basta: x puede tomar **al menos dos valores distintos**.»
- **Fuente:** Marecek, Anthony-Smith y Honeycutt Mathis, *Elementary Algebra 2e*, OpenStax, 2020, §5.1, definición y comprobación de soluciones: [texto](https://openstax.org/books/elementary-algebra-2e/pages/5-1-solve-systems-of-equations-by-graphing). Enumeración propia para los dominios enteros de estos ejercicios.
- **Nota:** Para x + y = 10 con enteros positivos, x tiene nueve posibilidades: del 1 al 9. Para xy = 18 tiene seis: 1, 2, 3, 6, 9 y 18. Los dos ejemplos mostrados prueban insuficiencia sin agotar las posibilidades. «Al menos» evita que la conclusión parezca un conteo exacto; no cambia la clave.

## Registro de comprobación

### Razonamiento numérico

Las celdas enumeran semillas 0, 1 y 2. R = `resuelve`; T = `ahoraTu`.

| Idea | R: resultado rehecho | T: resultado rehecho |
|---|---|---|
| `falsa-suposicion` | (78 − 18×3)/4 = 6; (72 − 25×2)/2 = 11; (100 − 28×2)/2 = 22 | (195 − 30×5)/3 = 15; (112 − 20×3)/4 = 13; (62 − 28×2)/2 = 3 |
| `regresivo` | 9: (9×4−16)×2 = 40; 15: 15×2+8−4 = 34; 18: (18×2−35)×2 = 2 | 20: (20×3−32)×2 = 56; 11: 11×4+12−4 = 52; 18: (18×2+3)×3 = 117 |
| `edades` | En 20 años: 28 y 56; en 7 años: 19 y 38; madre de 52 cuando Ana tiene 34 | En 8 años: 23 y 46; madre de 55 cuando Ana tiene 28; en 5 años: 19 y 38 |
| `moviles` | 270/(60+30) = 3 h; 40/(50−40) = 4 h; 660/(60+50) = 6 h | 480/(70+50) = 4 h; 150/(60−30) = 5 h; 220/(60+50) = 2 h |
| `criptoaritmetica` | 110/11 = 10; 594/99 = 6; 99/11 = 9 | 132/11 = 12; 99/99 = 1; 99/11 = 9 |
| `suficiencia` | Vértices 4,5,6: S = 12; x+y=10 no fija x; xy=18 no fija x | Vértices 2,4,6: S = 11; 2x+2y=22 fija x+y=11; x+y=11 y x−y=7 fijan x=9 |

Comprobaciones de `predice`: 8 conejos y 12 gallinas dan 56 patas; el número pensado es 11; el doble de edad llega en 20 años; el encuentro tarda 3 h; AB+BA=154 fija A+B=14; el triángulo sin vértices fijados admite cuatro sumas.

Ejemplos válidos de las cuatro sumas del triángulo:

| S | Vértices | Tres lados |
|---|---|---|
| 9 | 1, 2, 3 | 1+5+3; 3+4+2; 2+6+1 |
| 10 | 1, 3, 5 | 1+4+5; 5+2+3; 3+6+1 |
| 11 | 2, 4, 6 | 2+3+6; 6+1+4; 4+5+2 |
| 12 | 4, 5, 6 | 4+2+6; 6+1+5; 5+3+4 |

La identidad 3S = 21 + V, junto con 6 ≤ V ≤ 15, descarta otros valores enteros de S. Los ejemplos de la tabla muestran que los cuatro valores se alcanzan.

### Razones y proporciones

| Idea | R: resultado rehecho | T: resultado rehecho |
|---|---|---|
| `restar-dividir` | Razón 3:6, suma 36: b=24; razón 4:5, diferencia positiva 5: b=25; razón 5:6, suma 88: b=48 | Razón 5:7, suma 60: b=35; razón 3:6, diferencia positiva 21: b=42; razón 5:6, suma 22: b=12 |
| `proporcion` | 5/6=15/d: d=18; 7/2=21/d: d=6; 9/2=45/d: d=10 | 9/4=27/d: d=12; media positiva de 12 y 75: 30; 8/2=16/d: d=4 |
| `medias` | A(9,16)=12,5; G(8,18)=12; H(6,24)=9,6 | A(1,9)=5; G(3,12)=6; H(6,24)=9,6 |
| `serie` | Consecuentes 4,2,5 y suma 55: a=20; 3,2,5 y suma 60: b=12; 4,2,7 y suma 78: c=42 | Consecuentes 4,3,5 y suma 72: a=24; 2,4,7 y suma 78: b=24; 4,2,3 y suma 18: c=6 |

Las medias auxiliares y sus redondeos también se comprobaron: H(9,16)=11,52; H(8,18)=144/13≈11,08; G(6,24)=12 y A(6,24)=15. En los tres casos se cumple H≤G≤A. La rapidez media de dos tramos de igual longitud, a 60 y 40 km/h, es 48 km/h: distancia total dividida entre tiempo total. Los 120 km por tramo usados para ilustrar la cuenta son un supuesto de cálculo, no una medición del trayecto Juliaca–Puno.

En `predice`: 9 clips es matemáticamente correcto, aunque se pide sustituir el ejercicio por su procedencia; la media positiva es 6; la rapidez media es 48 km/h; y b=20 en la serie de razones.

## Ideas sin observaciones adicionales

- Unidad `aritmetica.razonamiento-numerico`: ideas `regresivo`, `moviles` y `criptoaritmetica` sin observaciones; en las otras tres, solo las fichas anteriores.
- Unidad `aritmetica.razones-y-proporciones`: ideas `medias` y `serie` sin observaciones; en las otras dos, solo las fichas anteriores.

## Dudas y límites

- **Convención «proporción discreta»:** la app la distingue de la continua por no repetirse los medios. La búsqueda encontró materiales con esa convención y otros que exigen cuatro valores diferentes, pero no se obtuvo una fuente oficial peruana suficiente para imponer una de ellas. No se cuenta como CORREGIR ni se propone modificarla por intuición.
- **Lecturas externas incompletas:** el PDF institucional del módulo de Collea y colaboradores devolvió 403; se cotejó su ficha institucional y se leyó la reproducción del documento. El PDF de ERIC ED132046 no fue accesible y no sustenta ninguna ficha. Una guía antigua de NESA redirigió a otra página: tampoco se usa como prueba. Para monedas se distinguen arriba la circular oficial leída y el cuadro de 2025 recuperado por el buscador.
- Las observaciones corresponden al SHA fijado al inicio. No se afirma que versiones posteriores conserven los mismos textos.

## Continuación

La siguiente parte empieza por `magnitudes-proporcionales` y `porcentajes`. Después quedan interés y descuento; mezclas y aleaciones; lógica proposicional; conjuntos; estadística; análisis combinatorio; probabilidades.
