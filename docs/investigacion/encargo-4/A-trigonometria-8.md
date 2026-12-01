# Encargo 4 · Bloque A · Trigonometría, parte 8: ecuaciones y triángulos oblicuángulos

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-trigonometria-8.md`.
- **Cobertura:** 2 unidades, 10 ideas y **45 instancias generadas**, semillas 0, 1 y 2 de cada generador existente. No hay listas `ejemplos` fijas. Ecuaciones tiene `resuelve` y `ahoraTu`; triángulos oblicuángulos tiene `ahoraTu`, sin `resuelve` propio.
- **Resultado:** **5 fichas CORREGIR: 1 grave y 4 medias**. Las claves de ecuaciones son correctas; el hallazgo grave está en una explicación de distractor. Dos ejercicios de proyecciones necesitan declarar que un dato es aproximado.
- **Acumulado de trigonometría, partes 1–8:** 16 de 19 unidades, 77 ideas, 450 ejemplos fijos y 418 instancias generadas; **50 hallazgos: 7 graves, 33 medios y 10 leves**, más E-TRI-01.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-TRI-046 | grave | ecuaciones-trigonometricas · cortes-recta | Más vueltas no crean soluciones si el valor pedido queda fuera de [−1,1] |
| A-TRI-047 | media | ecuaciones-trigonometricas · solucion-general | Definir el valor principal correspondiente a cada función y separar sus restricciones |
| A-TRI-048 | media | triangulos-oblicuangulos · proyecciones-tangentes | La proyección negativa que completa AB va de H a B |
| A-TRI-049 | media | triangulos-oblicuangulos · proyecciones-tangentes | No presentar cuatro datos incompatibles como exactos |
| A-TRI-050 | media | triangulos-oblicuangulos · ley-de-senos | Precisar qué cambia y qué permanece fijo al comparar un lado y su ángulo |

## Método y alcance

Se revisaron los textos de `lee` donde existen, predicciones, demostraciones, reglas, ejercicios y devoluciones. Se recalcularon las instancias indicadas abajo, con lectura de las expresiones originales para conservar valores absolutos y fracciones. No se revisaron `mundo` ni glosarios en este bloque, ni se comprobó la apariencia en pantalla. No se modificó la app.

Archivos: [ecuaciones-trigonometricas.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/ecuaciones-trigonometricas.js) y [triangulos-oblicuangulos.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/triangulos-oblicuangulos.js). Los cálculos y contraejemplos de este informe son propios; las fuentes respaldan las reglas generales.

## Fichas

### A-TRI-046 · trigonometria.ecuaciones-trigonometricas · idea cortes-recta · ahoraTu / siFuera

- **Ubicación:** [L218](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/ecuaciones-trigonometricas.js#L218), semillas 0 y 2.
- **Lo que dice el texto:** «Infinitas serían con todas las vueltas.»
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** «Dar más vueltas repite las soluciones que ya existen. Aquí no existe ninguna: el seno está entre −1 y 1 y el valor pedido queda fuera de ese intervalo.» Reservar la explicación de infinitas soluciones para los casos con |k|≤1.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, [§9.5, “Solving Linear Trigonometric Equations in Sine and Cosine”](https://openstax.org/books/algebra-and-trigonometry-2e/pages/9-5-solving-trigonometric-equations), sobre existencia de soluciones y repetición por periodos; [§7.3, dominio y rango del seno y coseno](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-3-unit-circle).
- **Nota:** T0 pide senθ=1,2 y T2 pide senθ=−2. Ninguna tiene soluciones reales, incluso con θ sin límite. La clave «ninguna» es correcta; la devolución del distractor contradice esa clave. En L227, completar además «el valor pasa de 1» con «en valor absoluto»: −2 no es mayor que 1. La explicación de `predice`, donde sí se pide senθ=1, puede conservar su referencia a infinitas vueltas.

### A-TRI-047 · trigonometria.ecuaciones-trigonometricas · idea solucion-general · regla

- **Ubicación:** [L314–317](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/ecuaciones-trigonometricas.js#L314).
- **Lo que dice el texto:** «α = arcsen k»; después: «Coseno: θ = ±α + 360°n. Tangente: θ = α + 180°n.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** Distinguir tres casos: para senθ=k, usar α=arcsen k y θ=α+360°n o θ=180°−α+360°n; para cosθ=k, usar β=arccos k y θ=±β+360°n; para tanθ=k, usar γ=arctan k y θ=γ+180°n. En todos, n es entero. Seno y coseno requieren |k|≤1; tangente admite cualquier k real. Las dos familias del seno coinciden cuando k=±1.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§9.5, ecuaciones de seno, coseno y tangente](https://openstax.org/books/algebra-and-trigonometry-2e/pages/9-5-solving-trigonometric-equations), y [§8.3, ramas de las inversas](https://openstax.org/books/algebra-and-trigonometry-2e/pages/8-3-inverse-trigonometric-functions).
- **Nota:** Si se conserva literalmente α=arcsen(1/2)=30° para resolver cosθ=1/2, se obtienen ángulos incorrectos. Aquí β=60°. Otro ejemplo propio: tanθ=2 tiene soluciones aunque |2|>1. Los ejercicios generados sí nombran la inversa adecuada; el problema está en la condición abreviada de la regla, no en sus claves.

### A-TRI-048 · trigonometria.triangulos-oblicuangulos · idea proyecciones-tangentes · mira

- **Ubicación:** [L532](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/triangulos-oblicuangulos.js#L532).
- **Lo que dice el texto:** «La sombra de a va de B a H, hacia atrás.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Tomando de A hacia B como sentido positivo, la proyección que falta va de H a B, hacia la izquierda. Por eso a cos B es negativa.»
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§10.2, deducción por coordenadas y proyección horizontal](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-2-non-right-triangles-law-of-cosines). El sentido concreto H→B se deduce de las coordenadas de la propia figura.
- **Nota:** Con A=35°, B=110° y c=6, se obtiene A=(0,0), B=(6,0), H≈(8,0521;0). B→H avanza a la derecha; H→B vale aproximadamente −2,0521. Así, 8,0521+(−2,0521)=6. Los datos de la cota en L484 ya van de H a B: se corrige la oración, no la fórmula c=b cos A+a cos B.

### A-TRI-049 · trigonometria.triangulos-oblicuangulos · idea proyecciones-tangentes · ahoraTu

- **Ubicación:** [L565–573](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/triangulos-oblicuangulos.js#L565), semillas 0 y 2.
- **Lo que dice el texto:** T0: «a = 9,8, b = 8, A = 60° y B = 45°»; T2 presenta a=6,93, b=4, A=60° y B=30°.
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** Conservar tres datos exactos y presentar el cuarto como aproximación derivada. Por ejemplo: «A=60°, B=45° y b=8; de estos datos se obtiene a=4√6≈9,80. Calcula c mediante las proyecciones». Llevar el valor sin redondear hasta el resultado final.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§10.1, ley de senos y precisión de los cálculos](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-1-non-right-triangles-law-of-sines).
- **Nota:** En T0 la ley de senos exige a=8 sen60°/sen45°=4√6≈9,79795897, no exactamente 9,8. En T2 exige a=4√3≈6,92820323, no exactamente 6,93. El generador redondea a antes de calcular c; por eso obtiene internamente 10,92964646 y 8,00155605. Con los triángulos exactos se obtienen c=4+4√3≈10,92820323 y c=8. Las claves visibles 10,93 y 8 coinciden a su precisión, pero los cuatro datos, tomados todos como exactos, no describen un mismo triángulo.

### A-TRI-050 · trigonometria.triangulos-oblicuangulos · idea ley-de-senos · ahoraTu / siFuera

- **Ubicación:** [L200](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/triangulos-oblicuangulos.js#L200).
- **Lo que dice el texto:** «Bien que b crece con B. Pero crece con el seno de B, no con B.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «En un mismo triángulo, al ángulo mayor se opone el lado mayor. Para calcular b no usamos b/a=B/A, sino b/a=sen B/sen A.» Si se quiere describir una variación entre triángulos: «Con a y A fijos, b es proporcional a sen B; solo crece con B mientras B es agudo».
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§10.1, ley de senos](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-1-non-right-triangles-law-of-sines), y [§7.3, seno en la circunferencia unitaria](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-3-unit-circle). La distinción entre comparar lados de un triángulo y variar B con a,A fijos es deducción propia.
- **Nota:** Contraejemplo propio: con a=10 y A=60°, B puede pasar de 90° a 100° manteniendo C positivo. Sin embargo b baja de 20/√3≈11,5470 a 10 sen100°/sen60°≈11,3716. La frase sin condición no distingue estas dos situaciones. No se cambia la fórmula ni la clave de los ejercicios revisados.

## Ampliación sin nuevo conteo

**A-TRI-031, redondeo y signos de aproximación:** en `caso-ambiguo`, T0, [L344](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/triangulos-oblicuangulos.js#L344), se escribe sen B=0,875 y luego B≈61,1° o 118,9°. El valor sin redondear es 8 sen50°/7≈0,87547936 y sí produce esos ángulos. Si el alumno introduce literalmente 0,875, obtiene 61,04498°, que a una decimal es 61,0°. Mostrar la expresión exacta, usar ≈ y avisar que se conserva precisión interna. La misma precaución corresponde a las igualdades decimales de `ley-de-senos`, L193 y L204, y a (a−b)/(a+b)≈0,286 en `proyecciones-tangentes`, T1, L559. Respaldo: Abramson, §10.1, recomendación de conservar precisión hasta el resultado final. No se añade otra ficha por el mismo defecto de notación ya registrado.

## Registro de recálculo

R y T significan `resuelve` y `ahoraTu`; los resultados se presentan en orden de semillas 0, 1 y 2. Los ángulos de las tablas están en grados.

### Ecuaciones trigonométricas: 30 instancias

| Idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| cortes-recta | senθ=1: {90}; cosθ=1,5: ∅; senθ=−2: ∅ | senθ=1,2: ∅; cosθ=1: {0}; senθ=−2: ∅ |
| solucion-general | senθ=√2/2: {45,135}; cosθ=√3/2: {30,330}; tanθ=−√3/3: {150,330} | senθ=−√3/2: {240,300}; cosθ=√2/2: {45,315}; tanθ=−√3/3: {150,330} |
| extremos | senθ=−1 en [0,540): {270}; cosθ=1/2 en [0,180): {60}; senθ=−1/2 en [0,180]: ∅ | senθ=−1/2 en [0,360): {210,330}; cosθ=−1 en [0,540]: {180,540}; senθ=−1/2 en [0,180): ∅ |
| factorizar | 2senθcosθ=√2senθ: {0,45,180,315}; 2cos²θ=cosθ: {60,90,270,300}; 2cosθsenθ=cosθ: {30,90,150,270} | 2cosθsenθ=−cosθ: {90,210,270,330}; 2sen²θ=√2senθ: {0,45,135,180}; 2cosθsenθ=cosθ: {30,90,150,270} |
| sistemas | senθ=√2/2 y cosθ=−√2/2: {135}; senθ=−√3/2 y tanθ=−√3/3: ∅; cosθ=√2/2 y tanθ=−√3: ∅ | senθ=−1/2 y cosθ=√3/2: {330}; senθ=1/2 y tanθ=−√3/3: {150}; cosθ=√2/2 y tanθ=√3/3: ∅ |

Salvo los intervalos expresamente escritos, se trabaja en [0°,360°). Las soluciones se obtuvieron factorizando, usando las familias correspondientes e intersectando conjuntos; no se tomó como comprobación independiente la enumeración de grados enteros que emplea el generador.

Los `predice` dan, respectivamente: {90}; {210,330}; {0,180}; {0,60,180,300}; y {120}. Se verificaron también las demostraciones: el extremo 360° no pertenece a [0°,360°), el factor que podría ser cero no se cancela y un sistema exige ambas ecuaciones a la vez. Los valores absolutos de `cortes-recta`, `resuelve`, están presentes en la expresión estructurada original y son correctos.

### Triángulos oblicuángulos: 15 instancias

| Idea | T0 | T1 | T2 |
|---|---|---|---|
| ley-de-senos | a=10, A=60°, B=80°: b≈11,37 cm | a=8, A=45°, B=40°: b≈7,27 cm | a=4, A=100°: R≈2,03 cm |
| caso-ambiguo | A=50°, a=7, b=8: dos, B≈61,1° o 118,9° | A=40°, a=12, b=9: uno, B≈28,8° | A=50°, a=4, b=6: ninguno |
| ley-de-cosenos | b=9, c=5, A=60°: a=√61≈7,81 | a=7, b=5, c=8: cos A=1/2, A=60° | b=9, c=3, A=60°: a=√63≈7,94 |
| proyecciones-tangentes | c≈10,93, con la salvedad A-TRI-049 | a=9, b=5, C=80°: tan((A−B)/2)=(2/7)tan50°≈0,341 | c≈8, con la salvedad A-TRI-049 |
| rumbos | 6 km N60°E y 8 km S30°E: ángulo interior 90°, distancia 10 km | N40°E y luego N50°O: ángulo interior 90° | 3 km N60°E y luego 3 km S80°O: ángulo interior 20°, distancia 6sen10°≈1,04 km |

En el caso ambiguo se comparó a con h=b sen A y se rechazó todo candidato con A+B≥180°. En T1, el suplemento de B es aproximadamente 151,2° y no cabe junto con A=40°. En T2, h≈4,5963>a=4. No se trató el arco seno principal como único candidato por defecto.

En `predice`/`mira`: la razón lado/seno del triángulo inscrito con R=2 vale 4; A=30°, a=5 y b=8 admite B≈53,1301° y 126,8699°; b=5, c=8 y A=120° da a=√129; la suma de proyecciones del ejemplo obtuso sigue dando 6; los rumbos N40°E y luego S70°E forman un ángulo interior de 110°, no 70°. Para tramos 5 y 4, la distancia cumple c²=41−40cos110°. La ley de tangentes se comprobó mediante suma a producto y A+B=180°−C.

## Ideas sin observaciones y límites

- **Unidad ecuaciones-trigonometricas:** ideas 3 (`extremos`), 4 (`factorizar`) y 5 (`sistemas`) sin observaciones nuevas.
- **Unidad triangulos-oblicuangulos:** ideas 3 (`ley-de-cosenos`) y 5 (`rumbos`) sin observaciones de cálculo o claves; idea 2 (`caso-ambiguo`), sin observaciones nuevas salvo la ampliación de redondeo indicada.

En rumbos, la regla admite explícitamente θ de 0° a 90°; se entiende que incluye las direcciones cardinales como extremos. No se propone cambiar las respuestas por el uso abreviado de «agudo». No se agotaron todas las semillas. Quedan tres unidades: áreas y líneas notables, cónicas, y coordenadas polares y complejos.
