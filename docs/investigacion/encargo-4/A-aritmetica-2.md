# Encargo 4 · Bloque A · Aritmética, parte 2: divisibilidad, primos y divisores

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [`3745e17a047d6e9ede6afee4024f2eddd58abc36`](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-aritmetica-2.md`.
- **Cobertura de esta parte:** 2 unidades, 12 ideas, 180 ejemplos fijos y 72 instancias generadas: 36 de `resuelve` y 36 de `ahoraTu`, semillas 0, 1 y 2.
- **Resultado:** 6 propuestas CORREGIR: **1 grave, 4 medias y 1 leve**. No se encontraron claves numéricas incorrectas en los casos comprobados, bajo la lectura pretendida de los enunciados. Una ficha señala una lectura alternativa que sí cambia la respuesta.
- **Acumulado con A-aritmetica-1.md:** 4 de las 19 unidades, 24 ideas, 360 ejemplos fijos y 144 instancias generadas. Faltan 15 unidades del curso.

## Tabla de CORREGIR

Los IDs continúan la primera parte. Una afirmación matemática falsa se marca grave, aunque el resultado final de su ejercicio sea correcto; una condición o explicación insuficiente, media; una precisión verbal menor, leve.

| ID | Gravedad | Unidad · idea | Qué corregir |
|---|---|---|---|
| A-ARI-009 | **grave** | `numeros-primos-y-divisores` · `criba` | Invierte la relación entre el divisor pequeño y su pareja |
| A-ARI-006 | **media** | `divisibilidad` · `restos-potenciales` | El ciclo de restos puede tener una parte inicial no periódica |
| A-ARI-007 | **media** | `divisibilidad` · `restos-suman` | «Compra el triple» no precisa si se añade una compra a lo que ya tiene |
| A-ARI-008 | **media** | `numeros-primos-y-divisores` · `divisores` | Las bases primas de la fórmula deben ser distintas |
| A-ARI-010 | **media** | `numeros-primos-y-divisores` · `divisores` | El feedback trata la presencia de 7³ como una elección binaria |
| A-ARI-011 | **leve** | `numeros-primos-y-divisores` · `rectangulos` | El límite para no repetir parejas es la raíz, no la mitad |

## Alcance y método

Se revisaron los textos matemáticos y sus condiciones en `lee`, `predice`, `mira`, `regla`, `resuelve` y `ahoraTu`, incluidos enunciados, pasos, claves y explicaciones de alternativas. Las dos unidades contienen seis ideas cada una, con 15 ejemplos fijos por idea: se leyeron y recalcularon los 180.

Se materializaron las semillas 0, 1 y 2 de ambos generadores de cada idea. Se verificaron restos mediante divisiones y congruencias; pagos mediante enumeración de pares admisibles; primos mediante divisores hasta la raíz; y cantidades, sumas de divisores y φ mediante factorización y comprobaciones directas. Para las potencias grandes se hizo además una comprobación independiente con enteros exactos; para varios valores de φ y de cantidad de divisores se enumeraron los candidatos. No se usaron las claves de la app como prueba de sí mismas.

Las expresiones con un número y un circulito representan un múltiplo, según explica la propia unidad. Al extraerlas a texto plano, el circulito puede perderse: no se ha confundido esa notación con una igualdad aritmética literal como «47 = 6 + 5».

No se realizó una auditoría visual o de interacción. Quedan fuera `mundo`, glosarios y evidencia empírica sobre el alumnado. Los contraejemplos identificados como propios son elaboraciones de esta revisión. No se modificó la app.

## Fichas

### A-ARI-009 · aritmetica.numeros-primos-y-divisores · idea criba · resuelve, semillas 0, 1 y 2

- **Ubicación:** [numeros-primos-y-divisores.js, L869](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/numeros-primos-y-divisores.js#L869).
- **Lo que dice el texto:** «Basta dividir entre los primos cuyo cuadrado no pasa del número: si uno lo dividiera, su pareja sería más chica.»
- **Veredicto:** CORREGIR (**grave**).
- **Lo correcto:** «Si N fuera compuesto, tendría una pareja de factores y al menos uno no superaría la raíz cuadrada de N. Por eso basta probar los primos hasta esa raíz». Si se habla de la pareja del divisor grande: «Todo divisor mayor que la raíz tiene una pareja menor que la raíz».
- **Fuente:** Karl-Dieter Crisman, *Number Theory: In Context and Interactive*, edición 2024/6, §6.2.2, algoritmo 6.2.3 y su demostración: [texto del autor, Gordon College](https://math.gordon.edu/ntic/ntic/section-inf-primes.html).
- **Nota:** El antecedente de «uno» son los primos p con p² ≤ N. Si tal p divide N, su pareja es N/p ≥ √N ≥ p: no es más pequeña. Contraejemplo propio: 91 = 7 × 13; 7² ≤ 91, pero la pareja de 7 es 13. En un cuadrado pueden ser iguales: 49 = 7 × 7. El mismo texto aparece al generar las semillas 0, 1 y 2; las conclusiones de que 281, 397 y 457 son primos sí son correctas.

### A-ARI-006 · aritmetica.divisibilidad · idea restos-potenciales · regla y datos reutilizados

- **Ubicación:** [divisibilidad.js, L1690](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/divisibilidad.js#L1690); repetición en [L1401](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/divisibilidad.js#L1401) y [L1629](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/divisibilidad.js#L1629).
- **Lo que dice el texto:** «Los restos de las potencias de un número se repiten en ciclo. El exponente se cambia por su resto entre el largo del ciclo; si es 0, vale el último.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** «Los restos terminan entrando en un ciclo. En los ejemplos donde el ciclo empieza con la primera potencia, dividimos el exponente entre su longitud; si el resto es 0, elegimos el último elemento. Si hay restos iniciales antes del ciclo, primero se separan y luego se cuenta desde el comienzo del ciclo».
- **Fuente:** Crisman (2024/6), §4.3, proposición 4.3.2 sobre [operaciones con congruencias](https://math.gordon.edu/ntic/ntic/section-cong-props.html), y §9.2.1, teorema 9.2.5 de [Euler, con la condición MCD(a,n) = 1](https://math.gordon.edu/ntic/ntic/section-euler-phi.html). La explicación mediante repetición de estados y el contraejemplo siguientes son propios.
- **Nota:** Para potencias de 2 entre 8, desde exponente 1, los restos son 2, 4, 0, 0, 0… El bloque periódico es solo 0; 2 y 4 están antes. Tomar 2,4,0 como ciclo haría predecir resto 2 para 2⁴, pero 16 deja 0. Una misma entrada vuelve a producir la misma siguiente entrada, así que una repetición asegura periodicidad desde ese punto, no necesariamente desde el primer término. La coprimalidad es una condición suficiente para empezar cíclicamente, pero no necesaria desde exponente 1: 2ⁿ módulo 10 da 2,4,8,6 y se repite. Conservar ese ejercicio válido.
- **Propagación:** El mismo dato general aparece en [numeros-primos-y-divisores.js, L2145](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/numeros-primos-y-divisores.js#L2145). Los ciclos concretos y resultados revisados en ambas unidades son correctos.

### A-ARI-007 · aritmetica.divisibilidad · idea restos-suman · ejemplo fijo 13

- **Ubicación:** [divisibilidad.js, L787](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/divisibilidad.js#L787).
- **Lo que dice el texto:** «Doña Juana empaca sus caramelos de 8 en 8 y le falta 1 para llenar la última bolsita. Si compra el triple, ¿cuántos sueltos le quedan al empacar de 8 en 8?»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** «Si ahora tiene, en total, el triple de la cantidad inicial, ¿cuántos sueltos le quedan al empacar de 8 en 8?». Esa versión conserva la respuesta 5.
- **Fuente:** Crisman (2024/6), §4.3, proposición 4.3.2: [sumas y productos de congruencias](https://math.gordon.edu/ntic/ntic/section-cong-props.html).
- **Nota:** Si N deja resto 7 entre 8, triplicar el total da 3N, con resto 21 mod 8 = 5. Si «compra el triple» significa comprar 3N adicionales y conservar los N iniciales, termina con 4N, cuyo resto es 28 mod 8 = 4. Ejemplo propio: tiene 7 y compra otros 21; reúne 28 y sobran 4. No se acusa una multiplicación equivocada: falta fijar qué cantidad describe «el triple».

### A-ARI-008 · aritmetica.numeros-primos-y-divisores · idea divisores · regla.texto y condicion

- **Ubicación:** [numeros-primos-y-divisores.js, L1634](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/numeros-primos-y-divisores.js#L1634).
- **Lo que dice el texto:** «Con p y q primos, cada divisor de N = pᵅ × qᵝ elige cuántas veces entra cada uno: de 0 a su exponente.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** «Primero agrupamos todas las apariciones de cada primo. Si N = pᵅqᵝ, con p y q primos distintos y α, β enteros no negativos, cada divisor positivo se obtiene eligiendo independientemente un exponente entre 0 y α y otro entre 0 y β». Conservar CD(N) = (α + 1)(β + 1); si hay más primos distintos, agregar sus factores.
- **Fuente:** Crisman (2024/6), §6.3.1, definición 6.3.1 y teorema 6.3.2: [factorización en potencias de primos distintos y unicidad](https://math.gordon.edu/ntic/ntic/section-fta.html). La cuenta por elecciones independientes es una deducción de esa unicidad.
- **Nota:** Contraejemplo propio si solo se exige que p y q sean primos: 4 = 2¹ × 2¹ cumpliría esa redacción, pero (1+1)(1+1) = 4 cuenta dos veces el divisor 2. Sus divisores positivos son 1, 2 y 4: tres. Agrupar primero 2² corrige el conteo. La explicación de «descomposición canónica» de la idea anterior encamina bien; conviene incorporar la condición también en la ficha de la fórmula y en su dato reutilizable. Los ejemplos examinados usan primos distintos.

### A-ARI-010 · aritmetica.numeros-primos-y-divisores · idea divisores · ahoraTu, semilla 0, siFuera de olvida

- **Ubicación:** [numeros-primos-y-divisores.js, L1364](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/numeros-primos-y-divisores.js#L1364).
- **Lo que dice el texto generado:** «Lo de 3 y 5 está bien: 20. Falta el 7: cada divisor lo lleva o no.»
- **Veredicto:** CORREGIR (**media**).
- **Lo correcto:** «Lo de 3 y 5 está bien: 20. El exponente de 7 es 3: cada divisor puede llevar 7⁰, 7¹, 7² o 7³. Son cuatro opciones, así que 20 × 4 = 80».
- **Fuente:** Crisman (2024/6), §6.3.1, [unicidad de la factorización en potencias primas](https://math.gordon.edu/ntic/ntic/section-fta.html). La enumeración de las cuatro opciones es comprobación propia.
- **Nota:** El enunciado es N = 3⁴ × 5³ × 7³. «Lo lleva o no» no explica el factor cuatro y puede sugerir un factor dos, que solo bastaría si el exponente fuera 1. Generalizar el feedback al exponente generado: de 0 a γ, γ + 1 opciones. La clave 80 y la solución principal (4+1)(3+1)(3+1) ya son correctas.

### A-ARI-011 · aritmetica.numeros-primos-y-divisores · idea rectangulos · ejemplo fijo 6

- **Ubicación:** [numeros-primos-y-divisores.js, L279](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/numeros-primos-y-divisores.js#L279).
- **Lo que dice el texto:** «Con 6 filas ya me paso de la mitad.»
- **Veredicto:** CORREGIR (**leve**).
- **Lo correcto:** «Como 6 × 6 > 28, con seis filas o más habría menos caramelos por fila que filas. Las formas rectangulares que sí se pudieran completar serían las anteriores giradas». También puede decirse «ya pasé la raíz cuadrada de 28».
- **Fuente:** Crisman (2024/6), §6.2.2, algoritmo 6.2.3: [argumento de las parejas respecto de la raíz](https://math.gordon.edu/ntic/ntic/section-inf-primes.html).
- **Nota:** La mitad de 28 es 14 y 6 no la supera. El resultado del ejemplo sí es correcto: 1, 2, 4, 7, 14 y 28 son sus seis divisores. Es una precisión del referente verbal, no una clave equivocada.

## Cobertura y resultados conservables

| Unidad | Ideas | Ejemplos fijos | Resuelve, semillas 0–2 | Ahora tú, semillas 0–2 |
|---|---:|---:|---:|---:|
| `divisibilidad` | 6 | 90 | 18 | 18 |
| `numeros-primos-y-divisores` | 6 | 90 | 18 | 18 |
| **Total de esta parte** | **12** | **180** | **36** | **36** |

Cada idea incluye sus 15 ejemplos fijos y ambos generadores.

| Unidad · idea | Resultado |
|---|---|
| `divisibilidad.filas-de-m` | Correctos múltiplos, divisores, extremos y conteos inclusivos |
| `divisibilidad.restos-suman` | Operaciones de restos correctas; precisar el total en E13, A-ARI-007 |
| `divisibilidad.criterios` | Correctos criterios decimales, cifras ocultas y restos |
| `divisibilidad.restos-potenciales` | Ciclos concretos correctos; la generalización necesita A-ARI-006 |
| `divisibilidad.criterios-pesos` | Correctos pesos, signos, reducción de negativos y búsqueda de cifras |
| `divisibilidad.diofanticas` | Pares admisibles, cantidades de formas y mínimos de monedas correctos |
| `numeros-primos-y-divisores.rectangulos` | Correctos divisores y parejas, incluyendo cuadrados; precisión A-ARI-011 |
| `numeros-primos-y-divisores.criba` | Primos y conteos correctos; corregir la justificación A-ARI-009 |
| `numeros-primos-y-divisores.factorizacion` | Factorizaciones, exponentes y PESI correctos |
| `numeros-primos-y-divisores.divisores` | Cantidad, suma, producto y restricciones correctos en los casos; A-ARI-008/010 |
| `numeros-primos-y-divisores.euler` | Valores de φ, inclusión del 1 y conteos de fracciones positivas correctos |
| `numeros-primos-y-divisores.fermat-wilson` | Potencias, factoriales y condiciones de los teoremas correctos en los casos |

### Registro de semillas

Ternas en orden **0; 1; 2**. R significa `resuelve`; A significa `ahoraTu`.

| Unidad · idea | R | A |
|---|---|---|
| `divisibilidad.filas-de-m` | 7; 5; 6 premios | 80; 108; 10 premios |
| `divisibilidad.restos-suman` | Restos 7; 4; 10 | Restos 6; 11; 9 |
| `divisibilidad.criterios` | Restos 1; 2; 6 | Restos 1; 3; cifra 8 |
| `divisibilidad.restos-potenciales` | Restos 4; 6; 3 | Resto 12; última cifra 2; viernes |
| `divisibilidad.criterios-pesos` | Restos 2; 7; 6 | Restos 1; 1; cifra 2 |
| `divisibilidad.diofanticas` | 3; 2; 3 compras | 2 maneras; 12 monedas; S/ 45 imposible |
| `numeros-primos-y-divisores.rectangulos` | 3; 3; 3 formas | 89 primo; 2 ganadores; 12 divisores |
| `numeros-primos-y-divisores.criba` | 281, 397 y 457 son primos | Probar hasta 17; menor divisor primo 11; 5 primos |
| `numeros-primos-y-divisores.factorizacion` | 810 = 2×3⁴×5; 220 = 2²×5×11; 396 = 2²×3²×11 | 264 = 2³×3×11; exponente 5; 16 y 27 son PESI |
| `numeros-primos-y-divisores.divisores` | 24; 12; 12 divisores | 80 divisores; suma 248; 27 múltiplos de 6 |
| `numeros-primos-y-divisores.euler` | 36; 84; 180 | 24; 12; 24 |
| `numeros-primos-y-divisores.fermat-wilson` | Restos 6; 9; 8 | Restos 2; 0; 18 |

### Casos que no deben corregirse por exceso

- `diofanticas`, E13: S/ 30 no puede pagarse con cantidades no negativas de billetes de S/ 20 y S/ 50, aunque sea múltiplo de su MCD. El texto distingue correctamente existencia de soluciones enteras de existencia de una compra admisible. Referencia: Crisman (2024/6), [§3.1, teorema 3.1.2](https://math.gordon.edu/ntic/ntic/section-lin-dioph.html); la restricción no negativa se comprueba aparte.
- `rectangulos`: girar una bandeja no cuenta como forma nueva; sí se cuentan ambos números al listar sus divisores. En un cuadrado, el divisor central se cuenta una vez.
- `fermat-wilson`: la regla exige p primo y a no múltiplo de p para el resto 1 de Fermat. Conservar los contraejemplos con base múltiplo y módulo compuesto. La frase informal «cualquier base» de `mira` se restringe en su tercer paso; no se cuenta como otro hallazgo independiente.
- `divisores`: «propios» excluye al número mismo; «simples» agrupa el 1 y los divisores primos. Son definiciones explícitas de la unidad. Este informe no las sustituye por otra convención.

## Dudas y límites

No se ha probado todo el espacio de semillas. Se revisó el texto emitido por las semillas mínimas y las expresiones reutilizadas indicadas en las fichas.

En `restos-suman.regla` (L896), r + rₑ = d se entiende como el complemento hasta la siguiente bolsita. Al conectar ese texto con la «división por exceso» conviene conservar la distinción de la unidad anterior para r = 0; no se cuenta aquí como error matemático, porque la distancia al múltiplo estrictamente siguiente sí es d en ese caso.

La lectura de «compra el triple» se registra como ambigüedad editorial, no como evidencia de que un alumno concreto vaya a interpretarla de una manera determinada.

## Continuación pendiente

La parte siguiente comienza por `mcd-y-mcm` y `numeros-racionales`. Después quedan `potenciacion-y-radicacion`, `sucesiones-y-series`, `razonamiento-numerico` y las diez unidades restantes enumeradas en la primera parte. Este archivo entrega únicamente divisibilidad, primos y divisores.
