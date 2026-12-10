# Ideas erróneas en geometría plana y del espacio

6 de noviembre de 2026 · Tarea 4 de `CLAUDE.md`, primer informe del bloque de matemática (sigue a los de física y química de esta carpeta)

Para qué sirve: cubre las unidades del curso de geometría en `catalogo/cursos/geometria.json`. Entran segmentos y ángulos, triángulos y líneas notables, congruencia, polígonos y cuadriláteros, circunferencia y ángulos en ella, proporcionalidad y semejanza, puntos notables, relaciones métricas, áreas poligonales, longitud de la circunferencia y áreas circulares, prisma y pirámide, cilindro, cono y esfera, y razonamiento con figuras. Quedan fuera simetría, poliedros (salvo el conteo de cubitos), rectas y planos en el espacio y geometría analítica. De ellos no encontré nada útil.

**Cómo se hizo y cuál es su límite.** Esta sesión no pudo abrir ningún artículo. El proxy de red rechazó todas las descargas (uv.es, Springer, ERIC, ResearchGate, CORE, Hrčak, SciELO, Minedu), así que los datos vienen de los resúmenes del buscador web. Cada uno cita el artículo y la página donde aparece la cifra. Por eso marco como **documentado** solo lo que trae un porcentaje concreto atribuido a un estudio con muestra conocida, y aviso cuando la cifra me llegó de segunda mano. Antes de poner una cifra en pantalla hay que leer el original (ver "Huecos").

## Resumen en seis líneas

1. **La ilusión de linealidad es el error mejor documentado del curso.** Un granjero tarda 8 horas en abonar un terreno cuadrado de 200 m de lado. ¿Cuánto tardará con uno de 600 m? Más del 90 % de alumnos belgas de 12 años y más del 80 % de 16 años respondió "24 horas"; lo correcto es 72 (De Bock, Van Dooren, Verschaffel y otros, según el resumen de Van Dooren en un capítulo de la KU Leuven).
2. **No es un error de Bélgica.** En una tesis de la BUAP (México, 2016), 16 de 17 alumnos de un grupo aplicaron el modelo lineal en los problemas de área. Persiste en universitarios de psicología de Zagreb (Pavlin-Bernardić y Mateša, 2012) y en futuros profesores.
3. **Área y perímetro se confunden y se creen ligados.** En un ítem de TIMSS 1999 de 8.° grado, el 29 % del promedio internacional eligió la opción que cubre solo el borde del rectángulo y no su interior; acertó el 46 %. La ECE 2016 de Perú (2.° de secundaria) señala el mismo error en sus distractores. D'Amore y Fandiño Pinilla (2007) muestran que estudiantes y maestros creen que, si crece el área, crece el perímetro.
4. **La altura se dibuja como el profesor la dibujó.** Debe quedar dentro del triángulo, ser "vertical" y caer en el medio del lado. En 8.° grado, después de la enseñanza, menos del 30 % dominaba el concepto (Hershkowitz, 1989, citado por terceros). Con 190 futuros maestros españoles, la imagen de la altura resultó limitada justo en los casos no prototípicos (Gutiérrez y Jaime, 1999).
5. **En el espacio, el alumno ve una figura plana.** Al contar los cubitos de un sólido dibujado, el error más frecuente fue contar las caras visibles. Menos de la mitad de los alumnos de 5.° a 8.° grado resolvió esos problemas (Ben-Chaim, Lappan y Houang, 1985).
6. **Sin datos:** ángulo inscrito frente a central, ángulos entre paralelas, relaciones métricas, el factor 1/3 de pirámide y cono, radio frente a diámetro y longitud de arco. Son los errores de cálculo de academia y quedan como hipótesis. Tampoco hallé porcentajes peruanos por ítem.

## De dónde salen los datos

| Fuente | Muestra | Instrumento | Qué aporta |
| --- | --- | --- | --- |
| De Bock, Verschaffel y Janssens (1998), *Educational Studies in Mathematics* 35, 65–83, y la línea de trabajo de De Bock, Van Dooren, Janssens y Verschaffel (2002–2008), Bélgica | 260 alumnos de 12–13 años y 125 de 15–16 años en el estudio de 1998 (cifra del resumen del buscador) | Problemas verbales de longitud, área y volumen de figuras semejantes, proporcionales y no proporcionales | El dato de "24 horas"; la idea de que el dibujo o un contexto realista ayudan poco |
| Sánchez Sánchez (2016), tesis de maestría, BUAP (México) | Grupos de secundaria | Problemas de área, volumen y "falta de autenticidad" | 16 de 17 alumnos de un grupo usaron el modelo lineal en área |
| Pavlin-Bernardić y Mateša (2012), *Review of Psychology* 19(2), 141–146, Croacia | 122 universitarios de psicología | Problemas de área y volumen, con y sin andamiaje visual o metacognitivo | La ilusión sigue en adultos; las ayudas la reducen |
| TIMSS 1999, informe de benchmarking (IEA, Boston College) | Promedio internacional de 8.° grado | Ítem liberado: cuántos triángulos cubren un rectángulo | 29 % eligió la opción que cubre solo el perímetro; 46 % acertó |
| Minedu, UMC (2017), *¿Qué logran nuestros estudiantes en Matemática? ECE 2016, 2.° de secundaria* | Censal, Perú | Ítems liberados con análisis de distractores | Señala la confusión área-perímetro y la falta de caracterización de figuras; no hallé porcentajes por opción |
| D'Amore y Fandiño Pinilla (2007), *Relime* 10(1), 39–68, Italia | Maestros y estudiantes de varias edades | Tareas y entrevistas sobre área y perímetro | La creencia "más área, más perímetro" y su resistencia; cualitativo |
| Hershkowitz (1987, 1989); Vinner y Hershkowitz (1980, 1983), Israel | Alumnos de 5.° a 8.° grado y maestros | Dibujar la altura sobre un lado marcado | Efecto prototipo; menos del 30 % en 8.° (cita de terceros) |
| Gutiérrez y Jaime (1999), *Journal of Mathematics Teacher Education* 2, 253–275, España | 190 futuros maestros de primaria | Dibujar alturas en triángulos no prototípicos, con y sin definición | Tipos de error y la imagen del concepto que los produce |
| Burger y Shaughnessy (1986), *JRME* 17(1), 31–48, Estados Unidos | 13 alumnos de 1.° a 12.° grado y un universitario de matemática | Entrevistas clínicas con triángulos y cuadriláteros | Niveles de Van Hiele; nivel 0 dominante hasta 8.° grado; rechazo de la inclusión de clases |
| Clements, Swaminathan, Hannibal y Sarama (1999), *JRME* 30(2), 192–212 | 97 niños de 3 a 6 años | Identificar figuras entre distractores | Prototipos de forma; útil para el diseño, no para postulantes |
| Ben-Chaim, Lappan y Houang (1985), *Educational Studies in Mathematics* 16(4), 389–409, Estados Unidos | Alumnos de 5.° a 8.° grado | Contar cubitos en dibujos de sólidos | Cuatro tipos de error; el más frecuente es contar caras visibles |
| Kospentaris, Spyrou y Lappas (2011), *Educational Studies in Mathematics* 77, 105–127, Grecia | 21 alumnos de 12.° grado y universitarios de matemática | Seis tareas de comparación y conservación de área, con entrevistas | La estimación visual engaña; triángulos de igual base y altura |
| Aravena, Gutiérrez y Jaime (2016), *Enseñanza de las Ciencias* 34(1), 107–128, Chile | Alumnos de 2.° medio de liceos vulnerables | Test de niveles de Van Hiele con ítems de semejanza | Ningún alumno mostró una adquisición mínima del nivel 4 (deducción formal) |
| Espinoza-Vergara y otros (2020), *Enseñanza de las Ciencias* 38(1), 5–26, Chile | Alumnos de secundaria | Problema de percepción visual resuelto con el ángulo inscrito | Usan el teorema casi solo en la semicircunferencia |

**Cautelas.** Ninguna muestra es de postulantes peruanos. Las cifras más fuertes (Bélgica, TIMSS) son de alumnos de 12 a 16 años, más jóvenes que el público de la UNI pero de la misma edad que 3.º a 5.º de secundaria, el público del lanzamiento en el colegio. La ilusión de linealidad tiene una ventaja: aparece en todas las edades y países estudiados, y se resiste a la enseñanza (Modestou y Gagatsis, 2007, la llaman obstáculo epistemológico). Es razonable esperarla también en Perú.

## Catálogo con respaldo

### Semejanza, escala, área y volumen

| # | Idea errónea | Lo correcto | Cómo aparece en un examen | Dato | Respaldo y fuente |
| --- | --- | --- | --- | --- | --- |
| GE1 | **Si el lado se multiplica por k, el área también se multiplica por k** (ilusión de linealidad). | El área se multiplica por k². | "Pintar una pared cuadrada de 2 m de lado lleva 3 h. ¿Cuánto lleva una de 6 m?" Responde 9 h (es 27 h). | Más del 90 % (12 años) y más del 80 % (16 años) dio la respuesta proporcional en el problema del granjero. El dibujo y el contexto realista ayudaron poco (De Bock y otros, 2002, *Mathematical Thinking and Learning* 4, 65–89). México: 16 de 17 en un grupo. | **Documentado.** Van Dooren y otros, capítulo de la KU Leuven (cifra vista en el resumen del buscador); De Bock, Verschaffel y Janssens (1998); Sánchez Sánchez (2016) |
| GE2 | **Si la arista se multiplica por k, el volumen se multiplica por k** (o por k²). | El volumen se multiplica por k³. | "Una maqueta a escala 1:10 usa 2 L de pintura en su superficie. ¿Cuánto usa el edificio?" o "un cubo de arista doble tiene ¿cuántas veces el volumen?" Responde 2 veces o 4 veces (son 8). | El informe de De Bock y otros en PME 28 (2004) describe una "gran mayoría" de alumnos de 12 a 16 años con esta creencia en área y volumen; no vi el porcentaje para volumen. | **Parcial.** Línea de De Bock y otros (2002–2007); Pavlin-Bernardić y Mateša (2012) |
| GE3 | **El modelo lineal se aplica aunque se avise.** Se mantiene si el problema trae dibujo, si se pide dibujar o si se presenta como "del mundo real". | Hay que preguntarse qué magnitud se mide (longitud, área o volumen) antes de hacer regla de tres. | Cualquier problema de semejanza. | En los estudios de presentación, las ayudas mejoran poco. En una intervención, las respuestas lineales indebidas bajaron a cerca del 18 % al terminar y volvieron a cerca del 30 % semanas después (De Bock y otros, informe ERIC ED501140). | **Parcial.** Cifras vistas en el resumen del buscador |

### Área y perímetro

| # | Idea errónea | Lo correcto | Cómo aparece en un examen | Dato | Respaldo y fuente |
| --- | --- | --- | --- | --- | --- |
| GE4 | **Se calcula o se cubre el borde en lugar de la región** (área y perímetro confundidos). | El área cuenta lo que cubre el interior; el perímetro mide el borde. | "¿Cuántas baldosas de 1 m² hacen falta para un patio de 3 m × 5 m?" Responde 16 (el perímetro) en vez de 15. | TIMSS 1999, 8.° grado: el 29 % (promedio internacional) eligió la opción que cubre solo el perímetro; acertó el 46 %. La ECE 2016 de Perú interpreta un distractor como "confundió área con perímetro". | **Documentado.** TIMSS 1999, informe de benchmarking, cap. 2; Minedu (2017), ECE 2016 |
| GE5 | **Más perímetro implica más área**, y al revés; si el perímetro no cambia, tampoco cambia el área. | Con el mismo perímetro puede haber áreas muy distintas (1 × 9 y 4 × 4 tienen perímetros 20 y 16, pero áreas 9 y 16). | "Se recorta una esquina de un rectángulo. ¿Qué pasa con el área y el perímetro?" Responde que bajan los dos. | "Alto porcentaje", incluso en universitarios, y la mayoría de los maestros entrevistados; sin cifra en lo que pude ver. | **Parcial.** D'Amore y Fandiño Pinilla (2007), *Relime* 10(1) |
| GE6 | **Dos triángulos que "se ven" distintos tienen áreas distintas**, aunque compartan base y altura (la estimación visual manda). | Igual base y misma altura dan igual área, sin importar la inclinación. | Triángulos entre dos paralelas con la misma base: "¿cuál tiene más área?" | 21 alumnos de alto rendimiento; las estimaciones visuales resultaron poco fiables. | **Parcial.** Kospentaris, Spyrou y Lappas (2011) |

### Triángulos, líneas notables y prototipos

| # | Idea errónea | Lo correcto | Cómo aparece en un examen | Dato | Respaldo y fuente |
| --- | --- | --- | --- | --- | --- |
| GE7 | **La altura siempre cae dentro del triángulo** y es "la línea vertical". En el obtusángulo se dibuja hasta el lado opuesto inclinada, o se toma un lado como altura. | La altura es perpendicular a la recta que contiene el lado; en el obtusángulo, dos alturas caen fuera. En el rectángulo, dos alturas son los catetos. | Área de un triángulo obtusángulo con base y "altura" dadas: el alumno usa el lado inclinado como altura. | 8.° grado, ya enseñado el tema: menos del 30 % dominaba el concepto (Hershkowitz, 1989). Más dificultad en rectángulos y obtusángulos que en acutángulos (Hershkowitz, 1987). En otro estudio con maestros (no pude fijar autor ni año), los errores se juntaron en los triángulos rectángulos (214) y obtusángulos (145). | **Documentado** (de segunda mano). Hershkowitz (1987, 1989); Vinner y Hershkowitz (1983); Gutiérrez y Jaime (1999) |
| GE8 | **La altura, la mediana y la bisectriz son la misma línea**: la altura cae en el punto medio y la bisectriz parte el lado opuesto por la mitad. | Solo coinciden en el triángulo isósceles (desde el vértice entre los lados iguales). La bisectriz divide el lado opuesto en la razón de los lados adyacentes. | Triángulo 6-8-10: "¿en qué segmentos divide la bisectriz del ángulo recto a la hipotenusa?" Responde 5 y 5 (son 30/7 y 40/7). | La imagen de la altura del alumno "coincide con la del triángulo isósceles" (descripción del efecto prototipo); sin porcentaje. | **Parcial.** Hershkowitz (1989), citado por terceros |
| GE9 | **Figura prototípica: un cuadrado girado 45° "es un rombo, no un cuadrado"**; un triángulo con un vértice abajo "está al revés". | La figura no cambia con la posición; la definen sus propiedades. | Figuras de examen rotadas a propósito: el alumno no reconoce el cuadrado o el triángulo rectángulo y no aplica la propiedad. | Documentado en niños de 3 a 6 años (Clements y otros, 1999); en secundaria, descrito sin cifra. | **Parcial.** Clements y otros (1999); Vinner y Hershkowitz (1980) |
| GE10 | **Un cuadrado no es un rectángulo** (no hay inclusión de clases), y las propiedades se leen del dibujo, no de la definición. | El cuadrado cumple la definición del rectángulo y la del rombo. | "¿Cuáles de estas figuras son paralelogramos?" El alumno excluye el cuadrado y el rombo. | Nivel 0 de Van Hiele dominante hasta 8.° grado en la muestra de entrevistas. En Chile, ningún alumno de liceos vulnerables llegó al nivel 4. | **Documentado** desde el 1 dic 2026 (Fujita y Jones, 2007: solo 20 de 158 futuros maestros acertaron; ver la actualización). Antes: parcial. Burger y Shaughnessy (1986); Aravena, Gutiérrez y Jaime (2016); Fischbein (1993) para el marco |
| GE11 | **Pitágoras mal aplicado**: se suma cuando la incógnita es un cateto, se aplica a triángulos que no son rectángulos, o se toma la hipotenusa como cateto. | c² = a² + b² solo en el triángulo rectángulo, con c opuesto al ángulo recto. | Hipotenusa 13 y cateto 5: responde √194 en vez de 12. | Un estudio en Bolema clasifica los errores de 10.° grado en conceptuales, de estrategia, de cálculo y de descuido. Entre ellos está "decir que un cateto mide lo mismo que la hipotenusa". No vi el porcentaje de cada error. | **Parcial.** "Examining the errors made by high school students while applying the Pythagorean Theorem", *Bolema* (SciELO Brasil) |

### Circunferencia

| # | Idea errónea | Lo correcto | Cómo aparece en un examen | Dato | Respaldo y fuente |
| --- | --- | --- | --- | --- | --- |
| GE12 | **El ángulo inscrito solo vale la mitad del arco cuando subtiende un diámetro** (el caso del ángulo recto). Fuera de ese caso no se usa. | Todo ángulo inscrito mide la mitad del arco que abarca, y todos los inscritos en el mismo arco son iguales. | Un punto que se mueve sobre la circunferencia: "¿cambia el ángulo?" | Descrito en alumnos de secundaria chilenos; sin porcentaje. | **Parcial.** Espinoza-Vergara y otros (2020) |

### Espacio

| # | Idea errónea | Lo correcto | Cómo aparece en un examen | Dato | Respaldo y fuente |
| --- | --- | --- | --- | --- | --- |
| GE13 | **Un sólido dibujado se cuenta como si fuera plano**: se cuentan las caras visibles o solo los cubitos visibles. | El volumen cuenta también los cubitos ocultos: largo × ancho × alto. | "¿Cuántos cubitos forman este bloque de 3 × 4 × 2?" Responde 26 (las caras visibles) en vez de 24. | Cuatro tipos de error (caras visibles con o sin duplicar, cubitos visibles con o sin duplicar). El más frecuente: contar caras. Menos del 50 % de alumnos de 5.° a 8.° grado resolvió estos problemas. | **Documentado.** Ben-Chaim, Lappan y Houang (1985), según dos fuentes que lo citan |
| GE14 | **El volumen de un prisma es la suma de las áreas de sus caras** (volumen y área total se confunden). | El volumen es área de la base × altura; el área total suma las caras. | Prisma de 2 × 3 × 4: responde 52 (el área total) en vez de 24. | Lo reportan los profesores entrevistados en un estudio australiano sobre el conocimiento docente del volumen del prisma; sin porcentaje. | **Parcial.** *Australian Mathematics Teacher* 74(1), 2018 (ERIC EJ1175356) |

**Lo que dicen las respuestas buenas.** Los niveles de Van Hiele explican la mitad del catálogo. GE7 a GE10 son errores del nivel 1 (visual): la figura se reconoce por su aspecto y la propiedad se lee del dibujo. Usiskin (1982) evaluó a unos 2700 alumnos de secundaria estadounidenses con un test de 25 ítems; Aravena y otros (2016) lo replicaron en Chile. La consecuencia para la plantilla: **toda figura de una escena debe poder girarse, estirarse y deformarse**, y las predicciones deben usar figuras no prototípicas (obtusángulos, cuadrados girados, alturas fuera).

## Lo que no tiene respaldo (todavía)

Errores frecuentes en problemas de academia para los que no encontré estudios con datos. Se tratan como **hipótesis**; el lanzamiento en el colegio dirá cuáles aparecen.

| # | Hipótesis | Ejemplo propio | Ligada a |
| --- | --- | --- | --- |
| GE15 | El ángulo inscrito se iguala al central, o se toma el doble en vez de la mitad. | Central de 100°: responde 100° o 200° para el inscrito (es 50°). | GE12 |
| GE16 | Ángulo entre dos secantes que se cortan fuera: se suman los arcos en vez de restarlos, o no se divide entre 2. Dentro: se restan en vez de sumarlos. | Arcos de 110° y 30°: el exterior es 40° (no 70° ni 80°); el interior es 70°. | GE15 |
| GE17 | Entre paralelas, se igualan ángulos que son suplementarios (conjugados internos) o se suplementan los alternos. Se asume que dos rectas son paralelas porque "se ven" paralelas. | Alternos internos 3x + 10 y 5x − 30: x = 20 (70°). Si los suma a 180°, da x = 25. | GE9, GE10 |
| GE18 | Relaciones métricas del triángulo rectángulo: la altura relativa a la hipotenusa como promedio de las proyecciones (no media geométrica); cateto² = m · n en vez de m · c. | Proyecciones 4 y 9: h = 6 (no 6,5); catetos 2√13 y 3√13. | GE11 |
| GE19 | Radio y diámetro se intercambian; se usa 2πr como área o πr² como longitud. Arco y sector sin la fracción del ángulo, o con el ángulo en grados sin dividir entre 360. | r = 6 y 60°: arco 2π, sector 6π. Con el diámetro: 4π y 24π. | GE4 (la misma confusión entre longitud y región) |
| GE20 | Falta el factor 1/3 en la pirámide y el cono. | Cono r = 3, h = 4: 12π (sin el 1/3, 36π). | GE13, GE14 |
| GE21 | Se usa la altura en lugar de la apotema de la pirámide o de la generatriz del cono para el área lateral. | Pirámide de base cuadrada 6 y altura 4: área lateral 60 (con la altura, 48). | GE7 (altura mal ubicada) |
| GE22 | Teorema de Thales y semejanza con lados mal emparejados (se empareja por posición en el dibujo, no por ángulo). | Triángulo con una paralela a la base: se usa la razón parte/parte donde va parte/todo. | GE1, GE9 |
| GE23 | Suma de ángulos interiores de un polígono como 180° · n, o diagonales como n(n − 1)/2. | Hexágono: 720° (no 1080°); 9 diagonales (no 15). | Sin respaldo |

## Propuesta para las plantillas

Las tres escenas siguen el principio de "predecir antes de ver" (`docs/fundacional.md`). Las opciones incorrectas llevan el código del error que representan.

### 1. La ampliadora (semejanza, área y volumen)

**Qué se ve.** Una figura (cuadrado, triángulo o círculo) con una manija en un vértice. Al arrastrarla, la figura crece desde un punto fijo (homotecia). Dentro, una cuadrícula de baldosas unitarias que se cuentan. En un segundo modo, un cubo o un cono hecho de cubitos o lleno de agua.

**Variables y colores.** k, la razón de semejanza, en naranja: es la manija y la etiqueta "×k" sobre un lado. El lado L en azul: el segmento. El área A en verde: las baldosas, que se cuentan con un contador. El volumen V en morado: los cubitos o el agua. La ecuación A' = k² · A se arma con los mismos colores.

**Predicciones.**

1. *Abonar un terreno cuadrado de 50 m de lado toma 2 horas. ¿Cuánto toma uno de 150 m?* a) 18 h (correcta); b) 6 h (GE1); c) 54 h (usa k³: sobrecorrige; hipótesis, cercana a GE2).
2. *El lado del triángulo se duplica. ¿Cuántas veces cabe el triángulo pequeño en el grande?* a) 4 (correcta); b) 2 (GE1); c) 3 (cuenta los triángulos de las esquinas sin el del centro; hipótesis).
3. *Un cubo de arista 2 cm se reemplaza por uno de 6 cm. ¿Cuántos cubitos de 2 cm caben?* a) 27 (correcta); b) 3 (GE2); c) 9 (GE2: usa k²); d) 19 (GE13: cuenta solo los cubitos visibles).
4. *Una maqueta a escala 1:50 necesita 3 cm² de vidrio por ventana. ¿Cuánto vidrio necesita una ventana real?* a) 7500 cm² (correcta); b) 150 cm² (GE1); c) 375 000 cm² (GE2).
5. *Un vaso cónico y uno cilíndrico tienen la misma base y la misma altura. ¿Cuántos conos llenan el cilindro?* a) 3 (correcta); b) 2 (hipótesis: "el cono es la mitad"); c) 1 (GE20). La escena vierte el agua tres veces.

**Explorador.** El deslizador de k va de 1/3 a 4 y hay tres contadores en vivo (lado, baldosas, cubitos). Con un interruptor se pasa de figura plana a sólido. Un botón "¿y si fuera lineal?" dibuja en gris la figura que tendría k veces el área, que se ve deformada y no semejante.

### 2. El triángulo que se estira (líneas notables y área)

**Qué se ve.** Un triángulo con el vértice A arrastrable; la base BC queda fija. Desde A salen tres cevianas: la altura, la mediana y la bisectriz. Se pueden prender y apagar por separado. Cuando el ángulo en B pasa de 90°, la altura sale del triángulo y se dibuja la prolongación de la base, punteada. Un modo "entre paralelas" restringe A a una recta paralela a BC.

**Variables y colores.** La base b, en azul (el segmento BC). La altura h, en rojo (la perpendicular, con su marca de ángulo recto). La mediana, en verde, con el punto medio marcado. La bisectriz, en amarillo, con los dos arcos iguales del ángulo. El área A = b · h / 2 aparece con b en azul y h en rojo.

**Predicciones.**

1. *Se arrastra A hasta que el ángulo en B es obtuso. ¿Dónde cae la altura desde A?* a) Fuera del triángulo, sobre la prolongación de BC (correcta); b) en el punto medio de BC (GE8); c) dentro, sobre BC, inclinada (GE7); d) en B (GE7: toma el lado AB como altura).
2. *A se mueve por la recta paralela a BC. ¿Qué pasa con el área?* a) No cambia (correcta); b) crece cuando el triángulo se "acuesta" (GE6); c) es mayor cuando el triángulo es isósceles (GE9).
3. *Triángulo B(0, 0), C(4, 0), A(−2, 3). ¿Cuál es su área?* a) 6 (correcta); b) 2√13 ≈ 7,2 (GE7: usa AB como altura); c) 6√5 ≈ 13,4 (GE7: usa AC como altura); d) 12 (olvida dividir entre 2; hipótesis).
4. *En el triángulo rectángulo 6-8-10, la bisectriz del ángulo recto corta la hipotenusa. ¿En qué segmentos?* a) 30/7 y 40/7 (correcta); b) 5 y 5 (GE8); c) 3,6 y 6,4 (los segmentos de la altura; GE8).
5. *En el mismo triángulo, ¿cuánto mide la altura relativa a la hipotenusa?* a) 4,8 (correcta); b) 5 (GE8: es la mediana); c) 7 (promedia los catetos; hipótesis cercana a GE18).

**Explorador.** Las tres cevianas prendidas, con sus longitudes en vivo. Al volver el triángulo isósceles, se ve que las tres coinciden, y solo entonces (GE8). Un botón "girar" rota todo el dibujo (GE9): las medidas no cambian.

### 3. El ángulo que no cambia (circunferencia)

**Qué se ve.** Una circunferencia con dos puntos fijos A y B que definen un arco, el centro O y un punto P arrastrable sobre la circunferencia. Se ven el ángulo central AOB y el inscrito APB. Un segundo modo pone dos secantes que se cortan en un punto Q arrastrable, dentro o fuera del círculo.

**Variables y colores.** El arco AB, en morado (se pinta el arco). El ángulo central, en azul (el sector desde O). El ángulo inscrito, en naranja (en P). En el modo de secantes, el arco lejano en morado y el cercano en rosado. La ecuación ∠P = arco/2 se muestra con los mismos colores.

**Predicciones.**

1. *El ángulo central mide 100°. ¿Cuánto mide el inscrito que abarca el mismo arco?* a) 50° (correcta); b) 100° (GE15); c) 200° (GE15, al revés).
2. *Se arrastra P por el arco mayor. ¿Qué pasa con el ángulo APB?* a) No cambia (correcta); b) crece al acercarse a A (GE12, hipótesis visual); c) solo vale la mitad del arco cuando AB es diámetro (GE12).
3. *Dos secantes desde un punto exterior abarcan arcos de 110° y 30°. ¿Cuánto mide el ángulo?* a) 40° (correcta); b) 70° (GE16: suma); c) 80° (GE16: no divide); d) 140° (GE16: suma sin dividir).
4. *Q se mete dentro del círculo, con los mismos arcos. ¿Cuánto mide ahora el ángulo?* a) 70° (correcta); b) 40° (GE16: resta, como afuera).
5. *Sector de 60° en un círculo de radio 6. ¿Cuál es la longitud del arco?* a) 2π (correcta); b) 4π (GE19: usa el diámetro); c) 6π (GE19: da el área del sector); d) 12π (GE19: olvida la fracción del ángulo).

**Explorador.** P se arrastra libre y una pequeña tabla registra ∠P en cada posición: siempre el mismo número. Cuando AB es diámetro, se resalta el caso de 90°.

## Casos de prueba propuestos

Los verifiqué con `fractions.Fraction` en Python (`python3 -I`; sympy no está instalado). Las raíces las reduje a la forma a√b con una función de enteros, y π lo traté como coeficiente simbólico. El triángulo del caso 10 lo comprobé con coordenadas: área por determinante y signo del producto escalar para el ángulo obtuso. La bisectriz del caso 13 la calculé con dos fórmulas (ab√2/(a + b) y l² = ab(1 − (c/(a + b))²)), que dieron el mismo valor.

| # | Plantilla | Entrada | Salida esperada (y la del error) |
| --- | --- | --- | --- |
| 1 | Circunferencia | Central de 100° | Inscrito de 50° (GE15: 100° o 200°) |
| 2 | Circunferencia | Arcos de 110° y 30° | Exterior 40°; interior 70° (GE16: 70°, 80°) |
| 3 | Ampliadora | k = 3; granjero de 8 h | Área ×9, volumen ×27, 72 h (GE1: 24 h) |
| 4 | Ampliadora | Rectángulos 1 × 9 y 4 × 4 | P = 20 y 16; A = 9 y 16: el de más perímetro tiene menos área (GE5) |
| 5 | Triángulo | Catetos 5 y 12; hipotenusa 13 y cateto 5 | Hipotenusa 13; cateto 12 (GE11: √194) |
| 6 | Triángulo | Proyecciones m = 4, n = 9 sobre la hipotenusa | h = 6; catetos 2√13 y 3√13; área 39 (GE18: h = 6,5) |
| 7 | Circunferencia | r = 6, sector de 60° | Arco 2π; sector 6π (GE19 con el diámetro: 4π y 24π) |
| 8 | Ampliadora (sólido) | Cono r = 3, h = 4 | V = 12π; generatriz 5; lateral 15π; total 24π (GE20: 36π) |
| 9 | Ampliadora (sólido) | Pirámide de base cuadrada 6, altura 4 | V = 48; apotema 5; lateral 60 (GE20: 144; GE21: lateral 48) |
| 10 | Triángulo | B(0, 0), C(4, 0), A(−2, 3) | Área 6; ángulo en B obtuso; pie de la altura en x = −2, fuera de BC (GE7: 2√13 o 6√5) |
| 11 | Paralelas | Alternos internos 3x + 10 y 5x − 30 | x = 20; 70° (GE17: x = 25, 85°) |
| 12 | Ampliadora (sólido) | Esfera r = 3; luego r = 6 | V = 36π; A = 36π; al duplicar r, A ×4 y V ×8 |
| 13 | Triángulo | Rectángulo 6-8-10 | Mediana a la hipotenusa 5; bisectriz del recto la divide en 30/7 y 40/7 y mide 24√2/7; altura 24/5 con proyecciones 18/5 y 32/5 (GE8: 5 y 5) |

## Huecos y siguientes pasos

- **Abrir los originales.** Todas las cifras de este informe vienen de resúmenes del buscador, porque la red de la sesión bloqueó las descargas. Antes de usar un porcentaje en pantalla o en el informe del colegio hay que leer: De Bock, Verschaffel y Janssens (1998); De Bock y otros (2002, *ESM* 50, 311–334, el estudio en profundidad); Van Dooren y otros (2008, *JRME* 39(3)); Hershkowitz (1989); Gutiérrez y Jaime (1999) (está en la página de Ángel Gutiérrez en uv.es); Ben-Chaim y otros (1985); y el informe de benchmarking de TIMSS 1999. Si Gerson permite uv.es, ERIC y SciELO en la red de la sesión, se completa en una tarde.
- **Datos peruanos.** Los informes para docentes de la ECE (2016, 2018, 2019) de la UMC del Minedu analizan ítems liberados de "forma, movimiento y localización". Algunos traen el porcentaje por opción; es la fuente más cercana al alumno del lanzamiento. No pude abrirlos.
- **En español, por leer:** D'Amore y Fandiño Pinilla (2007), con las cifras de área y perímetro; Sánchez Sánchez (2016, BUAP) y Sánchez y Caballero Juárez (Funes), sobre la ilusión de linealidad en México; Aravena, Gutiérrez y Jaime (2016), con los porcentajes por nivel en Chile; Espinoza-Vergara y otros (2020), sobre el ángulo inscrito.
- **Sin estudios:** ángulos entre paralelas, ángulos en la circunferencia (salvo GE12), relaciones métricas, el factor 1/3 y área lateral con apotema. Para estos conviene que el colegio responda primero preguntas abiertas y que los distractores salgan de esas respuestas.
- **Modestou y Gagatsis (2007)**, *Educational Psychology* 27(1), 75–92: la ilusión de linealidad como obstáculo epistemológico, con porcentajes por ítem que no vi.

## Triángulos (18 nov)

Códigos de `contenido/teoria/geometria/triangulos.js` (etapa 4, `docs/etapa4/propuesta-geometria.md`). **Todos son
hipótesis** sacadas del temario, de las preguntas de San Marcos clasificadas en la unidad y de la práctica de academia:
no tienen datos de alumnos y se confirman con la medición del piloto. Solo GE7 y GE8 (arriba) tienen respaldo; aquí se
parten para que dos opciones de una misma pregunta no lleven el mismo código.

| Código | Hipótesis | Dónde aparece |
| --- | --- | --- |
| GE-TRI4 | Un tercer ángulo chico «arregla» dos ángulos obtusos | Idea 1, predicción |
| GE-TRI5 | Los tres ángulos suman 360° (una vuelta) | Idea 1 |
| GE-TRI6 a GE-TRI8 | Resta de 180° uno solo de los dos ángulos; da la suma de los dos; clasifica con los dos que ve | Idea 1, «Ahora tú» |
| GE-TRI9 a GE-TRI12 | Llama rectángulo u obtusángulo a uno que no lo es; cree que falta un dato; reparte 180° en partes iguales | Idea 1 |
| GE-TRI13 a GE-TRI15, GE-TRI19 | Da el ángulo en vez de x, se queda en x, pasa mal los números al despejar, olvida juntar los números sueltos | Ideas 1 y 2 |
| GE-TRI16 a GE-TRI18 | En la mariposa: copia el ángulo de la misma posición, suma los cuatro, olvida el ángulo en O | Idea 1 |
| GE-EXT1 a GE-EXT3 | La vuelta del mototaxi suma 180° como los ángulos de adentro, 540° (180° por esquina) o «depende de la forma» | Idea 2, predicción |
| GE-EXT4 a GE-EXT7 | Da el interior del mismo vértice; resta de 180° un solo ángulo lejano; resta los dos lejanos; suma el exterior con un interior en vez de restar | Idea 2 |
| GE-EXT8, GE-EXT9 | Iguala a 180° la suma de los dos lejanos y el exterior; da uno de los interiores en vez del exterior | Idea 2, con x |
| GE-EXT10 a GE-EXT12 | En la punta de flecha suma solo dos ángulos, toma el de afuera (360° menos la suma) o suma B y C del triángulo grande | Idea 2, nivel examen |
| GE-EXT13 | Reparte 360° en tres giros iguales | Idea 2 |
| GE-ISO1 a GE-ISO3 | Toma el ángulo pegado al lado y no el de enfrente; supone el techo simétrico; cree que falta la altura del techo | Idea 3, predicción |
| GE-ISO4 a GE-ISO8 | No divide entre los dos ángulos de la base; iguala la punta con la base; resta de 90° sin partir; resta un solo ángulo de la base; da lo que suman los dos de la base | Idea 3 |
| GE-ISO9 a GE-ISO12 | Da x en vez del lado; iguala los lados que tocan a los ángulos iguales; da el tercer lado; invierte la relación lado mayor y ángulo mayor | Idea 3 |
| GE-ISO13 a GE-ISO15 | En la cadena AB = BD = DC: copia el ángulo de C en A, toma el ángulo de D que no es del triángulo ABD, duplica dos veces | Idea 3, nivel examen |
| GE-DT4 a GE-DT13 | Cuenta uno solo de los extremos; cruza máximo y mínimo; cree que el tercer lado no pasa del mayor; repite el lado corto del isósceles (4, 4 y 9); suma solo los dos lados dados; acepta las dos formas del isósceles; en la diagonal usa un solo triángulo o junta los dos rangos | Idea 4 |
| GE7-a, GE7-b | La altura cae dentro, inclinada; un lado hace de altura (las dos formas de GE7) | Idea 5, predicción |
| GE-LN1 a GE-LN3 | Llama altura o bisectriz a cualquier línea que sale de un vértice; llama mediatriz a la que forma 90° aunque salga de un vértice | Idea 5, reconocer por la marca |
| GE-LN4 a GE-LN13 | Cree que en el rectángulo o el acutángulo la altura cae fuera; copia el ángulo B en ∠BAH; da ∠ABH; parte el ángulo como bisectriz; usa A entero en ∠AFC; da ∠AFB; cree que la bisectriz forma 90°; no divide (B − C); promedia B y C; se queda en ∠BAH | Idea 5 |
| GE-BIS5-a, GE-BIS5-b | En E toma el ángulo A entero; cree que las dos bisectrices de C dan 90° en E | Idea 6, predicción |
| GE-BIS6 a GE-BIS13 | Suma 90° sin partir A; usa la regla de dos exteriores; no divide en la de dos exteriores; se queda en la suma de las mitades; usa B y C en vez de A; en el inverso olvida duplicar, da el suplemento o divide | Idea 6 |
| GE-EXT14, GE-EXT15 | En la antena (San Marcos 2024-I) da el ángulo del cable lejano con la antena, o copia su ángulo con el techo | Práctica `geo-triangulos`, idea 2, nivel examen |
| GE-ISO16 a GE-ISO18 | En la bisectriz con una paralela (el recíproco, San Marcos 2025-II): busca el isósceles en el triángulo de arriba (DE = AE), toma E como punto medio de AB, da el lado entero AB | Práctica `geo-triangulos`, idea 3, nivel examen |
| GE-DT14 a GE-DT16 | Da el menor valor del lado en vez de contar cuántos; en el punto interior (San Marcos 2026-I) olvida el límite de BC y usa solo PB + PC; redondea cada parte del perímetro por separado | Práctica `geo-triangulos`, idea 4 |
| GE-BIS14 | Interior con exterior: parte A entre cuatro (una mitad por cada bisectriz) | Práctica `geo-triangulos`, idea 6 |


## Congruencia (19 nov)

Códigos de las ideas 1 y 2 de `contenido/teoria/geometria/congruencia.js` (etapa 5, `docs/etapa5/propuesta-geometria.md`).
**Todos son hipótesis** sacadas del temario, de las 20 preguntas de San Marcos clasificadas en la unidad y de la práctica
de academia: no tienen datos de alumnos y se confirman con la medición del piloto. GE-CON1 a 3 y 6 a 15 ya estaban en
`rutinas/teoria-geometria.md`; los demás son nuevos. Las ideas 3 a 6 (fase 3, 19 nov) agregan GE-CON19 a GE-CON24 (los de la
propuesta) y GE-CON32 a GE-CON73; todos, también los de la práctica `geo-congruencia`, son hipótesis.

| Código | Hipótesis (lo que hace el alumno) | Dónde aparece |
| --- | --- | --- |
| GE-CON1 | Toma LLA por LAL: con dos lados y un ángulo cree que el triángulo ya está fijo, sin mirar dónde queda el ángulo | Idea 1, predicción y «Ahora tú» |
| GE-CON2 | Cree que el lado que gira no alcanza la recta (no lo compara con la distancia de B a ella) | Idea 1, predicción y «Ahora tú» |
| GE-CON3 | Confunde las siglas (ALA por LAL) o empareja por el orden alfabético de las letras | Ideas 1 y 2 |
| GE-CON4 | Cree que los ángulos solos fijan el tamaño (AAA como criterio): el «error objetivo» de la matriz, semejanza por congruencia | Idea 1, «Ahora tú» |
| GE-CON5 | Cree que con dos lados iguales ya basta | Idea 1, «Ahora tú» |
| GE-CON16 | Cree que salen muchos triángulos: no ve que la punta del lado que gira tiene que caer en la recta | Idea 1, predicción y «Ahora tú» |
| GE-CON17 | Empareja los lados por su posición en el dibujo (el de abajo con el de abajo); vecino de GE9 | Idea 2 |
| GE-CON18 | Cree que la congruencia no dice qué lado es cuál («no se sabe sin medir») | Idea 2 |
| GE-CON25 | No cuenta cuántos lados y cuántos ángulos se dan (elige LLL con dos lados y un ángulo) | Idea 1, «Ahora tú» |
| GE-CON26 | Desconfía de un criterio que sí se cumple («esos datos no bastan») | Idea 1, «Ahora tú» |
| GE-CON27 | Con dos lados dados, cree que cualquier ángulo igual completa el criterio | Idea 1, «Ahora tú» |
| GE-CON28 | Cree que LLA siempre da dos triángulos, mida lo que mida el lado que gira | Idea 1, «Ahora tú» |
| GE-CON29 | No cuenta el lado común ni los ángulos opuestos por el vértice como tercer dato | Idea 1, «Ahora tú» |
| GE-CON30, GE-CON31 | Da x y no la medida; suma las dos medidas iguales | Idea 1, «Ahora tú» |
| GE-CON19 | No mide en perpendicular: cree que la distancia a una recta depende de hacia dónde se mida | Idea 3, predicción |
| GE-CON20 | En la paralela por un punto medio, copia la medida (AM) en vez de partir el otro lado por la mitad | Idea 4 |
| GE-CON21 | Toma la base media (o la paralela) como un tercio, no como la mitad | Ideas 4 y 5 |
| GE-CON22 | Con la esquina más abierta que el recto, cree que la mediana crece | Idea 5, predicción |
| GE-CON23 | Cree que para comparar con la mitad de la hipotenusa hace falta el ángulo exacto | Idea 5, predicción |
| GE-CON24 | En el notable de 45° usa k√3, el cateto mayor del de 30° y 60° | Idea 6 |
| GE-CON32, GE-CON33 | Toma el lado que llega al ángulo, o el de otra pareja, en vez del de enfrente | Idea 2 |
| GE-CON34 | Da el suplemento (el vecino) del ángulo pedido | Ideas 2 a 4 |
| GE-CON35, GE-CON36 | Copia el ángulo dado en el vértice equivocado; parte un ángulo en dos sin motivo | Ideas 2, 3 y 5 |
| GE-CON37 a GE-CON40 | Perímetro con la mediatriz: suma también AC; toma P como punto medio de BC; olvida AB; toma PA como la mitad de AC | Idea 3 |
| GE-CON41 a GE-CON43 | Perpendicular a la bisectriz: da AD en vez de BD; parte BD en dos; da la mitad del ángulo de P | Idea 3 |
| GE-CON44 a GE-CON49 | Base media: la compara con una resta; da el lado entero; confunde cuál perímetro es el doble; da la primera base media en vez de la segunda; copia el ángulo C o el A en vez del B | Idea 4 |
| GE-CON50 a GE-CON52 | Mayor cateto entero: toma el valor límite (la hipotenusa); toma la mediana como tope | Idea 5, nivel examen (San Marcos 2023-II) |
| GE-CON53 a GE-CON58 | Mediana a la hipotenusa: un tercio (baricentro); el ángulo del otro extremo; cree que la mediana es bisectriz del recto; da el exterior en M; da el ángulo de M; da m∠B sin restar | Idea 5 |
| GE-CON59 a GE-CON62 | Notables: copia el cateto como hipotenusa; usa k√2 en el de 30° y 60°; confunde k con k√3; duplica desde el cateto mayor | Idea 6 |
| GE-CON63 a GE-CON65 | 37° y 53°: cambia 3k por 4k; da la hipotenusa; resta lados | Idea 6 |
| GE-CON66 a GE-CON69 | ¿Qué notable es?: elige otro notable, o «ninguno» | Idea 6 |
| GE-CON70 a GE-CON73 | El isósceles de 120° (da BH; suma AB y AC) y la altura que parte en dos notables (da solo HC; toma HC = BH) | Idea 6, nivel examen (San Marcos 2024-II) |

## Hipótesis de la Etapa 4 (sin estudio)

Índice (19 nov 2026) de los códigos de error que estrenó la Etapa 4 del plan de calidad (`docs/etapa4/decisiones.md`)
y que usan hoy su teoría y su práctica. **Ninguno tiene un estudio detrás**: son hipótesis de diseño, que salen del
temario, de la forma de las alternativas de examen y de academia o de aplicar mal la regla de la idea. Se confirman o
se descartan con lo que midan la app y el piloto; aquí no se les agrega ninguna cita. La lista sale del código (los
`error` de la teoría y los códigos de los generadores), y la descripción de cada uno está en la sección que dice la
última columna.

No entran en el índice: los que ya estaban en el catálogo de arriba (GE8); los que parten uno de esos códigos y
heredan su respaldo (GE7-a, GE7-b).

| Dónde se usan | Cuántos | Códigos | Descripción |
| --- | --- | --- | --- |
| «Triángulos y líneas notables», teoría (`contenido/teoria/geometria/triangulos.js`) | 82 | GE-ANG1, GE-BIS10, GE-BIS11, GE-BIS12, GE-BIS13, GE-BIS4, GE-BIS5-a, GE-BIS5-b, GE-BIS6, GE-BIS7, GE-BIS8, GE-BIS9, GE-DT1, GE-DT11, GE-DT12, GE-DT2, GE-DT3, GE-DT4, GE-DT5, GE-DT6, GE-DT7, GE-DT8, GE-DT9, GE-EXT1, GE-EXT10, GE-EXT11, GE-EXT12, GE-EXT13, GE-EXT2, GE-EXT3, GE-EXT4, GE-EXT5, GE-EXT6, GE-EXT7, GE-EXT8, GE-EXT9, GE-ISO1, GE-ISO10, GE-ISO11, GE-ISO12, GE-ISO13, GE-ISO14, GE-ISO15, GE-ISO2, GE-ISO3, GE-ISO4, GE-ISO5, GE-ISO6, GE-ISO7, GE-ISO8, GE-ISO9, GE-LN1, GE-LN10, GE-LN11, GE-LN12, GE-LN13, GE-LN2, GE-LN3, GE-LN4, GE-LN5, GE-LN6, GE-LN7, GE-LN8, GE-LN9, GE-RAZ1, GE-RAZ2, GE-TRI10, GE-TRI11, GE-TRI12, GE-TRI13, GE-TRI14, GE-TRI15, GE-TRI16, GE-TRI17, GE-TRI18, GE-TRI19, GE-TRI4, GE-TRI5, GE-TRI6, GE-TRI7, GE-TRI8, GE-TRI9 | «Triángulos (18 nov)» y la tabla de abajo |
| Práctica (`plantillas/geo-triangulos/generador.js`) | 85 | GE-BIS10, GE-BIS11, GE-BIS12, GE-BIS13, GE-BIS14, GE-BIS4, GE-BIS5-a, GE-BIS5-b, GE-BIS6, GE-BIS7, GE-BIS8, GE-BIS9, GE-DT11, GE-DT12, GE-DT14, GE-DT15, GE-DT16, GE-DT2, GE-DT3, GE-DT4, GE-DT5, GE-DT6, GE-DT7, GE-DT8, GE-DT9, GE-EXT10, GE-EXT11, GE-EXT12, GE-EXT13, GE-EXT14, GE-EXT15, GE-EXT2, GE-EXT4, GE-EXT5, GE-EXT6, GE-EXT7, GE-EXT8, GE-EXT9, GE-ISO1, GE-ISO10, GE-ISO11, GE-ISO12, GE-ISO13, GE-ISO14, GE-ISO15, GE-ISO16, GE-ISO17, GE-ISO18, GE-ISO3, GE-ISO4, GE-ISO5, GE-ISO6, GE-ISO7, GE-ISO8, GE-ISO9, GE-LN1, GE-LN10, GE-LN11, GE-LN12, GE-LN13, GE-LN2, GE-LN3, GE-LN4, GE-LN5, GE-LN6, GE-LN7, GE-LN8, GE-LN9, GE-RAZ1, GE-RAZ2, GE-TRI10, GE-TRI11, GE-TRI12, GE-TRI13, GE-TRI14, GE-TRI15, GE-TRI16, GE-TRI17, GE-TRI18, GE-TRI19, GE-TRI5, GE-TRI6, GE-TRI7, GE-TRI8, GE-TRI9 | «Triángulos (18 nov)» y la tabla de abajo |

Siete códigos que usan la teoría y la práctica de Triángulos no estaban descritos en este informe (los tres primeros
vienen de Segmentos y ángulos; los otros cuatro, de la propuesta de la unidad). Son hipótesis, como los demás:

| Código | Hipótesis (lo que hace el alumno) | Dónde aparece |
| --- | --- | --- |
| GE-ANG1 | Cree que un ángulo crece con el largo de sus lados o con el tamaño de la figura (una cartulina más grande tendría ángulos más grandes). Viene de Segmentos y ángulos, donde es el «error objetivo» de la matriz | Triángulos, idea 1, predicción |
| GE-RAZ1 | Con los ángulos en razón, da la otra parte de la razón: la medida de otro ángulo y no la del que se pide. Viene de Segmentos y ángulos | Triángulos, idea 1, «Ahora tú»; práctica `geo-triangulos` |
| GE-RAZ2 | Con los ángulos en razón, se queda en k (lo que vale una parte) y no lo multiplica por las partes del ángulo. Viene de Segmentos y ángulos | Triángulos, idea 1, «Ahora tú»; práctica `geo-triangulos` |
| GE-DT1 | Toma la suma de los dos lados como el único valor posible del tercero | Triángulos, idea 4, predicción |
| GE-DT2 | Olvida el límite de abajo: acepta cualquier tercer lado menor que la suma, aunque no pase de la diferencia | Triángulos, idea 4, predicción y «Ahora tú»; práctica `geo-triangulos` |
| GE-DT3 | Cuenta los extremos (la suma o la diferencia justas), donde los tres puntos quedan alineados y no hay triángulo. Es la trampa de la pregunta de San Marcos 2026-I clasificada en la unidad | Triángulos, idea 4, predicción y «Ahora tú»; práctica `geo-triangulos` |
| GE-BIS4 | Usa la regla de las dos bisectrices interiores (90° más la mitad de A) donde una es exterior, o la de una interior y una exterior (la mitad de A) donde las dos son interiores | Triángulos, idea 6, predicción y «Ahora tú»; práctica `geo-triangulos` |

## Fuentes

No pude leer ninguna completa; lo que digo de cada una viene de los resúmenes del buscador web (6 de noviembre de 2026), que citan el texto o las tablas.

- De Bock, D., Verschaffel, L. y Janssens, D. (1998). *The predominance of the linear model in secondary school students' solutions of word problems involving length and area of similar plane figures*. Educational Studies in Mathematics 35, 65–83. https://link.springer.com/article/10.1023/A:1003151011999
- De Bock, D., Verschaffel, L. y Janssens, D. (2002). *The effects of different problem presentations and formulations on the illusion of linearity in secondary school students*. Mathematical Thinking and Learning 4, 65–89.
- De Bock, D., Van Dooren, W., Janssens, D. y Verschaffel, L. (2002). *Improper use of linear reasoning: an in-depth study of the nature and the irresistibility of secondary school students' errors*. Educational Studies in Mathematics 50, 311–334. http://www.fisme.science.uu.nl/publicaties/literatuur/2002_debock_esm_lineariteit.pdf
- De Bock, D. y otros (2004). Informe breve en las actas de PME 28. https://emis.univie.ac.at/proceedings/PME28/SO/SO020_DeBock.pdf
- Van Dooren, W., De Bock, D., Janssens, D. y Verschaffel, L. (2008). *The linear imperative: an inventory and conceptual analysis of students' overuse of linearity*. Journal for Research in Mathematics Education 39(3). Resumen con el problema del granjero en https://ppw.kuleuven.be/onderwijskunde/documents/ch9vandoorenmorelessons
- Van Dooren, W. y otros. Intervención para remediar la ilusión de linealidad, ERIC ED501140. https://files.eric.ed.gov/fulltext/ED501140.pdf
- Modestou, M. y Gagatsis, A. (2007). *Students' improper proportional reasoning: a result of the epistemological obstacle of "linearity"*. Educational Psychology 27(1), 75–92. https://eric.ed.gov/?id=EJ763425
- Pavlin-Bernardić, N. y Mateša, B. (2012). *Illusion of linearity in area and volume problems*. Review of Psychology 19(2), 141–146. https://hrcak.srce.hr/file/147850
- Sánchez Sánchez, R. (2016). *La ilusión de la linealidad en problemas de área, volumen y con falta de autenticidad en alumnos de secundaria*. Tesis de maestría, BUAP. https://www.fcfm.buap.mx/posgrados/assets/docs/catalogo-tesis/mem/2016/RobertoSanchezSanchez.pdf
- D'Amore, B. y Fandiño Pinilla, M. I. (2007). *Relaciones entre área y perímetro: convicciones de maestros y de estudiantes*. Relime 10(1), 39–68. https://www.scielo.org.mx/scielo.php?pid=S1665-24362007000100003&script=sci_abstract
- IEA (2000). *TIMSS 1999 Benchmarking Report*, cap. 2–3. https://timssandpirls.bc.edu/timss1999b/mathbench_report/t99bmath_chap_2_3.html
- Minedu, UMC (2017). *¿Qué logran nuestros estudiantes en Matemática? Informe para docentes, ECE 2016, 2.° grado de secundaria*. http://umc.minedu.gob.pe/wp-content/uploads/2017/04/Informe-para-Docentes-Matem%C3%A1tica-ECE-2016-2.%C2%B0-grado-de-secundaria.pdf
- Hershkowitz, R. (1989). *Visualization in geometry: two sides of the coin*. Focus on Learning Problems in Mathematics 11(1). Hershkowitz, R. (1987), sobre la altura en 5.° a 8.° grado, y Vinner, S. y Hershkowitz, R. (1980, 1983), sobre la imagen del concepto, citados por las fuentes de abajo.
- Gutiérrez, A. y Jaime, A. (1999). *Preservice primary teachers' understanding of the concept of altitude of a triangle*. Journal of Mathematics Teacher Education 2, 253–275. https://www.uv.es/angel.gutierrez/archivos1/textospdf/GutJai99.pdf
- Burger, W. y Shaughnessy, J. M. (1986). *Characterizing the van Hiele levels of development in geometry*. Journal for Research in Mathematics Education 17(1), 31–48. https://eric.ed.gov/?id=EJ332027
- Usiskin, Z. (1982). *Van Hiele levels and achievement in secondary school geometry* (proyecto CDASSG). University of Chicago.
- Clements, D. H., Swaminathan, S., Hannibal, M. A. Z. y Sarama, J. (1999). *Young children's concepts of shape*. Journal for Research in Mathematics Education 30(2), 192–212. https://eric.ed.gov/?id=EJ582599
- Clements, D. H. y Battista, M. T. (1992). *Geometry and spatial reasoning*. En D. Grouws (ed.), *Handbook of Research on Mathematics Teaching and Learning*, NCTM. (Marco general; no lo consulté.)
- Fischbein, E. (1993). *The theory of figural concepts*. Educational Studies in Mathematics 24(2), 139–162.
- Ben-Chaim, D., Lappan, G. y Houang, R. T. (1985). *Visualizing rectangular solids made of small cubes: analyzing and effecting students' performance*. Educational Studies in Mathematics 16(4), 389–409.
- Kospentaris, G., Spyrou, P. y Lappas, D. (2011). *Exploring students' strategies in area conservation geometrical tasks*. Educational Studies in Mathematics 77, 105–127. https://link.springer.com/article/10.1007/s10649-011-9303-8
- Aravena, M., Gutiérrez, A. y Jaime, A. (2016). *Estudio de los niveles de razonamiento de Van Hiele en alumnos de centros de enseñanza vulnerables de educación media en Chile*. Enseñanza de las Ciencias 34(1), 107–128. https://ensciencias.uab.cat/article/download/v34-n1-aravena-gutierrez-jaime/1664-pdf-es/10725
- Espinoza-Vergara, J. y otros (2020). Artículo sobre el uso del teorema del ángulo inscrito en un problema de percepción visual. Enseñanza de las Ciencias 38(1), 5–26. https://ensciencias.uab.cat/article/download/v38-n1-espinoza-vergara-valenzuela/2418-pdf-es/18901
- *Examining the errors made by high school students while applying the Pythagorean Theorem*. Bolema (SciELO Brasil). https://www.scielo.br/j/bolema/a/wd97pKjzkcD66Nm6vSF9pwC/?format=pdf&lang=en
- *The nature of middle school mathematics teachers' pedagogical content knowledge: the case of the volume of prisms*. Australian Mathematics Teacher 74(1), 2018. https://files.eric.ed.gov/fulltext/EJ1175356.pdf

## Polígonos y cuadriláteros (19 nov)

Códigos de `contenido/teoria/geometria/poligonos-y-cuadrilateros.js` y de la práctica `geo-poligonos-cuadrilateros`
(etapa 6, `docs/etapa6/propuesta-geometria.md`). Salvo GE10 y GE23 (arriba, con respaldo parcial o sin él), **todos son
hipótesis** sacadas del temario, de las preguntas de San Marcos clasificadas en la unidad y de la práctica de academia;
se confirman con la medición del piloto. GE-POL1 a GE-POL5 y GE-TRP1 y GE-TRP2 ya estaban en `rutinas/teoria-geometria.md`.

| Código | Hipótesis (lo que hace el alumno) | Dónde aparece |
| --- | --- | --- |
| GE-POL1 | Usa la suma de los interiores donde van los exteriores, o al revés | Ideas 1 y 2 |
| GE-POL4, GE-POL5 | Cuenta cada diagonal dos veces; cuenta solo las de un vértice | Idea 3 |
| GE-POL6, GE-POL7 | Partiendo desde un punto de adentro, suma también los ángulos de ese punto; cree que la suma depende de dónde quede | Idea 1, predicción |
| GE-POL8, GE-POL9 | Reparte la suma en partes iguales sin que los ángulos lo sean; da el interior en vez del exterior (o al revés) | Ideas 1 y 2 |
| GE-POL10, GE-POL11 | Cuenta n − 1 triángulos; cuenta n − 3 (las diagonales) como triángulos | Idea 1 |
| GE-POL12, GE-POL13 | Da los triángulos (n − 2) como lados; al despejar, resta el 2 en vez de sumarlo | Idea 1 |
| GE-POL14, GE-POL15 | Con las bisectrices de C y D, da m∠A + m∠B sin partir; da la suma de las mitades o de C y D | Idea 1, nivel examen (San Marcos 2025-I) |
| GE-POL16 | Con dos polígonos, da los lados del mayor | Idea 1 |
| GE-POL17 a GE-POL21 | En el equiángulo: da la suma de todos; reparte 180° en vez de 360°; reparte entre n − 2; da el exterior como número de lados; divide el interior entre el exterior | Idea 2 |
| GE-POL22 | Con exteriores en x, olvida los números sueltos | Idea 2 |
| GE-POL23 a GE-POL25 | En el hexágono equiángulo: supone lados opuestos iguales; da el perímetro (o el lado) del triángulo grande; suma solo los lados dados | Idea 2, nivel examen (San Marcos 2026-II) |
| GE-POL26, GE-POL27 | Con el interior k veces el exterior, da las partes (k + 1); confunde lados con diagonales o duplica k | Ideas 2 y 3 |
| GE-POL28 a GE-POL32 | Quita un vecino de más o de menos; prueba lados vecinos; toma las diagonales de un vértice como lados; olvida sumar 3; da los lados del polígono con más lados | Idea 3 |
| GE-PC1 a GE-PC3 | Lleva al paralelogramo las diagonales del rectángulo (iguales) o del rombo (perpendiculares); cree que nada se conserva al inclinarlo | Idea 4, predicción |
| GE-PC4 | En el rombo inclinado, cree que las diagonales se cruzan con el ángulo de la esquina | Idea 5, predicción |
| GE-PC5 a GE-PC11 | Iguala vecinos o suplementa opuestos; supone ángulos rectos; suma solo dos o tres lados del perímetro; da la mitad de la diagonal; duplica dos veces | Ideas 4 y 5 |
| GE-PC12 a GE-PC14, GE-PC24 | Con la bisectriz de A: da BE (el isósceles) y no EC; cree que corta BC en su mitad; suma los lados; parte EC | Idea 4, nivel examen |
| GE-PC15, GE-PC16 | En el cuadrilátero de los puntos medios: suma un lado de cada clase; usa las diagonales enteras | Idea 4, nivel examen |
| GE-PC17, GE-PC18 | Nombra la figura con un nombre menos preciso, o con el de la propiedad que no tiene | Idea 5 (vecino de GE10) |
| GE-PC19 a GE-PC23 | Parte el ángulo que no es; da el vecino; da el ángulo en B del isósceles; da el de la diagonal (45°); resta de 360° | Idea 5 |
| GE-TRP1, GE-TRP2 | Da la mediana por el tramo PQ (o al revés); suma o resta las bases y no saca la mitad | Idea 6 |
| GE-TRP3 a GE-TRP10 | Da MP (mitad de la base menor); usa solo la base mayor; resta la base de la mediana sin duplicar; suma mediana y base; da la suma de las bases; da la base mayor; con tres paralelas da solo la del medio o la suma de las bases | Idea 6 (la de tres paralelas, San Marcos 2027-I) |

## Circunferencia (19 nov)

Códigos de `contenido/teoria/geometria/circunferencia.js` y de la práctica `geo-circunferencia` (etapa 7,
`docs/etapa7/propuesta-geometria.md`). Salvo GE11, GE12, GE15 y GE16 (arriba), **todos son hipótesis** sacadas del
temario, de las preguntas de San Marcos clasificadas en la unidad y de la práctica de academia; se confirman con la
medición del piloto.

| Código | Hipótesis (lo que hace el alumno) | Dónde aparece |
| --- | --- | --- |
| GE-CIR1 a GE-CIR3 | Cree que el ancho del agua crece en proporción a la altura; que crece sin tope; suma la subida al ancho (nunca pasa del diámetro) | Idea 1, predicción |
| GE-CIR4 a GE-CIR6 | Da media cuerda y no la duplica; resta radio y distancia sin Pitágoras (o los suma); da el diámetro por una cuerda que no pasa por el centro | Idea 1 |
| GE-CIR7 a GE-CIR9 | En la tubería: da media superficie (un cateto) como radio; da r − h, la distancia al centro; da el diámetro | Idea 1, nivel examen |
| GE-CIR10 a GE-CIR12 | En el isósceles de dos radios: no reparte lo que falta para 180°; da la mitad del central; pone en O el ángulo de la base | Idea 1 |
| GE-TAN1 a GE-TAN3 | Da PO (hasta el centro) por la tangente; cree que radio y tangente miden igual; da la mitad de PO | Idea 1 |
| GE-PIT1 | Cree que al cambiar la forma de la bandeja los tramos tangentes dejan de ser iguales | Idea 2, predicción |
| GE-PIT2 a GE-PIT5 | En Pitot: copia el lado de enfrente; suma lados vecinos; da la suma de los tres; parte AB + CD entre 2 | Idea 2 |
| GE-PIT6 a GE-PIT8 | En el triángulo con su inscrita: cree que el punto de contacto cae en la mitad del lado; da el tramo del otro vértice; no parte AB + BC − CA | Idea 2 |
| GE-PIT9, GE-PIT10 | Con las dos tangentes desde P: da una tangente por el perímetro; toma PO como tramo | Idea 2, nivel examen |
| GE-PIT11 a GE-PIT13 | En el trapecio circunscrito: no parte la suma de las bases; resta las bases; da la altura (el diámetro) o un cateto; toma la base menor como diámetro | Idea 2 |
| GE-PON1 a GE-PON6 | En el triángulo rectángulo: da la mitad de la hipotenusa (la circunscrita); da 2r; da la altura sobre la hipotenusa; suma la hipotenusa; divide el área entre el perímetro y no entre el semiperímetro (ya no se usa: pedía una fórmula que la unidad no da); parte 2r dos veces | Idea 2 |
| GE-POS1 a GE-POS4 | Solo mira la suma de los radios; usa los radios como límites; incluye los extremos (ahí se tocan); nombra mal la posición | Idea 3 |
| GE-POS5 a GE-POS9 | Resta los radios por fuera (o suma por dentro); duplica d; da solo un radio; despeja con el signo cambiado; parte d en dos como si los radios fueran iguales | Idea 3 |
| GE-POS10, GE-POS11 | En las tres monedas: da el radio de la del medio; da la suma de los tres radios (o su doble) | Idea 3, nivel examen |
| GE-POS12, GE-POS13 | En la faja de dos poleas: toma la distancia entre centros como el tramo recto; suma los radios donde se restan | Idea 3 |
| GE-INS1 a GE-INS4 | Cree que la tangente forma 90° con la cuerda; resta el inscrito de 180°; da el ángulo del otro lado de la cuerda; desde el arco menor, toma el arco menor | Idea 4 |
| GE-INS5 a GE-INS8 | Con un diámetro: no resta el recto; iguala los otros dos ángulos; da los 90° de C; reparte como si fuera isósceles | Idea 4 |
| GE-ANG1 a GE-ANG7 | Da el vecino del ángulo interior; iguala el ángulo entre tangentes al arco cercano; resta un arco del ángulo y no de su doble; olvida restar el arco dado; iguala arcos de ángulos opuestos; despeja mal el cercano; usa la mitad del cercano como si Q estuviera en la circunferencia | Idea 5 |
| GE-CIC1 a GE-CIC3 | Resta de 180° el ángulo que no es el opuesto; cree que la suma sigue en 180° con D dentro; cree que baja | Idea 6 (predicción, D dentro) |
| GE-CIC4 a GE-CIC10 | Iguala los opuestos (como en el paralelogramo); resta de 360°; da x y no el ángulo; cree que todo cuadrilátero es inscriptible; pide 90°; cree que faltan B y D; da m∠C en vez del ángulo de afuera | Idea 6 |

## Proporcionalidad y semejanza (19 nov)

Códigos de `contenido/teoria/geometria/proporcionalidad-y-semejanza.js` y de la práctica `geo-semejanza` (etapa 8,
`docs/etapa8/propuesta-geometria.md`). Salvo GE1, GE2, GE8 y GE22 (arriba), **todos son hipótesis** sacadas del temario,
de las preguntas de San Marcos clasificadas en la unidad y de la práctica de academia; se confirman con la medición del
piloto. Los de la bisectriz van con el prefijo GE-PIE (pie de la bisectriz) porque GE-BIS ya es de Triángulos.

| Código | Hipótesis (lo que hace el alumno) | Dónde aparece |
| --- | --- | --- |
| GE-THA1 a GE-THA3 | Suma la diferencia de los tramos (crecen igual); copia el tramo de la otra secante; cree que basta con que M y N estén en los lados | Idea 1 (Thales), predicción y ejemplos |
| GE-THA4, GE-THA5 | Reparte el total por la mitad y no en la razón; reparte bien y da el otro tramo (o el total) | Idea 1; prueba del curso (ps-01) |
| GE-THA6, GE-THA7 | Resuelve x y no arma el lado pedido; cree que faltan datos en el recíproco | Idea 1 |
| GE-PIE1 a GE-PIE3 | Empareja cada tramo con el lado de enfrente (da el otro tramo); suma la diferencia; da una sola parte del reparto | Idea 2 (bisectriz); prueba del curso (ps-02) |
| GE-PIE4, GE-PIE5 | Divide BC entre un lado en vez de repartirlo; halla AC y no suma el perímetro | Idea 2 |
| GE-PIE6, GE-PIE7 | Con la bisectriz exterior: da el tramo de la interior; da BE entero en vez de CE | Idea 2 |
| GE-SEM1 a GE-SEM3 | Suma la diferencia (todo crece igual); cree que el poste mide lo que su sombra, o da el piso; da k y no multiplica | Idea 3 (semejanza), predicción |
| GE-SEM4, GE-SEM5 | Cree que los semejantes miden igual; da la mitad de la base sin punto medio | Idea 3 |
| GE-SEM6, GE-SEM7 | Pide los ángulos cuando LLL alcanza; usa el piso entero en el espejo | Idea 3 |
| GE-HOM1 a GE-HOM3 | En los triángulos encajados: iguala AD y AE; resta en el lado equivocado; da el puntal por el tramo del piso (o al revés) | Idea 4 (encajados) |
| GE-HOM4, GE-HOM5 | Promedia AD y AC en vez de AB · AB = AD · AC; no saca la raíz | Idea 4 |
| GE-ARE1 a GE-ARE4 | Cree que un cerco paralelo parte el área por la mitad; toma k² como 2k; suma k² al área; saca la raíz como mitad | Idea 5 (área y escala) |
| GE-ARE5, GE-ARE6 | Usa la raíz de un área como lado; hace bien la cuenta y da la otra parte (o el área por el perímetro) | Idea 5 |
| GE-ARE7, GE-ARE8 | Multiplica el perímetro por k²; suma las áreas de las tres esquinas sin sumar sus raíces | Idea 5 |
| GE-CEV1, GE-CEV2 | En Menelao reparte CA como si E estuviera adentro; usa −1 con largos sin signo | Idea 6 (Ceva y Menelao) |
| GE-CEV3 a GE-CEV6 | Escribe una razón al revés; suma tramos en vez de multiplicar razones; supone CE = EA (o da CA); olvida una de las tres razones | Idea 6 |
| GE-CEV7, GE-CEV8 | Da CE donde se pide EA; con E fuera, suma o resta CA del lado que no es | Idea 6 |

## Puntos notables (26 nov)

Códigos de `contenido/teoria/geometria/puntos-notables.js` y de la práctica `geo-puntos-notables` (etapa 9,
`docs/etapa9/propuesta-geometria.md`). La investigación de la etapa 9 (`docs/investigacion/etapa9/geometria.puntos-notables.md`,
§3) documenta dos errores en estudios originales, sin medir en postulantes peruanos: **D-EXT** (cambia una altura exterior
por una interior; Gutiérrez y Jaime, 1996) y **D-COIN** (cree que los cuatro centros coinciden en todo isósceles; Smith,
2017). **Todos los demás son hipótesis** sacadas del temario, de las preguntas de San Marcos clasificadas en la unidad y de
la práctica de academia; se confirman con la medición del piloto.

| Código | Hipótesis (lo que hace el alumno) | Dónde aparece |
| --- | --- | --- |
| GE-PN2 a GE-PN8 | Pone G en la mitad de la mediana; invierte el 2 : 1; parte en 3 : 1; da la mediana entera o AG sin GM; reparte las áreas en mitades o cuartos; toma dos tercios de la hipotenusa; da x en vez del tramo | Idea 1 (baricentro); prueba del curso (pn-01) |
| GE-CC1 a GE-CC10 | Da el diámetro como R; promedia catetos; usa tercios; copia el inscrito como central; usa la relación de otro centro; da OBC por BOC; pone O dentro o en el punto medio del lado mayor sin ángulo recto; cree que O puede estar en un vértice o que no existe | Idea 2 (circuncentro) |
| GE-IN1 a GE-IN8 | Cree que la inscrita toca en el punto medio; resta un lado vecino; da s entero; usa el perímetro en S = r · s; da el circunradio; olvida el ÷ 2 del área; suma tangentes de otro lado; da la altura o media base | Idea 3 (incentro); prueba del curso (pn-02) |
| GE-OR1 a GE-OR10 | Copia A como BHC; usa la relación de otro centro; da el complemento o el suplemento equivocado; toma BH por bisectriz; pone H dentro o en el vértice obtuso; suma cuadrados en Pitágoras; pasa mal de BHC a BIC | Idea 4 (ortocentro), con D-EXT en la predicción |
| GE-EX1 a GE-EX9 | Usa s − a (inscrita) por s; da el perímetro; da BT por AT; usa 90° + A/2 o A/2; resta A entero; no pasa de BIC a BEC; cuenta 2, 6 o infinitas circunferencias | Idea 5 (excentro) |
| GE-EU1 a GE-EU9 | Pone G en la mitad de OH; invierte el 1 : 2; da OH por un tramo; parte en cuartos; da R como radio de nueve puntos; usa tercios; elige el centro por el nombre; toma la hipotenusa por OH; cambia H u O por I en la recta de Euler | Idea 6 (Euler), con D-COIN en la predicción |

## Actualización 1 dic 2026 (encargo 3, geometría)

Fuente: `docs/investigacion/encargo-3/B-errores-geometria.md` (fichas BG01 a BG19, y BT19 del informe de trigonometría).
Niveles: **D** texto primario leído (D-espejo: copia del artículo), **I** interpretación oficial de respuestas, **T**
transferencia propuesta por el informe, sin estudio directo. Criterio para el respaldo: **documentado** solo si la ficha
es D, el error es el mismo y trae una frecuencia; **parcial** si es D sin frecuencia o la transferencia es acotada; las
fichas T de este informe conservan su etiqueta (lo pide el propio informe). Ninguna población es de postulantes
peruanos: las cifras son de esa tarea y esa muestra, no una prevalencia.

### Códigos con fuente nueva

| Código | Error | Fuente nueva (ficha) | Nivel | Población y porcentaje | Respaldo que quedó |
| --- | --- | --- | --- | --- | --- |
| GE10 | El cuadrado no es rectángulo; no hay inclusión de clases | Fujita y Jones (2007), *Research in Mathematics Education* 9 (BG04; también BG05) | D-espejo | Escocia, futuros maestros. Q1b: solo 20 de 158 acertaron (el resto no da una causa única). Q3: 76 de 105 dijeron que un paralelogramo no se puede inscribir en una circunferencia | **Parcial → documentado** (generador `geo-poligonos-cuadrilateros`; ese generador hoy no lo usa) |
| GE-SEG-diferencia | Toma la diferencia de dos tramos como si fuera uno de ellos (escribe 2 donde va x − 2) | Taamneh, Díez-Palomar y Mallart-Solaz (2025), *Bolema* 39 (BG01) | D | Emiratos Árabes Unidos, 67 alumnos de 10.º; sin porcentaje | **Hipótesis → parcial** (solo teoría: Segmentos y ángulos, la fuga entre dos sensores) |
| GE7, GE7-a, D-EXT | La altura solo puede caer dentro; se cambia la base para trazarla dentro | Gutiérrez y Jaime (1999), *JMTE* 2, figura 8 (BG02), ahora leído; Krajcevski y Sears (2019), *IJMTL* 20(1) (BT19): solo se reconoce como altura el segmento vertical | D | España, 190 futuros maestros (159 respuestas analizadas); EE. UU., 16 futuros profesores; sin porcentaje | Documentado, sin cambio. GE7-b (un lado hace de altura) no lo cubren estas fichas: sigue con el respaldo heredado de GE7 |
| GE8 | La altura cae en el punto medio (altura y mediana confundidas) | Gutiérrez y Jaime (1999), códigos 3, figura 6 (BG07) | D | España, futuros maestros; sin porcentaje | Parcial, sin cambio: el código cubre también la bisectriz que parte el lado a la mitad, que la ficha no documenta. No prueba que se llame «baricentro» al ortocentro |
| GE11 | Pitágoras en un triángulo que no es rectángulo (como condición para que existan tres lados) | Taamneh, Díez-Palomar y Mallart-Solaz (2025), *Bolema* 39, figura 2 (BG08); es el mismo artículo que ya se citaba sin autores | D | Emiratos Árabes Unidos, 67 de 10.º; sin porcentaje | Parcial, sin cambio (la ficha cubre una sola de sus formas). Cuidado: la explicación de la figura 5 del artículo invierte la desigualdad del obtusángulo |
| GE1 | Área por k en vez de k² | De Bock y otros (2002), *ESM* 50, 311–334 (BG06), ahora leído | D | Bélgica, 20 alumnos de 12–13 años y 20 de 15–16: 38 de 40 dieron al principio la respuesta lineal en la tarea de ampliación | Documentado, sin cambio |
| GE4 | Da el perímetro donde se pide el área | Minedu (2017), ECE 2016, pp. 26–27 (BG12) | I | Perú, 2.º de secundaria; sin porcentaje de esa causa | Documentado, sin cambio (la cifra sigue siendo la de TIMSS; la ECE solo interpreta el distractor) |
| GE13 | Cuenta caras visibles como cubitos; omite los cubitos de adentro | Battista y Clements (1995), PME-NA 17, cajas A y B (BG16, BG17) | D | EE. UU., una pareja de 5.º; seguimiento cualitativo | Documentado, sin cambio (la cifra de Ben-Chaim sigue de segunda mano) |
| GE6 | Decide el área por cómo se ve el dibujo | Krajcevski y Sears (2019) (BT19): «no se pueden comparar porque no aparecen las alturas» | D | EE. UU., 16 futuros profesores; sin porcentaje | Parcial, sin cambio |
| GE1 en círculos, GE2, GE-POLI3 | Área del círculo que crece como el radio (BG13); volumen por k (BG18); arista común contada dos veces (BG15) | Solo transferencias de BG06 y BG16 | T | — | Sin cambio (GE1 y GE2, por su propia fuente; GE-POLI3, hipótesis). No presentar estas opciones como respuestas observadas en círculos, cilindros o poliedros |

### Contradicciones corregidas

- **GE15 y GE16** (ángulo inscrito igualado al central; ángulos de secantes) figuraban como parcial, sin fuente, en
  `plantillas/geo-circunferencia/generador.js`, pero este informe los pone en «Lo que no tiene respaldo». Vuelven a
  hipótesis. GE11 y GE12 siguen parcial y ahora llevan este informe como fuente.
- **GE22** (Thales con lados mal emparejados) era parcial en `plantillas/geo-semejanza/generador.js` y **GE23** (180° · n)
  era parcial en `plantillas/geo-poligonos-cuadrilateros/generador.js`; los dos están en la lista sin respaldo. Vuelven a
  hipótesis.
- **GE13 usado por GE14.** En la teoría, 13 opciones de `prisma-y-piramide.js` (3) y `solidos-de-revolucion.js` (10) llevan
  GE13 (documentado: contar caras visibles) para confundir área lateral o total con volumen, que es GE14 (parcial). Eso
  infla el respaldo de esas opciones. No lo cambié (regla del encargo: en la teoría solo fuentes y comentarios); **Gerson
  decide** si se recodifican como GE14.

### Errores documentados sin código todavía

| Ficha | Error | Fuente y frecuencia | Dónde encajaría |
| --- | --- | --- | --- |
| BG03 | Pasa la congruencia de dos triángulos a figuras inscritas en ellos sin revisar las correspondencias | Krajcevski y Sears (2019): 12 de 16 eligieron áreas iguales, con justificaciones distintas | Congruencia, idea 2 (partes correspondientes), en la predicción o en un ejemplo |
| BG05 | Cree que ningún paralelogramo se puede inscribir en una circunferencia (olvida el rectángulo) | Fujita y Jones (2007): 76 de 105 | Circunferencia, idea 6 (cuadrilátero inscrito); su causa es GE10, así que la opción podría llevar ese código |
| BG09 | Define el cuadrado solo por sus lados iguales y acepta un rombo como cuadrado | Fujita y Jones (2007): 80 de las 98 definiciones incorrectas omitieron los ángulos | Polígonos y cuadriláteros, idea 5 (rectángulo, rombo y cuadrado), o Polígonos regulares, idea 1 (equilátero no basta). GE-PC-solo-rectos es la omisión contraria y sigue como hipótesis |
| BG10 | Refleja en una recta cuando se pide la simetría respecto de un punto | Moravcová y otros (2021), *ERIES* 14(1), tabla 6; República Checa, unos 1500 participantes de varios niveles; sin porcentaje conjunto | Simetría, idea 2 (simetría central). GE-SIM2 hace la confusión al revés y sigue como hipótesis |
| BG11 | Reconoce un solo eje de simetría en un segmento (la mediatriz) y no la recta que lo contiene | Moravcová y otros (2021); sin porcentaje único | Simetría, idea 1 (el eje es la mediatriz) |
| BG14 | Toma el ángulo que se ve en el desarrollo plano como el del cubo armado (90° donde vale 60°) | Kondo y otros (2013), PME 37; 28 alumnos de 7.º; sin porcentaje | Geometría del espacio, idea 6 (triedro), o Poliedros, idea 1 |
| BG19 | Escribe y = mx para una recta que no pasa por el origen | Birgin (2012), *Bolema* 26(42A); Turquía, 115 alumnos de 8.º; sin porcentaje | Geometría analítica, idea 2 (pendiente y recta) |

Vacíos que el informe confirma: Poncelet y Pitot, Menelao y Ceva, recta de Euler, Stewart, Ptolomeo, sección áurea,
troncos, Pappus-Guldin, cónicas y series de figuras siguen sin estudio; sus códigos quedan como hipótesis.

### Mesa (1 dic, delegado): recodificado GE13 → GE14 y código nuevo GE-REV6

La mesa decidió recodificar las opciones de «GE13 usado por GE14» (arriba). Se revisó cada una:

- **9 opciones pasan de GE13 a GE14** porque el error es de verdad área contra volumen (da un área donde se pide un
  volumen, o al revés): `prisma-y-piramide.js` (3: cubo o prisma, paralelepípedo, pirámide) y `solidos-de-revolucion.js`
  (6: cilindro, cono, área y volumen de la esfera, casquete, toro). Quedan con el respaldo de GE14 (parcial).
- **2 opciones pasan de GE13 a GE-REV6** (hipótesis nueva), porque no son área contra volumen ni conteo de caras: en
  Pappus-Guldin, el alumno da el área de la región que gira como si fuera el volumen y no la multiplica por el recorrido
  del centro (`solidos-de-revolucion.js`, predicción del cuadrado que da 4π y la práctica del rectángulo).

| Código | Error | Corrección | Respaldo |
| --- | --- | --- | --- |
| GE-REV6 | Pappus-Guldin a medias: da el área de la región que gira como volumen del sólido, sin multiplicarla por el recorrido 2πd de su centro | El volumen es área por recorrido del centroide: V = A · 2πd | **Hipótesis.** Sin estudio (Pappus-Guldin está entre los vacíos de arriba); se confirma con la medición del piloto |

GE13 (contar caras o cubitos visibles) ya no aparece en la teoría de estas dos unidades.

También en el banco de la prueba (`catalogo/pruebas/geometria.json`), GE22 baja de parcial a hipótesis (Mesa, 1 dic, delegado).

## Mesa er-rehacer (1 dic 2026): distractores con errores reales, geometría

Tarjeta `er-rehacer` del delegado de Gerson (`docs/etapa9/delegado-mesa.md`): se cambiaron solo distractores (texto,
código y `siFuera`); ninguna respuesta correcta ni enunciado. Fichas del informe `encargo-3/B-errores-geometria.md`.
Ninguna población es de postulantes peruanos; las cifras son de esa tarea y esa muestra.

### Códigos nuevos

| Código | Error | Corrección | Fuente y nivel | Población y porcentaje | Respaldo |
| --- | --- | --- | --- | --- | --- |
| GE-PC-solo-lados | Define el cuadrado solo por sus lados iguales: acepta como cuadrado un rombo que no tiene ángulos rectos | El cuadrado pide cuatro lados iguales **y** cuatro ángulos rectos | Fujita y Jones (2007), *Research in Mathematics Education* 9, Q2 (BG09). D-espejo | Escocia, futuros maestros: 80 de las 98 definiciones incorrectas omitieron los ángulos | **Parcial.** La cifra mide definiciones escritas, no la tarea de nombrar un rombo; por eso no sube a documentado. GE-PC-solo-rectos es la omisión contraria y sigue como hipótesis |
| GE-SIM-axial-por-central | Se pide la simetría respecto de un punto O y refleja en una recta que pasa por O (cambia una sola coordenada) | Respecto de O cambian las dos: P′ = 2O − P, y O es el punto medio de PP′ | Moravcová y otros (2021), *ERIES* 14(1), tabla 6 (BG10). D | República Checa, unos 1500 participantes de varios niveles; sin porcentaje conjunto | **Parcial.** GE-SIM2 (la confusión al revés) sigue como hipótesis |
| GE-AN-sin-ordenada | Escribe la recta como y = mx (con la pendiente bien) aunque no pase por el origen | Reemplazar el punto dado para hallar el término independiente | Birgin (2012), *Bolema* 26(42A), Q7, figura 1c (BG19). D | Turquía, 115 alumnos de 8.º; sin porcentaje | **Parcial** |

### Dónde quedaron

| Unidad | Lugar | Antes | Después |
| --- | --- | --- | --- |
| `poligonos-y-cuadrilateros`, idea 5 | «En el mundo» (la hoja doblada) | «Sus diagonales se cortan en su punto medio» (GE-PC-medio, hipótesis) | «Al cortar la tira dejó de ser rectángulo y pasó a ser cuadrado» (**GE10**, BG04) |
| `poligonos-y-cuadrilateros`, idea 5 | «Ahora tú», el nombre más preciso: cuatro lados de 6 cm y un ángulo de 50° | «cuadrado» con GE-PC18 | «cuadrado» con **GE-PC-solo-lados** (BG09) y su `siFuera` |
| `poligonos-y-cuadrilateros`, idea 5 | «Ahora tú», el nombre más preciso, cuando la respuesta es «cuadrado» | «rectángulo» y «rombo» con GE10 | Con **GE-PC17** (nombre menos preciso). Corrección de código: quien cree que el cuadrado no es rectángulo no responde «rectángulo» ante un cuadrado, así que GE10 inflaba esas opciones |
| `circunferencia`, idea 6 | «Ahora tú», ¿se puede inscribir?, cuando sale m∠A = m∠C = 90° | «No: A y C no son iguales» (GE-CIC4), que era falso al leerlo | «No: parece un rectángulo, y un paralelogramo no cabe» (**GE10**, BG05: 76 de 105). Solo en ese caso; en los demás sigue GE-CIC4 |
| `simetria`, idea 2 | «Ahora tú», simétrico de P respecto de O | «O − P» (GE-SIM4, hipótesis) | El reflejo en la recta vertical (u horizontal) que pasa por O (**GE-SIM-axial-por-central**, BG10) |
| `geometria-analitica` | Generador `geo-analitica`, recta paralela o perpendicular por V₁ | CO18 (paralela) o GA-perpendicular-por-paralela (perpendicular) entraban como cuarto distractor | **GE-AN-sin-ordenada** (BG19), con `respaldo: 'parcial'`; los otros quedan de reserva |

### Lo que no encajó (no se forzó)

- **BG09 en `poligonos-regulares`, idea 1.** Sus preguntas son de cuentas (ángulo central, apotema, área); ninguna pide
  decidir si una figura es regular. El tema está en la tarjeta de «Lee» (el rombo no es regular). Haría falta una pregunta
  nueva.
- **BG03 en `congruencia`, idea 2.** El error documentado necesita dos figuras congruentes con figuras interiores puestas
  de otro modo (los cuadrados inscritos de Krajcevski y Sears, 12 de 16). Ninguna pregunta de la idea, ni del generador
  `geo-congruencia`, trae figuras interiores; las opciones vecinas (GE-CON17, posición en el dibujo) no son ese error.
- **BG11 en `simetria`, idea 1.** La idea pregunta por el simétrico de un punto; ninguna pregunta cuenta los ejes de un
  segmento. Haría falta una pregunta nueva.
- **BG19 en la teoría de `geometria-analitica`, idea 2.** La idea solo pide pendientes, no la ecuación; por eso fue al
  generador de la unidad.

## Mesa er-nuevas (1 dic 2026): «Ahora tú» nuevos con errores reales, geometría

Tarjeta `er-nuevas` del delegado de Gerson (`docs/etapa9/delegado-mesa.md`): un «Ahora tú» nuevo en la idea que enseña el concepto, como un tipo más de su generador; sin Predice nueva. Ninguno de los tres estaba en una escena o generador de práctica (`grep` en `plantillas/`). Ninguna población es de postulantes peruanos.

### Códigos nuevos

| Código | Error | Corrección | Fuente y nivel | Población y porcentaje | Respaldo |
| --- | --- | --- | --- | --- | --- |
| GE-CON74 | Pasa la congruencia de dos triángulos a lo que se traza adentro sin revisar las parejas: «cualquier segmento interior mide igual, porque los triángulos son congruentes» | Solo miden igual las partes correspondientes: el segmento de un vértice va con el de su pareja | Krajcevski y Sears (2019), *IJMTL* 20(1), problema 2 (BG03). D | EE. UU., 16 futuros profesores: 12 de 16 dieron por iguales las áreas de cuadrados inscritos puestos de otro modo, con justificaciones distintas | **Parcial.** Transferencia: el estudio usa cuadrados inscritos; aquí, el segmento de un vértice al punto medio del lado de enfrente |
| GE-SIM-segmento-un-eje | Reconoce un solo eje de simetría en un segmento (su mediatriz) y olvida la recta que lo contiene | Un segmento tiene dos ejes: su mediatriz y la recta que lo contiene, cuyos puntos quedan en su lugar | Moravcová y otros (2021), *ERIES* 14(1) (BG11). D | República Checa, unos 1500 participantes de varios niveles; sin porcentaje único | **Parcial** |

### Dónde quedaron

| Unidad e idea | Pregunta | Correcta | Opción del error | Otras |
| --- | --- | --- | --- | --- |
| `poligonos-regulares`, idea 1, tipo nuevo (semillas con resto 3 entre 4), con figura | Los cuatro lados de ABCD miden L cm y m∠A = α (rombo apoyado en una punta). ¿Es un polígono regular? | «No: sus lados son iguales, pero sus ángulos no» | «Sí: sus cuatro lados son iguales» (**GE-PC-solo-lados**, BG09: 80 de 98) | «Sí, si se lo gira…» (GE9) |
| `congruencia`, idea 2, tipo 6 (semillas con resto 5 entre 6) | △ABC ≅ △(otro orden). El segmento de V al punto medio de L mide n cm. ¿Qué segmento de la copia mide n cm con seguridad? | El de la pareja de V al punto medio de la pareja de L | «Cualquiera de los tres, porque los triángulos son congruentes» (**GE-CON74**, BG03) | El de la letra en el mismo lugar del alfabeto (GE-CON3); «Ninguno se sabe sin medir» (GE-CON18) |
| `simetria`, idea 1, tipo nuevo (semillas que terminan en 8) | ¿Cuántos ejes de simetría tiene el segmento de extremos A y B (horizontal o vertical), y cuáles son? | «Dos: su mediatriz y la recta que lo contiene» | «Uno: su mediatriz» (**GE-SIM-segmento-un-eje**, BG11) | «Infinitos: toda recta por M» (GE-SIM2) |

Notas: en `poligonos-regulares` las otras incorrectas no tienen código de la idea (las de la idea son de cuentas: GE-REG1 a 4), por eso va GE9; la frase de Neri en «Ahora tú» pasó a «Primero mira si es regular; después, arma el triángulo central.» En `simetria`, las semillas que terminan en 8 dejaron sus tipos de antes (eje x e y = x). Oráculo del caso de congruencia en `congruencia.test.js`.

## Longitud de la circunferencia y áreas circulares (etapa 13, 3 dic 2026)

Códigos de `contenido/teoria/geometria/longitud-y-areas-circulares.js` y de la práctica `geo-areas-circulares`
(`docs/etapa13/propuesta-geometria.md`). Son **hipótesis** (temario, preguntas de San Marcos clasificadas en la unidad y
práctica de academia) hasta la medición del piloto. Llevan el prefijo GE-LAC porque GE-CIR ya es de la circunferencia.
Junto a ellos se usan GE1 y GE4 (documentados) y GE19 (sin estudio).

| Código | Hipótesis (lo que hace el alumno) | Dónde aparece |
| --- | --- | --- |
| GE-LAC1 | Toma el radio como diámetro (o al revés) en el borde, o cree que una vuelta avanza el diámetro | Idea 1 |
| GE-LAC2 | No eleva el radio al cuadrado (o eleva multiplicando por 2), eleva el diámetro, o compara áreas como compara radios | Idea 2, y dentro de otras |
| GE-LAC3 | Eleva la diferencia de radios, π · (R − r)², o suma el hueco en vez de restarlo (la trampa del ancho como radio) | Ideas 2 y 4 |
| GE-LAC4 | Da el contorno de un sector sin sus radios, o con un solo radio | Ideas 1 y 3 |
| GE-LAC5 | En las lúnulas, da los semicírculos chicos o resta al revés; o, sabiendo que valen el triángulo, lo mide mal (sin dividir entre 2, o solo la mitad) | Idea 5 |
| GE-LAC6 | Da la cuerda por el arco, o el resto de la vuelta por el ángulo | Idea 3 |
| GE-LAC7 | Da el círculo grande entero sin restar el chico | Idea 4 |
| GE-LAC8 | Da una pieza en vez de la región: el sector entero, el triángulo, la figura sin restar | Ideas 3, 4 y 5 |

## Razonamiento con figuras (etapa 14, 3 dic 2026)

Códigos de `contenido/teoria/geometria/razonamiento-con-figuras.js` y de la práctica `geo-razona-figuras`
(`docs/etapa14/propuesta-geometria.md`). Son **hipótesis** (temario, preguntas de San Marcos clasificadas en la unidad,
práctica de academia y el informe de `docs/investigacion/etapa14/geometria.razonamiento-con-figuras.md`, sin verificar)
hasta la medición del piloto. Junto a ellos se usan GE4 y GE13 (documentados) y GE5 (parcial).

| Código | Hipótesis (lo que hace el alumno) | Dónde aparece |
| --- | --- | --- |
| GE-RCF1 | Cuenta los lados de las uniones como borde, o quita uno solo por unión (cada unión esconde dos) | Idea 1 |
| GE-RCF2 | Toma el borde de una figura con muesca o hueco como el del rectángulo que la encierra, o da medio borde | Idea 1 |
| GE-RCF3 | Se corre un lugar en una serie o un conteo: el resto 0, «la 1.ª no cuenta», un ciclo de más | Ideas 2 y 4 |
| GE-RCF4 | Sigue un solo ciclo cuando la figura tiene dos rasgos con ciclos distintos | Idea 2 |
| GE-RCF5 | Junta dos ciclos sumándolos o multiplicándolos en vez de buscar su mcm | Idea 2 |
| GE-RCF6 | En una analogía o una distribución, copia la figura o el número de al lado en vez de aplicar el cambio | Ideas 2 y 3 |
| GE-RCF7 | Toma una regla que cumple en una sola figura (o ninguna) sin probarla en todas | Idea 3 |
| GE-RCF8 | Despeja mal el número que falta: cambia el signo, no divide o lee la regla con otro paréntesis | Idea 3 |
| GE-RCF9 | Cuenta solo las figuras chicas (entre vecinos, una casilla) o los elementos en vez de las figuras | Ideas 4 y 5 |
| GE-RCF10 | Cuenta cada pareja dos veces (en los dos órdenes) o usa p · p | Ideas 4 y 5 |
| GE-RCF11 | Multiplica o suma líneas en vez de parejas de líneas | Ideas 4 y 5 |
| GE-RCF12 | En el cubo pintado quita una sola capa (n − 1), da otra clase de cubitos o cuenta una pila como cubo o como fila | Idea 6 |

## Rectas y planos en el espacio (etapa 16, 10 dic 2026)

Códigos de `contenido/teoria/geometria/geometria-del-espacio.js` y de la práctica `geo-rectas-planos`
(`docs/etapa16/propuesta-geometria.md`). Son **hipótesis** (sílabo CEPRE-UNI, preguntas de San Marcos clasificadas en la
unidad y el informe de `docs/investigacion/etapa16/geometria.geometria-del-espacio.md`, sin verificar) hasta la medición
del piloto. Reemplazan a los ocho GE-ESP de la versión 0.2.0 de la unidad.

| Código | Hipótesis (lo que hace el alumno) | Dónde aparece |
| --- | --- | --- |
| GE-ESP1 | Da por perpendicular al plano una recta que forma 90° con una sola recta del plano, o duda de lo que dos rectas ya fijan | Idea 1 |
| GE-ESP2 | Lee un ángulo en el piso o en el dibujo en perspectiva como si fuera el ángulo del espacio | Ideas 1 y 5 |
| GE-ESP3 | Cree que la proyección mide lo mismo que el segmento, o más | Idea 2 |
| GE-ESP4 | Toma el ángulo con la perpendicular como ángulo con el plano, o cambia el cateto opuesto por el contiguo | Idea 2 |
| GE-ESP5 | Da la distancia al plano (o la del pie) cuando se pide la distancia a una recta o a otro punto | Ideas 1, 3 y 5 |
| GE-ESP6 | Suma o resta los largos en vez de sus cuadrados, o suma cuando toca restar | Ideas 1 a 4 |
| GE-ESP7 | En la sección de un diedro cambia de cateto o reparte la altura en proporción al ángulo | Idea 4 |
| GE-ESP8 | Toma la distancia a la arista como distancia a la otra cara | Idea 4 |
| GE-ESP9 | Cree que dos rectas no paralelas siempre se cortan, o que las rectas de caras perpendiculares son perpendiculares | Idea 5 |
| GE-ESP10 | Toma como distancia un segmento que une las dos rectas pero es perpendicular a una sola (o a ninguna) | Ideas 3 y 5 |
| GE-ESP11 | En un triedro revisa una sola condición: olvida que las caras suman menos de 360° | Idea 6 |
| GE-ESP12 | Acepta la igualdad en las condiciones del triedro, o se corre en el conteo de valores enteros | Idea 6 |


## Poliedros (etapa 17, 10 dic 2026)

Códigos de `contenido/teoria/geometria/poliedros.js` y de la práctica `geo-poliedros` (`docs/etapa17/propuesta-geometria.md`).
Son **hipótesis** (temario de la UNI y de San Marcos, práctica de academia y el informe de
`docs/investigacion/etapas-17-20/geometria.poliedros.md`, sin verificar) hasta la medición del piloto. GE-POLI3 es la
transferencia de BG15 que ya anota la actualización del 1 dic (arriba): no se presenta como error observado en poliedros.
Junto a ellos se usan GE13 (cuenta lo que se ve) y GE11 (Pitágoras mal aplicado), documentados.

| Código | Hipótesis (lo que hace el alumno) | Dónde aparece |
| --- | --- | --- |
| GE-POLI1 | Cuenta una parte del sólido: solo las bases, una sola base, sin la punta o sin las laterales; o da otro elemento (caras por aristas) o la cuenta de otra familia (prisma por pirámide) | Ideas 1 a 4 |
| GE-POLI2 | Usa mal C + V = A + 2: olvida el 2, lo resta o lo suma del lado equivocado, o resta caras y vértices | Ideas 2 y 3 |
| GE-POLI3 | Toma los lados de todas las caras como aristas (cada arista contada dos veces), o divide entre 2 de más | Ideas 1 a 3 |
| GE-POLI4 | Lee el nombre del regular (tetra-, octa-…) como los lados de cada cara, no como el número de caras | Idea 3 |
| GE-POLI5 | Al pegar o cortar un sólido, suma o resta las cuentas sin quitar lo que se repite o sin poner lo que aparece | Ideas 1 y 2 |
| GE-POLI6 | Cree que un sólido es regular porque sus caras son iguales o porque es convexo, sin mirar los vértices | Idea 3 |
| GE-POLI7 | En la suma de ángulos de un vértice usa otro ángulo (el exterior, 60° para todo polígono, la suma de una cara entera), cuenta un solo ángulo o reparte lo que falta | Idea 3 |
| GE-POLI8 | Confunde los elementos de un regular o de su conjugado: da las caras por los vértices o al revés | Idea 3 |
| GE-POLI9 | Cree que lo más largo de un cubo es la arista o la diagonal de una cara; confunde d = a√2 con D = a√3 | Idea 4 |
| GE-POLI10 | En el tetraedro regular toma la arista, la altura de una cara o la distancia del vértice de la base al centro como la altura del sólido, o despeja mal a√6/3 | Idea 4 |
