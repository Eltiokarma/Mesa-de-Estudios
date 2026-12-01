# Encargo 4 · Bloque A · Geometría, parte 8: prismas, pirámides y sólidos de revolución

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-geometria-8.md`.
- **Cobertura:** unidades 15 y 16 de 18; **12 ideas y 36 instancias de ahoraTu**, semillas 0,1,2 de cada idea. Estos archivos no definen `lee`, `resuelve` ni ejemplos fijos en el corte auditado.
- **Resultado:** **9 fichas CORREGIR: 0 graves, 4 medias y 5 leves**. Las claves de las semillas revisadas son correctas bajo las condiciones que presuponen sus soluciones; el casquete T1 necesita distinguir fracción exacta y redondeo. También se corrigen varias devoluciones a alternativas incorrectas.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-GEO-041 | media | solidos-de-revolucion · cilindro | Indicar que las generatrices dadas son la mayor y la menor, y el cilindro es recto |
| A-GEO-042 | media | solidos-de-revolucion · pappus | Conservar en las preguntas que el eje está en el plano de la región |
| A-GEO-043 | media | solidos-de-revolucion · zona-y-casquete | Definir h para el casquete: del plano de corte al polo, no al centro |
| A-GEO-044 | media | solidos-de-revolucion · esfera | La superficie tiene área equivalente a cuatro círculos máximos; no “tiene cuatro” |
| A-GEO-045 | leve | prisma-y-piramide · prisma | Declarar la aproximación 3–4–5 al usar 53° |
| A-GEO-046 | leve | prisma-y-piramide · prisma y paralelepipedo | No llamar sombra, área o volumen a una cantidad con otra dimensión |
| A-GEO-047 | leve | solidos-de-revolucion · desarrollo | Dividir por πg en vez de 2πg duplica el ángulo; no lo reduce a la mitad |
| A-GEO-048 | leve | solidos-de-revolucion · zona-y-casquete | Conservar 224π/3 o indicar ≈74,67π |
| A-GEO-049 | leve | solidos-de-revolucion · zona-y-casquete y pappus | Hacer coincidir la operación atribuida al distractor con su valor |

## Método y alcance efectivo

Se leyeron las doce predicciones, sus alternativas y devoluciones, todos los pasos de `mira`, las reglas y las condiciones. Se recalcularon las 36 instancias generadas: 18 por unidad. T0, T1 y T2 indican semillas de `ahoraTu`. También se revisaron datos y textos alternativos de las figuras; no se verificó su apariencia en pantalla. No se modificó la app. Se excluyeron `mundo` y glosarios. Las comprobaciones y contraejemplos son propios; el problema histórico del papiro ya figura en la app y se coteja como tal.

Archivos: [prisma-y-piramide.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/prisma-y-piramide.js) y [solidos-de-revolucion.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/solidos-de-revolucion.js).

## Fichas

### A-GEO-041 · geometria.solidos-de-revolucion · idea cilindro · ahoraTu, T1

- **Ubicación:** [L148](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/solidos-de-revolucion.js#L148).
- **Lo que dice el texto:** «Un tronco de cilindro tiene radio 4 y generatrices de 7 y 15. ¿Cuál es su volumen?».
- **Veredicto:** **CORREGIR (media)**. Dos generatrices cualesquiera no permiten usar su promedio como altura del eje. La regla y la predicción sí hablan de la mayor y la menor; el enunciado generado pierde esa condición.
- **Lo correcto:** «Un cilindro circular recto se corta con un plano que no atraviesa su base. El tronco tiene radio 4 y sus generatrices menor y mayor miden 7 y 15. ¿Cuál es su volumen?». Entonces V=π·4²·(7+15)/2=176π.
- **Fuente:** Eric W. Weisstein, s.f., [*Cylindrical Segment*, MathWorld, caso de una base circular y otra oblicua, ecuaciones (1)–(2)](https://mathworld.wolfram.com/CylindricalSegment.html), con alturas mínima y máxima.
- **Contraejemplo propio:** sobre el disco x²+y²≤16, z=0, el plano superior z=15+2x produce generatrices de longitudes entre 7 y 23. Hay una generatriz de 7 y otra de 15, pero el volumen es π·4²·15=240π. Cumple la frase sin “mayor y menor” y no da 176π. En cambio, z=11+x tiene extremos 7 y 15 y volumen 176π.

### A-GEO-042 · geometria.solidos-de-revolucion · idea pappus · predice y ahoraTu T0/T2

- **Ubicación:** predicción de la idea y [L608](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/solidos-de-revolucion.js#L608).
- **Lo que dice el texto:** «Un rectángulo de 6 por 2 gira alrededor de un eje paralelo al lado de 2, y su centro está a 6 del eje».
- **Veredicto:** **CORREGIR (media)**. Paralelo a un lado no implica situado en el plano del rectángulo. La regla declara correctamente la coplanaridad; las preguntas deben conservarla. T1, sobre el toro, sí dice “un eje de su plano”.
- **Lo correcto:** añadir «un eje de su plano, exterior al rectángulo y paralelo al lado de 2». Para T2, adaptar el lado. En la predicción del cuadrado, añadir igualmente “de su plano”. Se conservan las claves 144π, 48π y 24π.
- **Fuente:** Gilbert Strang y Edwin Herman, *Calculus, Volume 2*, OpenStax, 2016, [§2.6, teorema 2.14 de Pappus para volumen](https://openstax.org/books/calculus-volume-2/pages/2-6-moments-and-centers-of-mass). El eje y la región pertenecen al mismo plano.
- **Contraejemplo propio:** tome el rectángulo −3≤x≤3, 0≤y≤2, z=0. El eje x=6,z=0 es coplanario y está a 6 del centro: genera un cilindro hueco de radios 3 y 9, altura 2, volumen 144π. El eje x=0,z=6 también es paralelo al lado de 2 y está a 6 del centro, pero no es coplanario. Al girar, la distancia radial va de 6 a √45: el volumen barrido es 2π(45−36)=18π. Especificar el plano evita esta segunda interpretación.

### A-GEO-043 · geometria.solidos-de-revolucion · idea zona-y-casquete · regla

- **Ubicación:** [L507](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/solidos-de-revolucion.js#L507).
- **Lo que dice el texto:** «El área de una zona esférica o de un casquete es 2πRh, con h la distancia entre sus planos».
- **Veredicto:** **CORREGIR (media)**. La zona tiene dos planos de corte, pero el casquete se obtiene con uno. Falta identificar el segundo plano de referencia o, más sencillamente, el polo.
- **Lo correcto:** «En una zona, h es la distancia perpendicular entre los dos planos paralelos de corte. En un casquete, h es la distancia perpendicular desde su plano de corte hasta el polo del casquete; equivale a la distancia al plano tangente en ese polo». Para A=2πRh se cuenta solo la superficie curva. El volumen sólido πh²(3R−h)/3 ya es correcto.
- **Fuente:** Weisstein, s.f., [*Spherical Cap*, MathWorld, definición y ecuaciones (3)–(6), (16)](https://mathworld.wolfram.com/SphericalCap.html).
- **Comprobación propia:** esfera de radio 6 centrada en el origen, cortada por z=2, tomando la parte superior. El polo está en z=6 y h=4; el área curva es 48π y el volumen 224π/3. La distancia del centro al plano es 2, pero no es la altura de ese casquete.

### A-GEO-044 · geometria.solidos-de-revolucion · idea esfera · ahoraTu T0/T2

- **Ubicación:** [L427](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/solidos-de-revolucion.js#L427).
- **Lo que dice el texto:** «Ese es un círculo máximo; la esfera tiene cuatro».
- **Veredicto:** **CORREGIR (media)**. La relación es entre áreas; no cuenta círculos máximos ni describe una partición de la superficie en cuatro discos. La regla principal sí lo expresa correctamente.
- **Lo correcto:** «Ese es el área de un círculo máximo, πR². El área de la superficie esférica es cuatro veces esa área: 4πR²».
- **Fuente:** Weisstein, s.f., [*Sphere*, MathWorld, ecuaciones (1)–(2) y sección sobre cortes planos](https://mathworld.wolfram.com/Sphere.html).
- **Contraejemplo propio:** en x²+y²+z²=R², los planos x=0, y=0, z=0, x=y y x=z ya determinan cinco circunferencias máximas distintas. Rotando un plano que pasa por el centro se obtienen infinitas. Para R=3, el área superficial es 36π, cuatro veces 9π; esa igualdad de áreas es lo que debe enseñarse.

### A-GEO-045 · geometria.prisma-y-piramide · idea prisma · predice y mira

- **Ubicación:** [L139–158](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/prisma-y-piramide.js#L139).
- **Lo que dice el texto:** «altura 10 · sen 53° = 8 y V = 12 · 8».
- **Veredicto:** **CORREGIR (leve)**. Falta anunciar la aproximación del triángulo 3–4–5. Es la misma precisión de A-GEO-040, localizada ahora en otra unidad.
- **Lo correcto:** «Usa sen 53°≈4/5. La altura es aproximadamente 8 cm y el volumen aproximadamente 96 cm³». También se puede dar una arista con componentes exactas 6 y 8 y presentar su inclinación como aproximadamente 53°. Conservar la distinción cuando el generador elija 37° o 53°.
- **Fuente:** Jay Abramson, *Precalculus 2e*, OpenStax, 2021, [§5.2, “Using a Calculator to Find Sine and Cosine”](https://openstax.org/books/precalculus-2e/pages/5-2-unit-circle-sine-and-cosine-functions).
- **Comprobación propia:** sen 53°≈0,7986355100; por tanto, 12·10·sen 53°≈95,83626121 cm³. La respuesta 96 es la aproximación escolar pretendida. Las variantes T0/T2 de esta parte usan 60° y tienen radicales exactos, por lo que no necesitan este aviso particular.

### A-GEO-046 · geometria.prisma-y-piramide · ideas prisma y paralelepipedo · ahoraTu

- **Ubicación:** prisma T0/T2, alternativa `cos`, [L178](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/prisma-y-piramide.js#L178); prisma T1, alternativa `al`; paralelepípedo T1, alternativa `vol`.
- **Lo que dice el texto:** ante «18 cm³», «Esa es la sombra de la arista»; ante «180 cm³», «Esa es solo el área lateral»; ante «108 cm²», «Ese es el volumen».
- **Veredicto:** **CORREGIR (leve)**. La primera opción es área de base por proyección de la arista, no la proyección sola. Las otras dos tienen el número que sale de otra fórmula, pero también unidades incorrectas.
- **Lo correcto:** para T0: «Usaste la proyección 4 cos 60°=2 cm como altura y la multiplicaste por la base: 9·2=18 cm³». Para el prisma T1: «Aplicaste la fórmula del área lateral; su resultado sería 180 cm², no cm³». Para la caja T1: «2·6·9=108 calcula volumen en cm³; se pide área en cm²».
- **Fuente:** OpenStax, *Contemporary Mathematics*, 2023, [§10.7, “Three-Dimensional Objects” y fórmulas de área y volumen de prismas rectos](https://openstax.org/books/contemporary-mathematics/pages/10-7-volume-and-surface-area). El cotejo dimensional es propio; no se adoptan otras redacciones ni ejemplos de esa página.
- **Comprobación propia:** para base 9 cm² y arista 4 cm a 60°, la proyección es 2 cm; 18 cm³ es un volumen calculado con la altura equivocada. En un cubo de lado 2 cm, el área es 24 cm² y el volumen 8 cm³: cambiar la etiqueta no convierte una magnitud en la otra.

### A-GEO-047 · geometria.solidos-de-revolucion · idea desarrollo · predice y ahoraTu T0/T2

- **Ubicación:** [L312 y L341](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/solidos-de-revolucion.js#L312).
- **Lo que dice el texto:** «108° compara con πg, la mitad de la circunferencia del sector»; en las opciones de mitad del ángulo: «Compara con 2πg, no con πg».
- **Veredicto:** **CORREGIR (leve)**. Manteniendo el numerador y los 360°, dividir por πg en vez de 2πg duplica el resultado; no lo divide entre dos. La clave 216° del caso r=3,g=5 es correcta.
- **Lo correcto:** para la opción 108°: «108° es la mitad del ángulo correcto. El arco ocupa 3/5 de una vuelta completa: (3/5)·360°=216°». Si se quiere atribuir una operación específica, 108° se obtiene usando 180° en lugar de 360°, o perdiendo el 2 en el arco 2πr; no atribuirle el denominador πg.
- **Fuente:** Abramson, *Precalculus 2e*, 2021, [§5.1, “Relating Arc Lengths to Radius” y “Arc Length on a Circle”](https://openstax.org/books/precalculus-2e/pages/5-1-angles). La aplicación al desarrollo del cono se obtiene igualando arco del sector y circunferencia de la base.
- **Comprobación propia:** (6π/10π)·360°=216°; (6π/5π)·360°=432°; (6π/10π)·180°=108°. En T0, el ángulo correcto es 288° y la opción mitad 144°; en T2 son 135° y 67,5°. La explicación debe seguir esa misma relación.

### A-GEO-048 · geometria.solidos-de-revolucion · idea zona-y-casquete · ahoraTu T1

- **Ubicación:** [L533](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/solidos-de-revolucion.js#L533).
- **Lo que dice el texto:** «π · 4² · (18 − 4) / 3 = 74,67π».
- **Veredicto:** **CORREGIR (leve)**. El coeficiente exacto es 224/3=74,666…; 74,67 es un redondeo.
- **Lo correcto:** «V=224π/3≈74,67π». Ofrecer la fracción o pedir expresamente redondear el coeficiente de π a dos decimales.
- **Fuente:** Weisstein, s.f., [*Spherical Cap*, ecuación (6)](https://mathworld.wolfram.com/SphericalCap.html); simplificación aritmética propia.
- **Comprobación propia:** 74,67−224/3=1/300, por lo que las dos expresiones difieren en π/300. Para h=R=6, la misma fórmula produce exactamente 144π, volumen del hemisferio; no todo coeficiente necesita redondeo.

### A-GEO-049 · geometria.solidos-de-revolucion · ideas zona-y-casquete y pappus · devoluciones de ahoraTu

- **Ubicación:** casquete T1, alternativa `R`, [L531](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/solidos-de-revolucion.js#L531); Pappus T0/T2, alternativa `area`, L612.
- **Lo que dice el texto:** ante 32π en el casquete, «Es 3R − h, no R − h»; ante 12π en Pappus, «Falta multiplicar por el recorrido del centro».
- **Veredicto:** **CORREGIR (leve)**. Cambiar únicamente 3R por R en la fórmula del casquete da 32π/3, no 32π. En Pappus, quedarse únicamente en el área del rectángulo da 12, no 12π. Las claves finales siguen siendo correctas.
- **Lo correcto:** si se conserva el distractor del casquete 32π, explicar que reúne dos cambios: usar R−h y omitir la división entre 3. Si se busca evaluar solo el primer cambio, la alternativa coherente es 32π/3. En Pappus, si se busca el olvido del recorrido, presentar 12 sin π y explicar que falta multiplicar por 12π; o retirar esa atribución. No documentar “se quedó en el área” con una respuesta que ya añadió π.
- **Fuente:** Weisstein, s.f., [*Spherical Cap*, ecuación (6)](https://mathworld.wolfram.com/SphericalCap.html); Strang y Herman, 2016, [OpenStax *Calculus, Volume 2*, §2.6, teorema 2.14](https://openstax.org/books/calculus-volume-2/pages/2-6-moments-and-centers-of-mass). El cotejo de las operaciones incorrectas es propio, sin atribuirles frecuencia empírica.
- **Comprobación propia:** con R=6,h=4, π·16·(6−4)/3=32π/3 y π·16·(6−4)=32π. Para el rectángulo 6×2, A=12; Aπ=12π es una operación adicional distinta de conservar A. En T2 el área es 6, tampoco 6π.

## Verificación de las 36 instancias

### Prisma y pirámide

| Idea | T0 | T1 | T2 |
|---|---|---|---|
| prisma | 9·4 sen 60°=18√3 cm³ | 5²·9=225 cm³ | 3·2 sen 60°=3√3 cm³ |
| paralelepipedo | √(4²+8²+8²)=12 cm | 2(2·6+6·9+2·9)=168 cm² | 8√3 cm |
| piramide | apotema 15; lateral 4·24·15/2=720 | apotema 10; total 240+144=384 | volumen 16²·15/3=1280 |
| tronco-de-piramide | 9(100+9+30)/3=417 | 12(36+9+18)/3=252 | 3(81+1+9)/3=91 |
| tronco-de-prisma | 12(3+5+10)/3=72 cm³ | 7(5+7+12)/3=56 cm³ | 11(1+1+1)/3=11 cm³ |
| semejanza-de-solidos | 16(5/2)³=250 | 27(4/3)²=48 | 8(5/2)³=125 |

Los tres casos de pirámide cuadrada usan semilado y altura para la apotema: 12–9–15, 6–8–10 y 8–15–17. Para el volumen de T2 se usa la altura 15, no la apotema 17. En los troncos de pirámide, √(Bb) es 30,18,9; sus volúmenes quedan entre bh y Bh, como corresponde.

En el tronco de prisma triangular T2, las tres aristas iguales describen el caso particular de corte paralelo: la fórmula se reduce a Bh. Las opciones duplicadas con ese valor se omiten; queda una sola clave. La expresión “tronco” se interpreta incluyendo ese límite, sin declarar un error numérico inexistente.

### Sólidos de revolución

| Idea | T0 | T1 | T2 |
|---|---|---|---|
| cilindro | total 80π+128π=208π | extremos 7 y 15: 16π·11=176π | lateral 2π·7·2=28π |
| cono | g=5: lateral 20π | g=10: total 80π+64π=144π | volumen π·64·15/3=320π |
| desarrollo | 360°·4/5=288° | radio 6·60/360=1 | 360°·3/8=135° |
| esfera | 4π·10²=400π | (4/3)π·6³=288π | 4π·9²=324π |
| zona-y-casquete | 2π·10·4=80π | 224π/3≈74,67π | 2π·9·1=18π |
| pappus | 12·2π·6=144π | π·2²·2π·6=48π² | 6·2π·4=48π |

En Pappus se presupone el eje coplanario indicado en A-GEO-042. Se verificó también por diferencias de cilindros: T0, radios 9 y 3 y altura 2; T2, radios 7 y 1 y altura 1. En el toro T1, d=6>r=2, por lo que el eje no atraviesa la región circular. Para superficie, el centroide que corresponde es el de la curva; para volumen, el de la región. La regla se interpreta así, sin exigir que ambos centroides coincidan en figuras generales.

## Predicciones, historia y afirmaciones conservadas

Las doce predicciones conservan su resultado con las condiciones señaladas: prisma oblicuo aproximadamente 96 cm³ usando la convención 3–4–5; diagonal de caja 13 cm; área lateral de pirámide 60; tronco del papiro 56; tronco de prisma triangular 60 cm³; pirámide superior con 1/8 del volumen; tronco cilíndrico 63π; cono con área lateral 15π; sector de desarrollo 216°; esfera con 2/3 del volumen del cilindro circunscrito; zona de área 20π; y giro del cuadrado con volumen 24π alrededor del eje coplanario descrito por la regla.

El ejemplo del **papiro de Moscú, problema 14**, coincide con los datos históricos consultados: lados de bases 4 y 2, altura 6, resultado 56. La app reconstruye correctamente la pirámide completa de altura 12 y volumen 64, y la punta de altura 6 y volumen 8. Fuente: J. J. O’Connor y E. F. Robertson, diciembre de 2000, [*Mathematics in Egyptian Papyri*, MacTutor, University of St Andrews, sección “The Moscow papyrus”, ejemplo 14](https://mathshistory.st-andrews.ac.uk/HistTopics/Egyptian_papyri/). Se cotejó la atribución, no se asumió que la explicación algebraica moderna fuera la redacción literal del papiro.

Las fórmulas principales de prisma, ortoedro, pirámide regular, tronco de pirámide, cono, esfera y semejanza son correctas con sus condiciones. En el tronco de prisma triangular, el techo plano tiene una altura que varía linealmente sobre la base; su promedio sobre el triángulo es el promedio de las alturas de los tres vértices. No se extiende esa media simple a una base poligonal arbitraria. En el tronco oblicuo, la sección recta sustituye al área de base al medir las longitudes sobre las aristas laterales.

**Sin hallazgos propios en esta parte:** `piramide`, `tronco-de-piramide`, `tronco-de-prisma`, `semejanza-de-solidos` y `solidos-de-revolucion.cono`, dentro de las secciones y semillas revisadas.

**Límites:** tres semillas por generador no cubren todas sus variantes. Los distractores se comprobaron matemáticamente; no se afirma que sus operaciones incorrectas sean frecuentes o estén demostradas empíricamente. La zona de altura fija conserva su área mientras ambos planos limiten efectivamente la esfera; no se interpreta el movimiento hacia el polo como permiso para sacar un plano de ella y conservar la misma zona. No se auditó la implementación visual de los desarrollos ni de los sólidos.

Acumulado entregado de geometría: **16 de 18 unidades, 86 ideas, 630 ejemplos fijos, 417 instancias generadas y 49 fichas: 4 graves, 26 medias y 19 leves**, más **E-GEO-01** editorial. La última parte del curso corresponde a geometría analítica y razonamiento con figuras.
