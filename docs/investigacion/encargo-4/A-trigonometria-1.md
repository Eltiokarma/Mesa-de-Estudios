# Encargo 4 · Bloque A · Trigonometría, parte 1: ángulos, arcos y sectores

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-trigonometria-1.md`.
- **Cobertura:** 2 de las 19 unidades del curso; 10 ideas, **150 ejemplos fijos y 60 instancias generadas**, semillas 0, 1 y 2 de cada `resuelve` y `ahoraTu`.
- **Resultado:** **8 fichas CORREGIR: 0 graves, 7 medias y 1 leve**. No se detectó una clave aritméticamente errónea bajo los modelos pretendidos; sí condiciones ausentes y una ambigüedad que permite interpretar de dos maneras una medida.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-TRI-001 | media | angulo-trigonometrico · formula-general | Excluir el ángulo nulo antes de cancelar k |
| A-TRI-002 | media | angulo-trigonometrico · formula-general | Distinguir seleccionar el modo angular de convertir un valor |
| A-TRI-003 | media | longitud-de-arco-y-sector · arco; vueltas-rueda | Distinguir longitud positiva de giro con signo; completar los despejes |
| A-TRI-004 | media | longitud-de-arco-y-sector · sector; trapecio-circular | Delimitar el sector geométrico y el caso del círculo completo |
| A-TRI-005 | media | longitud-de-arco-y-sector · faja-y-eje | Indicar que la igualdad de arcos usa magnitudes de giros |
| A-TRI-006 | media | longitud-de-arco-y-sector · faja-y-eje | Especificar faja abierta y engranajes exteriores |
| A-TRI-007 | media | longitud-de-arco-y-sector · faja-y-eje | Decir si las medidas del tambor y las ruedas son radios |
| A-TRI-008 | leve | angulo-trigonometrico · minutos-decimales | Completar la explicación del distractor 60° 20′ |

## Método y alcance

Se leyeron `lee`, `predice`, `mira`, `regla`, los 15 ejemplos de cada idea y las salidas completas de los dos generadores con semillas 0–2, incluidas alternativas y explicaciones. Se rehicieron las conversiones, ecuaciones, áreas, perímetros y relaciones de transmisión. Los resultados están registrados al final.

Los archivos estudiados son [angulo-trigonometrico.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/angulo-trigonometrico.js) y [longitud-de-arco-y-sector.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/longitud-de-arco-y-sector.js). Se excluyeron `mundo` y el glosario, que tienen encargos propios. Se cotejaron los datos declarados de figuras cuando condicionan una cuenta; **no se certificó su representación en pantalla** ni se auditó el funcionamiento de las escenas. No se modificó la app.

## Fichas

### A-TRI-001 · trigonometria.angulo-trigonometrico · idea formula-general · ejemplos y ahoraTu

- **Ubicación:** [L1773–1778](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/angulo-trigonometrico.js#L1773), ejemplo 8; también ejemplo 12, L1807, y generador de cocientes L1879–1890.
- **Lo que dice el texto:** «La k se simplifica: el cociente vale lo mismo para cualquier ángulo.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Para un ángulo de medida distinta de cero, k ≠ 0 y puede cancelarse. En el ángulo nulo estos cocientes no están definidos.» Añadir esa condición en los enunciados, no solo después de resolver.
- **Fuente:** Lynn Marecek, MaryAnne Anthony-Smith y Andrea Honeycutt Mathis, *Elementary Algebra 2e*, OpenStax, 2020, [§8.1, valores excluidos y propiedad de fracciones equivalentes](https://openstax.org/books/elementary-algebra-2e/pages/8-1-simplify-rational-expressions).
- **Nota:** Recálculo propio: S = 9k y C = 10k dan (C + S)/(C − S) = 19k/k = 19 **si k ≠ 0**. Para 0°, S = C = k = 0 y aparece 0/0. Lo mismo afecta (2S + C)/(C − S) y, en la semilla 1, (5S − C)/(3S − 2C) = 35k/(7k). Las relaciones S/180 = C/200 = R/π sí admiten el ángulo nulo: no excluirlo de toda la unidad.

### A-TRI-002 · trigonometria.angulo-trigonometrico · idea formula-general · lee

- **Ubicación:** [L1921](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/angulo-trigonometrico.js#L1921).
- **Lo que dice el texto:** «La tecla DRG cambia de modo: el número cambia; el ángulo, no.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «El modo DEG, RAD o GRA indica cómo interpreta la calculadora una medida angular. Convertir una medida a otra unidad es otra operación: conserva el ángulo y cambia su número. Las teclas para hacerlo dependen del modelo.»
- **Fuente:** CASIO, manual en línea de fx-100MS/fx-570MS/fx-991MS, ©2018, apartados [Trigonometric Functions](https://support.casio.com/global/en/calc/manual/fx-100MS_570MS_991MS_en/function_calculations/trigonometric_functions_inverse/trigonometric_functions.html) y [Angle Unit Conversion](https://support.casio.com/global/en/calc/manual/fx-100MS_570MS_991MS_en/function_calculations/angle_unit_conversion.html). La [FAQ del fabricante](https://www.casio.com/mea-en/support/calculators/faq/article/00/00/01/10/) también distingue ambas funciones.
- **Nota:** No enseñar que seleccionar RAD transforma automáticamente cualquier número mostrado de grados a radianes. Por ejemplo, para conservar el ángulo de 90° hay que convertirlo a π/2 rad; interpretar el número 90 en modo RAD representa otro ángulo. La escena puede ilustrar una conversión, pero eso no constituye una instrucción universal para calculadoras físicas.

### A-TRI-003 · trigonometria.longitud-de-arco-y-sector · ideas arco y vueltas-rueda · regla

- **Ubicación:** [L633–636](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/longitud-de-arco-y-sector.js#L633); también L1651 y datos comunes de rodadura.
- **Lo que dice el texto:** «la longitud de arco es el ángulo, en radianes, por el radio»; «Si gira un ángulo θ, en radianes, su centro avanza θ · r».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** Declarar que estas cuentas de longitud usan **el tamaño no negativo del giro**, en radianes, y r > 0. Para un giro de un solo sentido escrito con signo, s = r·|θ|. Para hallar r = s/θ usando magnitudes, exigir θ > 0. En rodadura, d es la longitud del camino del centro y n cuenta vueltas recorridas; si hay cambios de sentido, se suman los recorridos de cada tramo.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, [§7.1, medida angular y longitud de arco](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-1-angles). Samuel J. Ling, William Moebs y Jeff Sanny, *University Physics Volume 1*, 2016, [§11.1, ecuación 11.3 y rodadura sin deslizamiento](https://openstax.org/books/university-physics-volume-1/pages/11-1-rolling-motion). Las precisiones de signo se deducen al distinguir longitud y desplazamiento.
- **Nota:** Contraejemplo propio: una rueda de radio 2 cm que gira −π/2 recorre un arco de π cm, no −π cm. Girar π/2 y regresar −π/2 deja giro neto cero, pero recorre 2π cm de arco. Para θ = s = 0, el radio no se recupera mediante 0/0. Esto importa porque la unidad anterior enseña explícitamente giros negativos y mayores que una vuelta. Las cuentas positivas examinadas son correctas.

### A-TRI-004 · trigonometria.longitud-de-arco-y-sector · ideas sector y trapecio-circular · regla

- **Ubicación:** [L974–978](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/longitud-de-arco-y-sector.js#L974) y L1305–1308.
- **Lo que dice el texto:** «Su perímetro son los dos radios y el arco»; la condición dice «θ en radianes».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Para un sector circular ordinario, r > 0 y 0 < θ < 2π. Su área es θr²/2 y su perímetro, 2r + rθ. Si θ = 2π, se tiene el círculo completo: área πr² y perímetro 2πr.» Para el trapecio circular ordinario, declarar centro común, 0 < r₁ < r₂ y 0 < θ < 2π. La corona completa se trata aparte.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§7.1, definición y área del sector](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-1-angles). Los casos límite se comprueban directamente contando el borde de la región.
- **Nota:** Contraejemplo propio: con r = 1 y θ = 2π, sumar los dos radios produce 2 + 2π; el borde del disco mide solo 2π. Con θ = 4π, θr²/2 cuenta dos barridos del disco, no una región de área doble. No aplicar a áreas geométricas, sin explicación, la libertad de dar varias vueltas del ángulo trigonométrico. La fórmula de área sí llega correctamente al círculo completo; lo que cambia allí es el perímetro.

### A-TRI-005 · trigonometria.longitud-de-arco-y-sector · idea faja-y-eje · mira, regla y datos

- **Ubicación:** [L1957–1963](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/longitud-de-arco-y-sector.js#L1957), y datos comunes de ejercicios.
- **Lo que dice el texto:** «Con engranajes que se tocan pasa lo de la cadena, pero giran al revés», junto a θ₁·r₁ = θ₂·r₂.
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Para comparar cuánto giran, usamos sus magnitudes: |θ₁|r₁ = |θ₂|r₂. El sentido se determina aparte. Para dos engranajes exteriores, si ambos ángulos usan antihorario como positivo, θ₁r₁ = −θ₂r₂.» Puede conservarse la notación actual si se declara claramente que aquí θ₁ y θ₂ representan tamaños, sin signo.
- **Fuente:** Universidad Mustansiriyah, material docente alojado en su portal, s. f., *Transmission Systems*, lección 5, [§5-4, relación entre movimientos de los bordes](https://uomustansiriyah.edu.iq/media/lectures/5/5_2016_05_01%2108_23_16_PM.pdf#page=45). Aplicación propia del convenio de signos enseñado por la app.
- **Nota:** En `ahoraTu`, semilla 0, el primer engranaje gira 120° horario y tiene radio 10 cm; el segundo, radio 5 cm, gira 240° antihorario. La clave está bien. Con signos, θ₁ = −120° y θ₂ = +240°; entonces −120·10 ≠ +240·5. La igualdad sin menos corresponde a los tamaños 120 y 240, no a esos ángulos dirigidos. Al comparar giros basta usar la misma unidad angular en ambos; no es obligatorio pasarlos a radianes si el factor de conversión se cancela.

### A-TRI-006 · trigonometria.longitud-de-arco-y-sector · idea faja-y-eje · regla.condicion y datos

- **Ubicación:** [L1703](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/longitud-de-arco-y-sector.js#L1703) y L1963.
- **Lo que dice el texto:** «Cadena o faja: el mismo sentido; engranajes que se tocan: sentidos contrarios.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «En estas figuras, los ejes son paralelos y se observan desde el mismo lado: una faja abierta, sin cruzar, conserva el sentido; una faja cruzada lo invierte. Dos engranajes exteriores giran en sentidos opuestos.» Mantener el modelo ideal sin deslizamiento y las ruedas fijadas al eje cuando se exige igualdad de giros.
- **Fuente:** Universidad Mustansiriyah, *Transmission Systems*, s. f., [§5-4, figuras 5-6 y 5-7](https://uomustansiriyah.edu.iq/media/lectures/5/5_2016_05_01%2108_23_16_PM.pdf#page=45): fajas abierta y cruzada. Kohara Gear Industry (KHK), *Internal Gears — Technical Information*, s. f., [p. 182, «Gear Ratio and Direction of Rotation»](https://dpk3n3gg92jwt.cloudfront.net/domains/khk/03_internal-technical.pdf#page=3): diferencia entre engrane interno y par exterior.
- **Nota:** No hace falta añadir un tema avanzado: basta nombrar la configuración que se está enseñando. La frase actual incluye cualquier faja y cualquier contacto entre engranajes. El contraejemplo de la faja cruzada ya impide esa generalización. Esta ficha limita la geometría del montaje; A-TRI-005 aclara el signo de las variables aun dentro del montaje correcto.

### A-TRI-007 · trigonometria.longitud-de-arco-y-sector · idea faja-y-eje · ejemplo 13 y ahoraTu, semilla 2

- **Ubicación:** [L1804–1817](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/longitud-de-arco-y-sector.js#L1804), y generador L1876.
- **Lo que dice el texto:** En la semilla 2: «una rueda de 30 cm», «otra de 20 cm» y «un tambor de 6 cm».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** Escribir «de 30 cm de radio», «de 20 cm de radio» y «un tambor de 6 cm de radio». Hacer lo mismo en el ejemplo fijo de 30, 60 y 10 cm. Declarar además el modelo usual de cuerda sin espesor apreciable, enrollada sin deslizamiento.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§7.1, circunferencia y longitud de arco](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-1-angles). Recálculo propio de las dos interpretaciones.
- **Nota:** La pregunta generada no trae figura ni otro dato que identifique esos 6 cm como radio. En una vuelta de la manivela, el tambor gira 30/20 = 1,5 vueltas. Si 6 cm es **radio**, sube 1,5·2π·6 = 18π cm, la clave. Si es **diámetro**, sube 1,5·π·6 = 9π cm, opción que se trata como error. La ambigüedad también afecta al fijo: el resultado sería 20π cm con radio 10 cm, pero 10π cm con diámetro 10 cm. No cambiar la fórmula: identificar la magnitud en el enunciado.

### A-TRI-008 · trigonometria.angulo-trigonometrico · idea minutos-decimales · ejemplo 14, explicación de alternativas

- **Ubicación:** [L1156–1163](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/angulo-trigonometrico.js#L1156).
- **Lo que dice el texto:** «lee 119° 80′ como 119,80», al explicar la alternativa 60° 20′.
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «Confundió 119° 80′ con 119,80° y después leyó el resultado 60,20° como 60° 20′.» O describir únicamente que trató minutos como centésimas, sin atribuir el resultado a un solo paso.
- **Fuente:** NIST, *SP 330*, edición 2019, [§4, tabla 8, minuto y segundo de ángulo](https://www.nist.gov/pml/special-publication-330/sp-330-section-4). Cuenta propia con 1° = 60′.
- **Nota:** El primer error por sí solo da 180° − 119,80° = 60,20° = **60° 12′**, no 60° 20′. Para llegar a esa alternativa hace falta también confundir las centésimas del resultado con minutos. La solución correcta de la pregunta, 59° 40′, está bien.

## Registro de recálculo de generadores

R = `resuelve`; T = `ahoraTu`. Cada celda sigue el orden de semillas **0 / 1 / 2**. Son resultados recalculados, no una prueba exhaustiva del generador.

| Unidad · idea | R: 0 / 1 / 2 | T: 0 / 1 / 2 |
|---|---|---|
| ángulo · sentido-signo | +240° / −720° / +480° | +450° / 1,5 vueltas antihorarias / x = 19 |
| ángulo · tres-sistemas | 160ᵍ / 280ᵍ / 340ᵍ | 189° / 108° / 70ᵍ |
| ángulo · minutos-decimales | 17,61° / 29,105° / 36,12° | 147′ / 47° 10′ / 750ˢ |
| ángulo · radian | 60° / 150° / 240° | 3π/2 rad / 2,5 rad / 36° |
| ángulo · formula-general | (S,C,R) = (63,70,7π/20) / (108,120,3π/5) / (126,140,7π/10) | 100ᵍ / 5 si el ángulo no es nulo / π/10 rad |
| arco-sector · arco | π/2 m ≈ 1,57 / 9π/20 m ≈ 1,41 / 3π/5 m ≈ 1,88 | 18 cm / 135° / 25π cm |
| arco-sector · sector | 54π m² / 9π m² / 12π m² | 75 cm² / 2 cm / 2,5 rad |
| arco-sector · trapecio-circular | 15π/2 m² / 45π/4 m² / 80π/3 m² | 34,5 cm² / 0,5 rad / razón 3 |
| arco-sector · vueltas-rueda | 15 / 5 / 5 vueltas | 2,4π m / 4 vueltas / 6π m |
| arco-sector · faja-y-eje | 20 / 18 / 37,5 vueltas | 240° antihorario / 4 vueltas / 18π cm **si 6 cm es radio** |

Comprobaciones que evitan falsos positivos:

- En `minutos-decimales.resuelve`, semilla 2, 36° 6′ 72″ es una escritura **no normalizada, pero válida**: equivale a 36° 7′ 12″ y a 36,12°. No se marca como cuenta errónea.
- En `sentido-signo.ahoraTu`, semilla 2: (5x + 35) − (26 − 4x) = 180 da 9x = 171 y x = 19; los ángulos resultan 130° y −50°.
- Las vueltas por fuera y por dentro de una circunferencia fija se calcularon con el camino del **centro**: (R + r)/r y (R − r)/r para una revolución alrededor. La moneda que rueda por fuera de otra igual da dos vueltas sobre sí misma: no corregirla a una.
- Los paréntesis de (2r)² y (3r)² están presentes en las expresiones estructuradas del archivo. Un extractor de texto plano puede ocultarlos; no se ha marcado ese artefacto de lectura como error de la app.

## Registro de los 150 ejemplos fijos

En cada fila se dan los resultados de los ejemplos **1–5; 6–10; 11–15**, en ese orden. Se cotejaron también los pasos y las alternativas.

| Unidad · idea | Ejemplos 1–5 | Ejemplos 6–10 | Ejemplos 11–15 |
|---|---|---|---|
| ángulo · sentido-signo | −180°; 270°; −135°; −120°; −720° | −120°; 3,5 vueltas horarias; +450°; −270°; +270° | x=40; β=−30°; x=25; −330°; −260° |
| ángulo · tres-sistemas | 72°; 60ᵍ; 90°=100ᵍ; −135°; 50° abre más | 60ᵍ; 99°; 81°; −300ᵍ; +10° | 50ᵍ; 54°; x=5; 99°; −160ᵍ |
| ángulo · minutos-decimales | 2,25°; 4°30′; 3600″; 3,25ᵍ; 1°15′ | 21°15′; 14°30′; 1,51°; 52°40′; 2°15′ | 2000ᵐ; 250ˢ; 8; 59°40′; 1ᵍ50ᵐ |
| ángulo · radian | π/2 rad; 60°; 3 rad; 80ᵍ; 60° > 1 rad | −5π/4 rad; ≈114,6°; 2,5 rad; 75°; 50ᵍ | 75°; 105°; 70°; ≈171,9°; 9π/20 rad |
| ángulo · formula-general | C=50; S=72; R=π/5; k=7; S=45 | 54°; 50ᵍ; 19 con k≠0; 45°; π/10 rad | π/5 rad; 28 con k≠0; π/4 rad; 18°; 3π/20 rad |
| arco-sector · arco | 2 m; 15 cm; 3π cm; 3 rad; 8 cm | 4π cm; 5π cm; 75°; 0,5 rad; 5π cm | 10π cm; 4π cm; ≈114,6°; 42 cm; 2 m |
| arco-sector · sector | 30 cm²; 16 cm²; 6π cm²; 25π cm²; 17 cm | 12π cm²; 250π cm²; 5 cm; 1,5 rad; 8π cm | 35 m; 1 rad; área doble; S/6280 usando π≈3,14; 45 cm² |
| arco-sector · trapecio-circular | 16 cm²; 32 cm²; 8π cm²; 3π cm; 6π cm² | 9π/2 cm²; 6π m²; π/2 rad; 525π cm²; 2 cm | razón 8; 3200π/3 cm²; 4√2 cm; 28 cm; 90° |
| arco-sector · vueltas-rueda | 0,6π m; 20 vueltas; 5 vueltas; 6π rad; 0,3 m | 100 vueltas; π m; 4 vueltas; 2 vueltas; 20 m | 24π m; 4 vueltas; 3 vueltas; ≈2,2 km; 10π rad |
| arco-sector · faja-y-eje | 2,5 vueltas; 8 vueltas; 1/4 vuelta; antihorario en engrane exterior; 180° | 80π cm y 2 vueltas; 1 vuelta; 2 vueltas; 18π cm; 30π cm | 10 vueltas; 180° horario; 20π cm si 10 cm es radio; 1,5π m; 125π cm |

Las claves de `predice` también coinciden con los datos del modelo: **−90°; 40,5°; 50ᵐ; 2π; 27°**, y **2π/3 m; arco doble y área cuádruple; 400π cm²; 2 vueltas; 2 vueltas**.

**Sin otros hallazgos:** Unidad `angulo-trigonometrico`: ideas `sentido-signo`, `tres-sistemas` y `radian`, sin observaciones conceptuales. Unidad `longitud-de-arco-y-sector`: las cinco ideas tienen alguna precisión recogida arriba; los ejemplos no señalados coinciden bajo el modelo geométrico o mecánico indicado.

## Límites y continuación

- Se mantiene el lenguaje escolar peruano —grados centesimales y trapecio circular—; no se sustituye por terminología extranjera por preferencia.
- Esta parte cubre **2/19 unidades**, no todo el curso. Siguen `razones-trigonometricas-agudas` y `triangulos-rectangulos`.
- Las comprobaciones de semillas 0–2 no garantizan todas las salidas posibles.
- La página HTML general de KHK no pudo abrirse; sí se pudo leer su documento técnico sobre engranajes internos. No se usó la página fallida como prueba.
