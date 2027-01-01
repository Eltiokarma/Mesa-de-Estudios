# Biología: el curso, su molde y lo que sigue

31 dic 2026 · propuesta. Nada de esto está en el catálogo ni en la app de los alumnos. Desde el 1 ene 2027 la primera lección se abre en el salón como muestra, solo en la rama (`docs/leccion-en-el-salon.md`). Lo decide Gerson.

## Cómo dividirlo

Gerson propuso botánica y anatomía. **Esa división deja fuera entre 4 y 7 de cada 10 unidades:** célula, bioquímica, genética, evolución y ecología no caben en ninguna de las dos. La propuesta es un solo curso, con un personaje y tres ramas:

| Rama | Qué trae | Dónde queda lo de Gerson |
| --- | --- | --- |
| **La vida por dentro** | Biomoléculas, célula, membrana, respiración y fotosíntesis, división, ADN, herencia | — |
| **El cuerpo humano** | Tejidos, digestión, circulación, respiración, excreción, nervios y hormonas, defensa, reproducción | Anatomía, con su función |
| **Plantas, animales y ambiente** | Botánica, zoología, evolución, ecología, ambiente del Perú | Botánica |

El orden de las ramas no es el orden de estudio: se salta de una a otra cuando una idea sirve en otro sitio, como hace la ósmosis.

## Lo que sigue

Primero lo que más se pregunta, y dentro de eso lo que ya se puede armar con piezas hechas.

| # | Unidad | Situación | Lugar | Qué se reutiliza |
| --- | --- | --- | --- | --- |
| 1 | Transporte en la membrana | La cebolla con sal | Célula, membrana, glóbulo rojo | **Hecha** |
| 2 | Intercambio de gases | Subir a Puno y quedarse sin aire | Un alvéolo | Membrana y glóbulo rojo |
| 3 | Circulación | El pulso en la muñeca al correr | El corazón, abierto en la mano | Glóbulo rojo |
| 4 | Excreción | Orina oscura después de jugar fútbol | El riñón: un tubo que devuelve agua | Ósmosis completa |
| 5 | Fotosíntesis y respiración celular | Una planta en un frasco cerrado | Una hoja y su cloroplasto | Célula con pared |
| 6 | División celular | Una herida que cierra | La punta de una raíz de cebolla | Célula y tejido |
| 7 | Herencia | Cuyes de dos colores y sus crías | Una cuyera y una tabla en la pizarra | Pizarra |
| 8 | Ecosistemas | Qué pasa si falta un pez en el Titicaca | El lago | Mundos de la app |

## El molde: qué se reutiliza y qué cambia

**Se reutiliza tal cual:** `viaje.js`, `escenario.js`, `taller3d.js`, `salon-3d.js`, `pizarra-3d.js`, `app.js` y `armar.js` (docs/teoria-en-un-mundo.md), y las formas de explicar (docs/formas-de-explicar.md). De esta lección quedan para las siguientes `piezas-celula.js` (bolsas de volumen exacto, puntos que se cuentan) y tres pasos nuevos de `app.js`: `mueve`, la perilla con retos; `PRACTICA`, con la razón de cada alternativa; y `ESCALA`, el rótulo de lo que es ayuda para ver.

**Cambia al pasar de Física a Biología:**

1. **La causa vive en otra escala.** En Física se ve el carrito y ahí mismo está la causa. Aquí el charquito se ve en el plato y la causa está en una membrana millones de veces más delgada que tu brazo. El viaje entre escalas es la explicación: plato → piel → célula → membrana, y de vuelta.
2. **No hay una fórmula que mande.** Manda un porqué que se cuenta con los dedos: salen ocho, entran tres. El motor sigue decidiendo cuánto se encoge la célula, pero el alumno no calcula: mueve y mira.
3. **El motor es un modelo, no una ley.** Trae suposiciones, y se comprueba contra rangos medidos en el laboratorio, no contra un resultado exacto. Se escriben las dos cosas.
4. **Un lugar en 3D afirma cosas.** Color, tamaño y cantidad se declaran en pantalla. Real: el morado y las proporciones de cada lugar. Enseñanza: lo demás.
5. **Los nombres van al final.** Biología se suele enseñar como lista de nombres. Aquí se oye uno solo, «ósmosis», cuando ya se vio. Los del examen (hipertónico, plasmólisis, turgencia…) quedan en una tabla, cada uno junto a lo que el alumno vio.
6. **Las alternativas malas salen de estudios de ideas erróneas,** y cada una lleva su razón. «Se detiene al igualarse» la eligen entre 2 y 5 de cada 10 alumnos.
7. **El caso final cambia de ser vivo, no de número.** La misma idea en una célula sin pared da otro resultado, y así se sabe si se entendió.

## Pasos para hacer otra

1. La idea en una oración con «porque». Si no sale en una, son dos lecciones.
2. Fuentes antes que guion: cada dato con su enlace y qué tan firme es. Lo que no se halla se dice.
3. Motor, y casos calculados por otro camino.
4. Guion, y dos lecturas en frío de alguien que solo oye el texto. Aquí la primera encontró una docena de tropiezos y 5 contradicciones; la segunda, 6, y resolvió los tres casos nuevos.
5. Mundos: cada uno con su medida real, su `ancla` si nace dentro de otro, y su rótulo de escala: `corta`, de 26 letras o menos, siempre a la vista, y `larga`, que sale al tocarla y dice qué es real y qué es para enseñar.
   El mundo que es agua lo dice con `agua: 1` y ahí Kaira nada (`kaira:agua` en `nucleo/paseo.js`); en el salón salta. Su sitio es la mesa en el salón y el disco en lo demás: antes de cada pregunta vuelve y se queda quieta. Señala con las dos manos solo donde se compara o se cuenta (los dos platos, adentro y afuera). Lo cuida `leccion-osmosis.test.js`.
6. Fotos sin navegador con `herramientas/teoria-mundos/mirar.js`, y después un navegador de verdad.

## Personaje

Hay tres candidatos en 3D (`herramientas/personajes3d/candidatos/`), todavía fuera de `elenco/` y de la app: **Kaira**, rana gigante del Titicaca, que respira por los pliegues de su piel; **Olmo**, oso de anteojos; y **Alba**, vicuña. Se quedó Kaira (31 de diciembre de 2026). Toda su piel es una sola malla, de la cabeza a los dedos, para que no se vean escalones; por eso su nivel de cerca lleva 17 700 triángulos (119 KB) y los de los ocho 5 700 (38 KB). Es el primer sitio donde ahorrar si un celular modesto se traba. Cambiar de personaje es cambiar `quien` en la lección y su nombre en el guion. Olmo y Alba chocarían con los animales propuestos para Literatura (osa de anteojos) e Historia (llama).

## Qué se probó y qué no

Se probó en simulación: la lección entera, con respuestas buenas y malas, en pantalla de computadora y de celular, pintada con WebGL por software. **Falta** verla en un navegador de verdad, medir si va fluida en un celular modesto y darla a un alumno. Nadie ha oído la voz todavía con oído humano: la revisó un reconocedor.

## La voz de Kaira

Ya está grabada entera (55 frases). Es Gaby, una voz peruana de la biblioteca de ElevenLabs: dulce, expresiva y cercana. La eligió Karma el 1 de enero de 2027 entre tres, porque la primera sonaba a señora: Kaira parece de 25 a 35 años. No es clonada. **El audio no está en este repositorio, que es público**; aquí solo van los segundos de cada palabra y la boca (`guion-osmosis-voz.js`).

1. `python3 herramientas/teoria-mundos/voz-a-guion.py <carpeta de la grabación> <reconocedor> osmosis` corta la grabación por frases, comprueba que diga lo mismo que el guion y escribe los tiempos y el audio. Los tiempos salen en `herramientas/teoria-mundos/`; se mueven a `herramientas/biologia/`. Si una frase sale seria o ronca frente a la muestra aprobada, se repite sola: la toma nueva va al final de `pedidos.json`, y `usa` dice qué frases suyas reemplazan a las anteriores.
2. `node herramientas/teoria-mundos/armar.js <carpeta> osmosis <audio>` arma la página. Sin el último dato queda igual, con subtítulos y el mismo ritmo.

Si cambia una frase de `guion-osmosis.js`, hay que volver a grabar esa frase: una prueba compara palabra por palabra.

---

## Anexo: Biología en los exámenes de admisión: qué pide cada universidad

31 de diciembre de 2026 · Investigación para planear el curso de Biología. No es una propuesta de curso: es el mapa de fuentes.

**Cómo leer las marcas**

- **[D]** Lo leí en el documento oficial (texto o página vista).
- **[C]** Lo leí en una copia o recopilación de terceros de un documento de la universidad.
- **[P]** Lo dice la prensa.
- **[B]** Solo lo dice una web de academia, un blog o un resultado de búsqueda. Es una pista, no una fuente.

### 1. Resumen

| Universidad | ¿Entra? | Nombre | Dónde y cuántas preguntas | Peso | Temario más reciente que leí |
| --- | --- | --- | --- | --- | --- |
| **UNA Puno** | Sí, en las 3 áreas | Biología y Anatomía | Biomédicas 6, Sociales 2, Ingenierías 2 (de 60) [D, 2027] | 15,6 %, 1,7 % y 2,1 % del puntaje | Reglamento 2020 [C]. No hallé uno vigente |
| **San Marcos** | Sí, en las 5 áreas | Biología | A 8, B 7, C 6, D 4, E 4 (de 100) [P, 2026-I] | 8 % de las preguntas en el área A | Oficial 2023-I [D]; ciclo pre 2026-I [C] |
| **UNI** | **No** | — | 0 de 180 [D, reglamento 2025] | 0 | No aplica |
| **UNSA** | Sí, en las 3 áreas | Biología, dentro del eje «Ciencia y Tecnología» | Biomédicas 9, Ingenierías 5, Sociales 3 (de 80) [D, 2027] | 17,5, 5,8 y 3,4 puntos de 100 | Oficial 2027 [D] |
| **UNSAAC** | Sí, solo en el área B | Biología | 14 de 80 [D, página vigente al 31-12-2026] | 17,5 % de las preguntas | Oficial 2025 [D]. La web sigue enlazando ese |

**Tres hallazgos para planear**

1. **El curso no sirve para la UNI.** Su examen no trae Biología. Lo más cercano es ecología y contaminación, dentro de Química en el CEPRE-UNI.
2. **El cuerpo humano y los sistemas son el bloque más grande** en San Marcos, la UNA y la UNSA. **En la UNSAAC el bloque más grande es ecología y ambiente**: 4 de 16 unidades.
3. **La división «botánica y anatomía» no calza con los temarios.** Célula, bioquímica, genética, evolución y ecología suman entre 4 y 7 de cada 10 unidades, según la universidad, y no caben en ninguna de las dos mitades. La botánica es una parte chica y repartida. «Anatomía» como nombre aparece solo en la UNA Puno.

### 2. Universidad por universidad

#### 2.1 UNA Puno

**Cuánto pesa.** El reglamento 2027 (artículo 39, tablas 6 a 8) da estos números. Cada acierto vale 10 puntos y se multiplica por la ponderación. El máximo es 3000.

| Área | Preguntas | Ponderación | Puntos posibles | Parte del total |
| --- | --- | --- | --- | --- |
| Biomédicas | 6 de 60 | 7,816 | 468,96 | 15,6 % |
| Sociales | 2 de 60 | 2,504 | 50,08 | 1,7 % |
| Ingenierías | 2 de 60 | 3,177 | 63,54 | 2,1 % |

En Biomédicas, Biología y Anatomía tiene la ponderación por pregunta más alta de todos los cursos. Supera a los dos razonamientos (7,201) y a Química (6,623). Esta comparación es de la tabla 2026, que trae los mismos valores para Biología y Anatomía.

**Mitad y mitad.** La matriz de 2023 (Anexo 07) separaba los dos cursos: Biología 3 y Anatomía 3 en Biomédicas; 1 y 1 en Sociales; 1 y 1 en Ingenierías. Los reglamentos posteriores que leí los suman en una sola fila, con el mismo total. No confirmé que hoy se siga partiendo así.

**Temario.** Los reglamentos de 2022 a 2027 que abrí no traen lista de temas: remiten al perfil del ingresante y a las competencias del Currículo Nacional. La última lista de temas de la UNA que pude leer es la del *Reglamento de Admisión 2020* (examen tomado en enero de 2021), Anexo 6, páginas 39 a 41, en una copia pública de ReadKong [C]:

| Parte | Tema | Qué incluye |
| --- | --- | --- |
| Biología I | Método científico y proyectos | Fases de la investigación, innovación, biotecnología |
| | Bioelementos y biomoléculas | Elementos de la vida, agua, sales |
| | Macromoléculas | Carbohidratos, lípidos, proteínas, vitaminas |
| | Célula | Célula animal y vegetal, organelos |
| | Fisiología celular | Transporte por la membrana, metabolismo, respiración, fotosíntesis |
| | Continuidad genética | Código genético, Mendel, herencia humana, ingeniería genética |
| | Origen y evolución | Niveles de organización, teorías, evolución humana |
| | Ecología | Cadenas tróficas, poblaciones, ciclos, cinco reinos, flora, fauna y ecorregiones del Perú |
| | Ecosistemas | Flujo de energía, biomas, áreas protegidas |
| | Contaminación y clima | Efecto invernadero, convenios, desarrollo sostenible |
| Biología II | Histología | Tejidos animales y vegetales |
| | Sistemas | Digestivo, respiratorio, circulatorio y linfático, excretor, nervioso y endocrino, glándulas, óseo-muscular; varios con sus enfermedades |
| | Reproducción | Sistema reproductor, fecundación, gestación, animales y plantas |
| | Salud y enfermedad | Inmunidad, patógenos, infecciones de transmisión sexual, prevención, bioética |

En esa lista no figuran mitosis, meiosis, ADN ni órganos de los sentidos con esos nombres. Es un temario viejo: el examen de entonces tenía 3 preguntas de Biología por área, no 6.

**Pista sin confirmar [B].** Un blog publica un «Temario UNA 2027» de 20 unidades. Se parece mucho a los temarios de San Marcos y no cita documento oficial. No lo usaría como base.

#### 2.2 San Marcos (UNMSM)

**Cuánto pesa.** El examen tiene 100 preguntas.

| Área | 2023-I [D] | 2026-I [P, Infobae] |
| --- | --- | --- |
| A · Ciencias de la Salud | 10 | 8 |
| B · Ciencias Básicas | 7 | 7 |
| C · Ingeniería | 6 | 6 |
| D · Económicas y Gestión | 4 | 4 |
| E · Humanidades, Jurídicas y Sociales | 4 | 4 |

- En la tabla de 2023-I el texto salió sin columnas alineadas. Asigné el último valor a Biología porque así cada fila suma 100 y calza con el orden de cursos de 2026-I.
- **2027-I:** no lo confirmo con fuente oficial. Vi el Anexo 5 en una copia alojada por una academia y su última columna repite 8, 7, 6, 4 y 4. Dejé de leer esa copia al notar que el portal oficial entrega el reglamento 2027-I solo con recibo de pago (código 9516, S/ 70). Por eso **no leí el temario oficial de Biología 2027-I**.

**Temario oficial 2023-I [D]**, páginas 53 a 55, y qué cambia en el temario del ciclo pre 2026-I [C]:

| # | Unidad en 2023-I | Qué incluye | En el pre 2026-I (18 temas) |
| --- | --- | --- | --- |
| 1 | Biología | Método científico, características y niveles de organización, composición química | Tema 1 |
| 2 | Célula | Procariota y bacterias, eucariota, membranas, organelos, núcleo, síntesis de proteínas, código genético | Temas 2 y 3. **Suma virus y teoría celular** |
| 3 | Tejidos | Vegetales y animales | Tema 4 |
| 4 | Nutrición | Fotosíntesis, respiración celular, intercambio de gases, sistema respiratorio | Tema 5 |
| 5 | Sistema digestivo | Animales y humano | Tema 6. Suma vitaminas |
| 6 | Circulación y transporte | Plantas, animales y humano | Tema 7. Suma sistema linfático |
| 7 | Sistema excretor | Animales y urinario humano | Tema 7 |
| 8 | Coordinación química | Fitohormonas, hormonas, glándulas | Tema 8. **Suma sistema inmunológico** |
| 9 | Sistema nervioso | Animales, humano, sentidos | Tema 9. Suma sinapsis e impulso |
| 10 | Reproducción | Ciclo celular, mitosis, meiosis, plantas, animales, humana y embrión | Tema 10 |
| 11 | Continuidad de las especies | Mendel, dominancia incompleta, alelos múltiples, sexo, mutaciones, bioética, transferencia de genes | Temas 11 y 12 |
| 12 | Evolución y biodiversidad | Origen de la vida, teorías, evidencias, especiación, evolución humana | Tema 13. Suma taxonomía |
| 13 | Reino Animalia | Locomoción, clasificación, usos, vectores, especies en peligro | Tema 14 |
| 14 | Reino Plantae | Clasificación, usos, especies en peligro | Tema 15 |
| 15 | Ecología y recursos | Poblaciones, energía, biomas, ciclos, contaminación, áreas protegidas | Temas 17 y 18 |
| — | *No estaba* | — | **Tema 16, nuevo: salud, tipos de enfermedades, infecciones y prevención** |

Tres webs de academia publican para 2027 una lista de 16 unidades que incluye «Salud e higiene» [B]. Eso apunta a que el temario oficial ya la sumó, pero falta verlo en el documento.

#### 2.3 UNI

**No entra.** El reglamento de admisión (R. R. 1993-2025-UNI, del 25-07-2025, vigente desde 2026-1), artículos 54 a 57, reparte así el examen [D]:

| Prueba | Contenido | Preguntas |
| --- | --- | --- |
| 1 | Aptitud Académica (64), Humanidades (30) y Actualidad (6) | 100 |
| 2 | Matemática | 40 |
| 3 | Física (20) y Química (20) | 40 |

- «Biología» aparece solo en el artículo 32, como nota que se pide a quien postula con Bachillerato Internacional.
- La prensa del 24-12-2026 describe las mismas tres pruebas para 2027-I y no menciona Biología [P].
- En la guía del CEPRE-UNI 2026-2 tampoco figura el curso. Química sí trae «ecología y contaminación ambiental» en las semanas 18 y 19 [D].
- Un blog habla de «Ciencia, Tecnología y Ambiente» en la UNI [B]. El reglamento no usa ese nombre.

#### 2.4 UNSA (Arequipa)

**Cuánto pesa.** Matriz de Evaluación, Proceso de Admisión 2027 (RCU 0028-2026), página 44 del PDF [D]. El total es de 80 preguntas y 100 puntos.

| Área | Preguntas | Valor de cada una | Puntos |
| --- | --- | --- | --- |
| Biomédicas | 9 | 1,945140 | 17,51 |
| Ingenierías | 5 | 1,154749 | 5,77 |
| Sociales | 3 | 1,146903 | 3,44 |

En Biomédicas es el curso con más preguntas y más puntos de toda la matriz.

**Temario oficial 2027 [D]**, páginas 25 a 28 del PDF:

| # | Unidad | Qué incluye |
| --- | --- | --- |
| I | Biología como ciencia | Objeto, importancia, método científico, ramas |
| II | Seres vivos y niveles | Características, niveles de organización, virus |
| III | Base química de la vida | Bioelementos, agua, sales, carbohidratos, lípidos, proteínas, ácidos nucleicos, vitaminas |
| IV | La célula | Teoría celular, procariota, eucariota, membranas y organelos, ADN, código genético, síntesis de proteínas |
| V | Metabolismo celular | Tipos de nutrición, fotosíntesis con ciclo de Calvin, respiración y balance de energía |
| VI | Organización tisular | Seis tejidos vegetales; epitelial, conectivo, muscular y nervioso |
| VII | Sistemas en los seres vivos | Transporte y gases en plantas; sistemas en animales; en humanos: digestivo, respiratorio, circulatorio, linfático, excretor, nervioso, endocrino, inmunológico y sentidos |
| VIII | Coordinación y regulación | Coordinación química, fitohormonas, control nervioso y hormonal |
| IX | Reproducción y desarrollo | Ciclo celular, mitosis, meiosis, plantas con flores, animales, embrión, sistema reproductor humano |
| X | Genética | Mendel, tipos de dominancia, alelos múltiples, herencia y sexo, mutaciones, bioética |
| XI | Evolución | Origen de la vida, teorías, evidencias, mecanismos, evolución humana |
| XII | Clasificación y biodiversidad | Reino animal y reino Plantae: grupos, usos, especies amenazadas |
| XIII | Ecología y sostenibilidad | Energía, ciclos, poblaciones, sucesión, contaminación, cambio climático, áreas protegidas |

**Qué cae de verdad (orientativo) [B].** La web Ingresa.pe dice haber contado 5 578 preguntas de 86 exámenes de 2019 a 2027. Estima estos puntos por tema en Biomédicas: sistemas 4,7; tejidos 2,1; base química 1,7; célula 1,6; genética 1,6; reproducción 1,4. No pude revisar su conteo.

#### 2.5 UNSAAC (Cusco)

**Cuánto pesa.** 14 de 80 preguntas, solo en el área B (Ciencias de la Salud). Las áreas A, C y D no tienen Biología. Lo vi en la página de la Dirección de Admisión y en la del CEPRU [D]. No pude leer cuánto vale cada pregunta: el reglamento enlazado es un escaneo sin texto.

**Temario [D]:** *Temario de Conocimientos por Asignaturas para la Prueba de Admisión 2025*, resolución CU-575-2024-UNSAAC, del 11-11-2024. Rige para el examen y para el CEPRU. Al 31-12-2026 la web de admisión sigue enlazando ese archivo y no hallé uno de 2026 o 2027.

| # | Unidad | Qué incluye |
| --- | --- | --- |
| 1 | Biología y niveles | Definición, ramas, niveles químico, biológico y ecológico |
| 2 | Bioelementos | Macroelementos y microelementos |
| 3 | Biomoléculas inorgánicas | Agua, sales, electrolitos |
| 4 | Biomoléculas orgánicas | Carbohidratos, lípidos, proteínas, ácidos nucleicos, replicación, transcripción, traducción |
| 5 | Célula procariota | Bacterias, micoplasmas, cianobacterias |
| 6 | Célula eucariota | Pared, membrana y transporte, citoplasma, organelos, núcleo, cromosomas |
| 7 | Nutrición | Quimiosíntesis, fotosíntesis, glucólisis, respiración, fermentación |
| 8 | Nivel sistémico | Respiratorio humano; digestivo, circulatorio y excretor en animales y en humanos |
| 9 | Coordinación | Sistema nervioso en animales y en humanos |
| 10 | Reproducción | Asexual, ciclo celular, mitosis, meiosis, gametogénesis, sexual |
| 11 | Genética | Términos y las tres leyes de Mendel, con problemas |
| 12 | Evolución y origen de la vida | Lamarck, Darwin-Wallace, De Vries, Dobzhansky; teorías del origen |
| 13 | Ecología y ecosistemas | Factores, hábitat, nicho, sucesión, ecorregiones del Perú |
| 14 | Energía y ciclos | Termodinámica, ley del diezmo, redes, ciclos C, N, P, S y agua |
| 15 | Diversidad biológica | Diversidad en el Perú, amenazas, lista roja |
| 16 | Contaminación y conservación | Agua, aire, suelo, clima, ozono, áreas protegidas del Perú y la región |

**Lo que no pide por escrito:** tejidos, virus, reinos y clasificación, botánica, sistema endocrino, inmunidad, sentidos, herencia ligada al sexo, mutaciones y enfermedades.

### 3. Tabla cruzada

Clave: **●** unidad propia o tema desarrollado · **◐** aparece como parte menor de otra unidad o solo se menciona · **—** no aparece. La UNI queda en **—** en todo. En San Marcos uso el pre 2026-I y anoto en qué difiere el oficial 2023-I.

| Bloque | UNA 2020 [C] | San Marcos 2026-I [C] | UNSA 2027 [D] | UNSAAC 2025 [D] | De 4 |
| --- | --- | --- | --- | --- | --- |
| Célula y membrana | ● | ● | ● | ● (la más detallada) | 4 |
| Bioquímica de la célula | ● | ◐ (dentro del tema 1) | ● | ● (3 unidades) | 4 |
| Mitosis y meiosis | — (no la nombra) | ● | ● | ● | 3 |
| Fotosíntesis y respiración | ● | ● | ● | ● | 4 |
| Genética | ● | ● (2 temas) | ● | ● (solo Mendel) | 4 |
| ADN y proteínas | ◐ (código genético) | ◐ | ● | ● | 4 |
| Evolución y origen de la vida | ● | ● | ● | ● | 4 |
| Ecología y ambiente | ● (3 temas) | ● (2 temas) | ● | ● (4 unidades) | 4 |
| Microbiología y virus | ◐ (patógenos) | ● (2023-I: solo bacterias) | ◐ (virus y procariota) | ◐ (bacterias, sin virus) | 4 |
| Reinos y clasificación | ◐ (cinco reinos) | ● | ● | — | 3 |
| Botánica | ◐ | ● (tejidos, transporte, hormonas, flores, Plantae) | ● (lo mismo) | — | 3 |
| Zoología | ◐ | ● | ● | ◐ (sistemas en animales) | 4 |
| Anatomía y fisiología humana | ● | ● | ● | ● (menos sistemas) | 4 |
| Salud y enfermedades | ● | ● (2023-I: no) | ◐ (solo inmunidad) | — | 3 |

#### 3.1 Cuerpo humano por sistema

| Sistema | UNA 2020 | San Marcos 2026-I | UNSA 2027 | UNSAAC 2025 |
| --- | --- | --- | --- | --- |
| Digestivo | ● | ● | ● | ● |
| Respiratorio | ● | ● | ● | ● |
| Circulatorio | ● | ● | ● | ● |
| Excretor o urinario | ● | ● | ● | ● |
| Nervioso | ● | ● | ● | ● |
| Linfático | ● | ● | ● | — |
| Endocrino | ● | ● | ● | — |
| Inmunológico | ● | ● | ● | — |
| Reproductor | ● | ● | ● | ◐ (gametogénesis) |
| Sentidos | — | ● | ● | — |
| Óseo-muscular | ● | — (solo los tejidos) | — (solo los tejidos) | — |

Los cinco primeros sistemas sirven para las cuatro universidades. El óseo-muscular lo nombra solo la UNA, que es la que usa la palabra «Anatomía».

#### 3.2 Qué parte del temario ocupa cada bloque

Es **mi cuenta de unidades**, no un dato de las universidades. Reparte cada unidad en un solo bloque, así que es aproximada. Ninguna de las cuatro publica cuántas preguntas toca cada tema.

| Bloque | UNA 2020 (22 temas) | San Marcos 2026-I (18) | UNSA 2027 (13) | UNSAAC 2025 (16) |
| --- | --- | --- | --- | --- |
| Método, niveles, características | 2 (9 %) | 1 (6 %) | 2 (15 %) | 1 (6 %) |
| Bioquímica | 3 (14 %) | va en la anterior | 1 (8 %) | 3 (19 %) |
| Célula, virus, bacterias | 1 (5 %) | 2 (11 %) | 1 (8 %) | 2 (13 %) |
| Fotosíntesis y respiración | 1 (5 %) | 1 (6 %) | 1 (8 %) | 1 (6 %) |
| Tejidos | 1 (5 %) | 1 (6 %) | 1 (8 %) | 0 |
| Sistemas y coordinación | 7 (32 %) | 4 (22 %) | 2 (15 %) | 2 (13 %) |
| Reproducción, mitosis y meiosis | 1 (5 %) | 1 (6 %) | 1 (8 %) | 1 (6 %) |
| Genética | 1 (5 %) | 2 (11 %) | 1 (8 %) | 1 (6 %) |
| Evolución | 1 (5 %) | 1 (6 %) | 1 (8 %) | 1 (6 %) |
| Reinos, plantas y animales | 0 | 2 (11 %) | 1 (8 %) | 0 |
| Salud | 1 (5 %) | 1 (6 %) | 0 | 0 |
| Ecología y ambiente | 3 (14 %) | 2 (11 %) | 1 (8 %) | 4 (25 %) |

En la UNSA la cuenta por unidades engaña: la unidad VII reúne casi todos los sistemas en una sola.

### 4. Direcciones que abrí

| Universidad | Dirección | Qué vi |
| --- | --- | --- |
| UNA | <https://admision.unap.edu.pe/> | Portal 2027. Enlaza el reglamento; no tiene sección de temario |
| UNA | <https://inscripciones.admision.unap.edu.pe/documentos/reglamentos/1798646328_GENERAL-REGLAMENTO_ADMISION_2027.pdf> | Reglamento 2027, 36 páginas. Tablas 6 a 8. El Anexo 3 figura en el índice, pero no está en el PDF |
| UNA | <https://inscripciones.admision.unap.edu.pe/documentos/reglamentos/1771856981_GENERAL-2026.pdf> | Reglamento 2026 con la tabla completa de cursos |
| UNA | <https://transparencia.unap.edu.pe/web/wp-content/uploads/2023/07/RR-1689-2023-R-UNA-con-REGLAMENTO.pdf> | Reglamento 2023. Anexo 07: Biología y Anatomía separadas |
| UNA | <https://es.readkong.com/page/proceso-de-admision-universidad-nacional-del-altiplano-8173321> | Copia del Reglamento 2020, con los temas de Biología I y II |
| UNA | <https://transparencia.unap.edu.pe/documentos/academicos/reglamentos%20de%20admision.pdf> | Reglamentos 2020 oficiales. Traen las mismas ponderaciones (7, 1 y 2) que la copia; no hallé ahí los temas |
| UNMSM | <https://medicina.unmsm.edu.pe/wp-content/uploads/2023/02/Reglamento-de-Admision-2023-I.pdf> | Reglamento 2023-I. Anexo 5 y temario de Biología, páginas 53 a 55 |
| UNMSM | <https://drive.google.com/file/d/1VH36yAz77p-4usu5_-x8cKfceTL-hurh/view> | Temario Pre San Marcos 2026-I, compilado por Alberto Cruz (el mismo que ya usa el proyecto) |
| UNMSM | <https://www.infobae.com/peru/2025/08/15/asi-se-estructurara-el-examen-de-admision-de-san-marcos-2026-i-esta-es-la-cantidad-de-preguntas-por-asignatura-segun-el-area/> | Preguntas por curso y área, 2026-I |
| UNMSM | <http://appadmision.unmsm.edu.pe/app/admision/20271/reglamento> | Pide datos del recibo de pago para bajar el reglamento 2027-I |
| UNI | <https://cdnuni.uni.edu.pe/dn/laravel/storage/app/archivos_dn/R.R.%20N%C2%B01993-2025-UNI-DN.pdf> | Reglamento de admisión, artículos 32 y 54 a 58 |
| UNI | <https://www.cepre.uni.edu.pe/assets/archivos/comunicados/PREUNIVERSITARIO-GUIADELESTUDIANTE-2026-2.pdf> | Guía del CEPRE 2026-2. El texto extraído se corta en Lenguaje |
| UNI | <https://infobae.com/peru/2026/12/24/examen-de-admision-uni-2027-i-conoce-cuando-seran-las-pruebas-y-hasta-que-fecha-puedes-inscribirte> | Las tres pruebas de 2027-I |
| UNSA | <https://admision.unsa.edu.pe/temario-y-matriz-de-evaluacion-2027/> | Página oficial que muestra el PDF |
| UNSA | <https://admision.unsa.edu.pe/wp-content/uploads/2026/03/RCU-0028-Aprobacion-de-TEMARIO-y-MATRIZ-ADMISION-2027.pdf> | Escaneo de 45 páginas, leído por imagen: temario (25 a 28) y matriz (44 y 45) |
| UNSAAC | <https://admision.unsaac.edu.pe/temario/> | Preguntas por área y enlace al temario |
| UNSAAC | <https://cepru.unsaac.edu.pe/temario/> | La misma distribución de preguntas |
| UNSAAC | <https://drive.google.com/file/d/1RX31SM-sxh4TgWRhkyuBDjtlmXK7EICQ/view> | Resolución CU-575-2024 y temario 2025 completo |

Webs de terceros que usé solo como pista [B]: [Ingresa.pe](https://ingresa.pe/unsa/temas-que-mas-vienen), [blog con el «Temario UNA 2027»](https://matematicasn.blogspot.com/2015/12/el-area-del-triangulo-ejemplos.html), [Ciclero](https://ciclero.guru/temario/unmsm/biologia), [blog con el temario San Marcos](https://geometriapdf.blogspot.com/2019/12/temario-prospecto-san-marcos-admision-universidad-para-el-examen-deco-pdf.html).

### 5. Lo que probé y no se pudo abrir

| Dirección | Qué pasó |
| --- | --- |
| `sictransparencia.unap.edu.pe/admision/temario` | No respondió. Es la mejor pista para un temario vigente de la UNA: conviene abrirla desde otro equipo |
| `ccomputo.unsaac.edu.pe/admision/files/temario/biologia.pdf` | No respondió. Es un temario antiguo de Biología |
| `admision.uni.edu.pe/descargas/` | Dio error |
| `cepreuna.edu.pe/documentos` | Abre, pero no tiene temario ni sílabo |
| Reglamento UNSA 2027 (RCU 0085-2026) y reglamento UNSAAC (CU-003-2025) | Son escaneos sin texto. No los leí; no hacían falta para el temario |
| Scribd y Studocu (temario UNSA 2027, prospecto UNA 2022-II) | Solo muestran la portada |

La red de esta sesión no permitió bajar archivos de las universidades con `curl`. Leí todo con WebFetch, el navegador en la nube y el conector de Google Drive, y no guardé los PDF.

### 6. Qué falta confirmar

1. **UNA Puno: temario vigente.** Preguntar a la Dirección de Admisión (`dgadmision@unap.edu.pe`) o al CEPREUNA si hay lista de temas de Biología y Anatomía para 2027, y si siguen 3 y 3.
2. **San Marcos: temario y tabla 2027-I** en el reglamento comprado.
3. **UNSAAC:** si para 2027 rige otra resolución, y cuánto vale cada pregunta.
4. **Qué temas caen más.** Ninguna universidad lo publica. Habría que clasificar exámenes pasados, como ya se hizo con física y química.
