# Encargo 4 · Bloque A · Trigonometría, parte 9: áreas, cónicas y complejos

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-trigonometria-9.md`.
- **Cobertura:** las 3 unidades finales, 15 ideas y **45 ejercicios generados**: semillas 0, 1 y 2 de cada `ahoraTu`. Estas unidades no contienen `lee`, generadores `resuelve` ni listas fijas `ejemplos`.
- **Resultado:** **6 fichas CORREGIR: 2 graves, 2 medias y 2 leves**. Un ejercicio plantea un cuadrilátero imposible; otro hallazgo grave confunde una diagonal con su mitad. Las demás claves de la muestra son correctas.
- **Cierre de trigonometría, partes 1–9:** 19 de 19 unidades, 92 ideas, 450 ejemplos fijos y 463 instancias generadas; **56 hallazgos: 9 graves, 35 medios y 12 leves**, más E-TRI-01. La cobertura incluye los textos solicitados y las semillas declaradas; no equivale a agotar todos los ejercicios posibles.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-TRI-051 | grave | areas-y-lineas-notables · area-cuadrilatero | Los dos triángulos deben compartir una diagonal de la misma longitud |
| A-TRI-052 | grave | conicas · hiperbola | El rectángulo de lados 2a y 2b tiene diagonal 2c |
| A-TRI-053 | media | areas-y-lineas-notables · area-cuadrilatero | Cuatro lados no bastan para determinar el área de un cuadrilátero general |
| A-TRI-054 | media | coordenadas-polares-y-complejos · argumento | Separar ángulo de referencia, valor principal de arctan y argumento |
| A-TRI-055 | leve | areas-y-lineas-notables · heron-semiangulos | Poner como posible hipotenusa el lado mayor del ejercicio |
| A-TRI-056 | leve | areas-y-lineas-notables · area-dos-lados | No atribuir el mismo coseno a 60° y 120° |

## Método y alcance

Se revisaron predicciones, pasos de `mira`, reglas, claves y explicaciones de distractores. Se comprobaron las fórmulas, las condiciones geométricas de los datos y las 45 instancias detalladas abajo. Las cuentas y ejemplos de refutación son propios. Se excluyeron `mundo` y los glosarios, que corresponden a otros bloques. No se modificó la app ni se comprobó su apariencia en pantalla.

Archivos auditados:

- [areas-y-lineas-notables.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/areas-y-lineas-notables.js).
- [conicas.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/conicas.js).
- [coordenadas-polares-y-complejos.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/coordenadas-polares-y-complejos.js).

## Fichas

### A-TRI-051 · trigonometria.areas-y-lineas-notables · idea area-cuadrilatero · ahoraTu

- **Ubicación:** [L687–700](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/areas-y-lineas-notables.js#L687), semilla 1.
- **Lo que dice el texto:** «AB = 6, BC = 7 y el ángulo B mide 60°; CD = 9, DA = 4 y el ángulo D mide 60°»; clave: aproximadamente 33,77.
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** «Los dos triángulos comparten AC, de modo que ambos deben dar la misma longitud para esa diagonal. Con estos datos no existe el cuadrilátero». Para conservar una pregunta de área, partir de un cuadrilátero que sí exista y obtener sus datos de esa misma figura.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, [§10.2, ley de cosenos](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-2-non-right-triangles-law-of-cosines). La incompatibilidad se demuestra aplicándola a ambos triángulos del enunciado.
- **Nota:** En ABC, AC²=6²+7²−2·6·7cos60°=43. En ADC, AC²=9²+4²−2·9·4cos60°=61. Una sola diagonal no puede medir a la vez √43 y √61. La suma 39√3/2≈33,77499 es la suma de áreas de dos triángulos separados; no el área del cuadrilátero descrito. Ejemplo alternativo propio y coherente: ABCD convexo, AB=BC=CD=DA=6, B=D=60°. Ambos triángulos dan AC=6 y el área total es 18√3≈31,1769. Es un caso de referencia, no una propuesta de copiar distractores sin justificar sus errores.

### A-TRI-052 · trigonometria.conicas · idea hiperbola · predice / mira

- **Ubicación:** [L343–359](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/conicas.js#L343).
- **Lo que dice el texto:** «El rectángulo de lados 2a y 2b tiene diagonal c.»
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** «La mitad de la diagonal del rectángulo mide c. El triángulo desde el centro hasta un vértice del rectángulo tiene catetos a y b: c²=a²+b². La diagonal completa mide 2c.» Precisar también que las asíntotas son las rectas que prolongan esas diagonales.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§12.2, rectángulo central, focos y asíntotas de la hipérbola](https://openstax.org/books/algebra-and-trigonometry-2e/pages/12-2-the-hyperbola).
- **Nota:** En el ejemplo a=3, b=4 y c=5. El rectángulo completo tiene lados 6 y 8 y diagonal 10, no 5. Se mantiene c²=a²+b² y se corrigen la frase citada y «c=5 es la diagonal» de la devolución. Los valores de b, los focos y las pendientes de las asíntotas son correctos; no requieren cambiarse.

### A-TRI-053 · trigonometria.areas-y-lineas-notables · idea area-cuadrilatero · predice / siFuera

- **Ubicación:** [L649](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/areas-y-lineas-notables.js#L649).
- **Lo que dice el texto:** «Con los lados también se puede, partiéndolo en triángulos.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Los cuatro lados solos no fijan el área de cualquier cuadrilátero. Para dividirlo en triángulos y calcular sus áreas hace falta otro dato, como una diagonal. Aquí ya tenemos las dos diagonales y el ángulo que forman.»
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§10.1, área de un triángulo con dos lados y el ángulo comprendido](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-1-non-right-triangles-law-of-sines). El contraejemplo siguiente y la insuficiencia de los cuatro lados se deducen de esa fórmula.
- **Nota:** Un cuadrado de lado 2 tiene área 4. Un rombo de lado 2 con ángulo de 30° tiene área 2²sen30°=2. Ambos son convexos y tienen los mismos cuatro lados. Una fórmula especial para un cuadrilátero inscrito exige conocer esa condición; la propia regla de la unidad ya lo advierte correctamente. Se completa la condición de la devolución, sin cambiar la clave de `predice`.

### A-TRI-054 · trigonometria.coordenadas-polares-y-complejos · idea argumento · regla

- **Ubicación:** [L266](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/coordenadas-polares-y-complejos.js#L266).
- **Lo que dice el texto:** «arctan(b/a) solo da el ángulo de referencia».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Si a y b son distintos de cero, el ángulo de referencia es α=arctan(|b/a|). Después elige el argumento según el cuadrante. Si a=0, el punto está sobre el eje imaginario: el argumento es 90° o 270° según el signo de b.» Para puntos del eje real, usar 0° o 180°. No confundir esta α positiva con arctan(b/a), cuyo valor principal puede ser negativo.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§10.5, forma polar de complejos](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-5-polar-form-of-complex-numbers), [§8.3, rama de arctan](https://openstax.org/books/algebra-and-trigonometry-2e/pages/8-3-inverse-trigonometric-functions) y [§7.3, ángulos de referencia](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-3-unit-circle).
- **Nota:** En T1, z=2√2−2√2i: arctan(b/a)=−45°, el ángulo de referencia es 45° y el argumento pedido en [0°,360°) es 315°. Los tres números no son intercambiables. En T2, z=−3√2+3√2i, arctan(b/a) vuelve a dar −45°, pero el argumento pedido es 135°. Las claves actuales son correctas. El cociente b/a no se puede calcular para z=2i; la regla necesita incluir ese caso por separado.

### A-TRI-055 · trigonometria.areas-y-lineas-notables · idea heron-semiangulos · ahoraTu / siFuera

- **Ubicación:** [L346](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/areas-y-lineas-notables.js#L346), semilla 0.
- **Lo que dice el texto:** «Revisa si a² + b² = c².»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «Para comprobar si es rectángulo, compara el cuadrado del lado mayor con la suma de los cuadrados de los otros dos. Aquí a=13 es el mayor: 13²=169 y 9²+7²=130; no es rectángulo.»
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§7.2, teorema de Pitágoras y lados de un triángulo rectángulo](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-2-right-triangle-trigonometry).
- **Nota:** Las letras a,b,c no reservan c para la hipotenusa en esta unidad. El distractor 31,5 procede de 9·7/2, y se refuta comprobando esos dos supuestos catetos contra el lado 13. El área correcta por Herón, aproximadamente 29,95, no cambia.

### A-TRI-056 · trigonometria.areas-y-lineas-notables · idea area-dos-lados · ahoraTu / siFuera

- **Ubicación:** [L195](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/areas-y-lineas-notables.js#L195), semilla 2.
- **Lo que dice el texto:** Sobre «60° o 120°»: «Esos ángulos tienen el coseno que buscas como seno.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «El área exige sen A=1/2. Ni 60° ni 120° sirven: ambos tienen seno √3/2. Los ángulos que sí cumplen son 30° y 150°.»
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§7.3, seno y coseno por cuadrantes](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-3-unit-circle).
- **Nota:** cos60°=1/2, pero cos120°=−1/2. La devolución no puede atribuir a los dos el valor positivo buscado. Se corrige la explicación del distractor; las dos soluciones de la pregunta están bien.

## Ampliación sin nuevo conteo

**A-TRI-031:** `area-dos-lados`, T0 y T1, muestra «sen60°=0,866» y «sen135°=0,707»; corresponde ≈. `area-y-radios`, T1, escribe 1530/144=10,63: el valor exacto es 10,625, y 10,63 es su redondeo a dos decimales. En `cevianas`, T2, la cantidad mn se redondea a 35,93 antes de mostrarse: presentar t²≈132−35,93≈96,07, conservando el valor completo para calcular t≈9,80. Las claves no cambian. Es la misma cuestión de igualdad y aproximación de la parte 5, sin sumar hallazgos duplicados.

## Registro de recálculo

Cada columna T0, T1 y T2 corresponde a una semilla de `ahoraTu`. No se inventan instancias de `resuelve` donde ese generador no existe.

### Áreas y líneas notables: 15 ejercicios

| Idea | T0 | T1 | T2 |
|---|---|---|---|
| area-dos-lados | b=12, c=6, A=60°: S=18√3≈31,18 cm² | b=c=8, A=135°: S=16√2≈22,63 cm² | b=11, c=4, S=11: A=30° o 150° |
| heron-semiangulos | 13,9,7: p=14,5; S=√897,1875≈29,95 | 9,9,12: cos(A/2)=√(5/6)≈0,913 | 4,4,11: no forman triángulo |
| area-y-radios | 7,15,20: S=42, p=21, r=2 | 9,10,17: S=36, R=85/8=10,625≈10,63 | 13,20,21: S=126, p=27, rₐ=126/14=9 |
| cevianas | a=14,b=7,c=9: mediana 4 | a=9,b=9,c=11: BD=99/20=4,95 | a=12,b=11,c=12: bisectriz √(50820/529)≈9,80143 |
| area-cuadrilatero | d₁=7,d₂=9,θ=150°: S=15,75 | **Datos incompatibles: AC²=43 y AC²=61. No existe el cuadrilátero** | d₁=d₂=4,θ=150°: S=4 |

Se recalcularon con Herón las áreas proporcionadas en los tres ejercicios de radios, no solo el cociente pedido. Para la bisectriz de T2, BD=144/23, DC=132/23, mn=19008/529 y t²=132−19008/529=50820/529. La mediana del mismo triángulo mide √96,5≈9,82344: no coincide con la bisectriz a la precisión mostrada.

En las demostraciones: lados 5 y 6 con 30° o 150° dan S=7,5; 3,4,8 no cierran; 13,14,15 dan p=21, S=84, r=4 y R=65/8; 6,8,10 dan R=5. En el triángulo de cevianas a=8,b=7,c=5, la mediana tiene cuadrado 21 y la bisectriz tiene cuadrado 175/9. Las diagonales 8 y 6 con 70° dan S=24sen70°≈22,55262, independientemente del lugar interior donde se crucen.

La fórmula de Stewart se comprobó eliminando la proyección horizontal común de las dos aplicaciones de Pitágoras, con BD=m y DC=n. Para la bisectriz, m/n=c/b permite reducirla a t²=bc−mn. Las fórmulas S=pr y S=rₐ(p−a) se obtienen sumando o restando áreas con alturas r o rₐ; S=abc/(4R) se obtiene combinando S=ab sen C/2 con c=2R sen C. La fórmula de diagonales se verificó sumando los cuatro triángulos del cruce, bajo la condición declarada de convexidad.

### Cónicas: 15 ejercicios

| Idea | T0 | T1 | T2 |
|---|---|---|---|
| lugar-parabola | x²=16y: F=(0;4) | y²=2x: F=(1/2;0) | F=(0;3), directriz y=−3: x²=12y |
| elipse | x²/625+y²/49=1: focos (±24;0) | x²/25+y²/169=1: focos (0;±12) | Igual que T0: focos (±24;0) |
| hiperbola | x²/49−y²/576=1: focos (±25;0) | x²/25−y²/144=1: asíntotas y=±12x/5 | Igual que T0: focos (±25;0) |
| recta-tangente | y=−x+k y x²=2y: k=−1/2 | Elipse x²/36+y²/16=1: tangente superior y=4 | x=−4 corta x²=12y en (−4;4/3), pero no es tangente |
| rotacion-ecuacion-general | 2x²+3y²=0: solo el origen | x²+2xy+3y²=10: θ=67,5° elimina xy | x²+y²=0: solo el origen |

En las demostraciones se obtiene x²=4y desde foco (0;1) y directriz y=−1; la elipse con a=5,c=4 tiene b=3; la hipérbola con a=3,c=5 tiene b=4. Para y=x+k y x²=4y, el discriminante es 16+16k y la tangencia ocurre en k=−1, punto (2;1). Al girar 45°, 5x²−6xy+5y²=8 se convierte en 2x′²+8y′²=8. La ecuación x²+2y²+4=0 no tiene puntos reales.

Se verificó la advertencia de que el discriminante de la ecuación general no garantiza una cónica real no degenerada. También se conservó la distinción entre un único corte de una vertical con una parábola y una tangencia por raíz doble. Respaldo general: Abramson, *Algebra and Trigonometry 2e*, 2021, [§12.1](https://openstax.org/books/algebra-and-trigonometry-2e/pages/12-1-the-ellipse), [§12.2](https://openstax.org/books/algebra-and-trigonometry-2e/pages/12-2-the-hyperbola), [§12.3](https://openstax.org/books/algebra-and-trigonometry-2e/pages/12-3-the-parabola) y [§12.4](https://openstax.org/books/algebra-and-trigonometry-2e/pages/12-4-rotation-of-axes). Los números de las comprobaciones son los de la app, recalculados de manera independiente.

### Coordenadas polares y complejos: 15 ejercicios

| Idea | T0 | T1 | T2 |
|---|---|---|---|
| polar-punto | (−2;120°) → (1;−√3) | (−2;150°) → (√3;−1) | (−2;30°) → (−√3;−1) |
| argumento | −3√2−3√2i: módulo 6, argumento 225° | 2√2−2√2i: módulo 4, argumento 315° | −3√2+3√2i: módulo 6, argumento 135° |
| multiplicar | (3cis210°)(3cis270°)=9cis120° | (6cis240°)/(2cis270°)=3cis330° | (2cis60°)(3cis30°)=6cis90° |
| de-moivre | (2cis60°)⁴=16cis240° | (√2cis90°)⁵=4√2cis90° | (2cis30°)²=4cis60° |
| exponencial | 6e^(i2π/3)=−3+3√3i | 4e^(iπ)=−4 | 6e^(iπ/6)=3√3+3i |

Las cinco predicciones dan, respectivamente, (−√3;−1), 225°, 6cis60°, 16 y −1. Se comprobaron multiplicación y división también mediante cosenos y senos de las sumas o diferencias; (1+i)²=2i y (1+i)⁸=16 corroboran la potencia sin depender de su forma polar. Se conserva la condición de radianes en e^(iθ). Los módulos en las expresiones estructuradas originales llevan barras de valor absoluto; no se confunden con z.

## Precisiones de alcance que no se cuentan como errores

En `lugar-parabola`, `mira`, L132, PD=y+1 se muestra para P=(2;1), donde sí es correcto. Para una deducción con P arbitrario convendría escribir |y+1| antes de elevar al cuadrado; al concluir x²=4y se sabe que y≥0. No se registra como fórmula falsa aplicada al punto mostrado.

En `de-moivre`, la condición local dice que n es entero y excluye z=0 cuando n<0. La idea anterior ya ha restringido la forma con argumento a z≠0. Si esta tarjeta se reutiliza de manera independiente, explicitar z≠0 también para n=0; no definir 0⁰ por esta regla. No se halló un ejercicio de la muestra que propusiera ese caso. Respaldo: Abramson, 2021, [§1.2, regla del exponente cero](https://openstax.org/books/algebra-and-trigonometry-2e/pages/1-2-exponents-and-scientific-notation), y §10.5 para De Moivre con exponentes positivos.

## Ideas sin observaciones y cierre del curso

- **Unidad areas-y-lineas-notables:** ideas 3 (`area-y-radios`) y 4 (`cevianas`), sin hallazgos conceptuales nuevos; conservar las precisiones de redondeo de A-TRI-031.
- **Unidad conicas:** ideas 1 (`lugar-parabola`), 2 (`elipse`), 4 (`recta-tangente`) y 5 (`rotacion-ecuacion-general`), sin fichas CORREGIR nuevas, con la precisión de alcance anterior para la distancia a la directriz.
- **Unidad coordenadas-polares-y-complejos:** ideas 1 (`polar-punto`), 3 (`multiplicar`), 4 (`de-moivre`) y 5 (`exponencial`), sin fichas CORREGIR nuevas, con la precisión anterior sobre el caso n=0.

| Parte | Unidades | Ideas | Ejemplos fijos | Instancias generadas | Graves / medias / leves |
|---|---:|---:|---:|---:|---|
| 1 | 2 | 10 | 150 | 60 | 0 / 7 / 1 |
| 2 | 2 | 10 | 150 | 60 | 1 / 2 / 2 |
| 3 | 2 | 11 | 75 | 66 | 1 / 6 / 1 |
| 4 | 2 | 10 | 75 | 46 | 2 / 3 / 2 |
| 5 | 2 | 8 | 0 | 32 | 0 / 5 / 2 |
| 6 | 2 | 8 | 0 | 49 | 2 / 3 / 0 |
| 7 | 2 | 10 | 0 | 60 | 0 / 3 / 2 |
| 8 | 2 | 10 | 0 | 45 | 1 / 4 / 0 |
| 9 | 3 | 15 | 0 | 45 | 2 / 2 / 2 |
| **Total** | **19** | **92** | **450** | **463** | **9 / 35 / 12** |

Las instancias generadas incluyen las semillas dirigidas adicionales declaradas en las partes 4, 5 y 6. Las ampliaciones de una misma ficha no se cuentan otra vez. E-TRI-01 corresponde a una observación editorial independiente de la gravedad conceptual. Con esta entrega queda cubierto el bloque A de trigonometría en el main fijado arriba; siguen pendientes los demás cursos y bloques solicitados.
