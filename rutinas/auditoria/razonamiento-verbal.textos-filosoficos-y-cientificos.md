# Auditoría de contenido: «Textos filosóficos y científicos» (razonamiento-verbal.textos-filosoficos-y-cientificos)

23 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 19, `docs/metodo/unidad/cierre-delegado.md`), que
no escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md` §10, las reglas de
`docs/metodo/unidad/reglas-validador.md` y las lecciones de las auditorías de verbal (sobre todo M1 y M2 de
`razonamiento-verbal.textos-discontinuos.md`: el comienzo del `siFuera` calza y no se repite). Propuesta:
`docs/etapa19/propuesta-verbal-filosoficos.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-verbal/textos-filosoficos-y-cientificos.js` (sin commitear en la rama
  `a/etapa-19-parte-1`): 4 ideas (texto-cientifico, metodo, texto-filosofico, contraejemplo) con 60 ejemplos, 16 hojas de
  «Así se resuelve», los 24 textos de «Ahora tú» (6 por idea, los distintos que salen en 200 semillas), 4 predicciones,
  4 «En el mundo», la historia, el glosario y el laboratorio (5 mesas). También su prueba propia.
- La práctica `plantillas/textos-filosoficos-y-cientificos/` (24 textos con 4 trampas cada uno, en sus 48 combinaciones
  ítem × tipo; `casos.json`, `papel.json`, juez `CLAVE`) y la plantilla vieja `textos-filosoficos-cientificos` (con
  `"rehacer": true`).
- Los bloques de la unidad en `nucleo/avance.js` (`prediccionTFC`/`estudiadaTFC` en `REHECHAS_E6`; `mesaInformeTFC` y
  `mesaAmistadTFC` con `mesaRetirada`) y sus dos pruebas en `nucleo/avance.test.js`, contra la versión anterior de la
  unidad (`git show HEAD:…`).
- La app a 390 px con servidor propio en el puerto 4334 (`--entera --lector`, 93 capturas, sin pantallas de error ni md5
  repetidos).

**Cuentas rehechas** (scripts propios en `/tmp/claude-0/s/367334410867/scratchpad/etapa19/cierre-filosoficos/aud/`:
`dump.js` vuelca cada ejercicio como lo ve el alumno, sin las funciones de la unidad; el banco de la práctica se volcó
con 5000 semillas hasta ver las 48 combinaciones).
- Los 60 ejemplos, las 16 hojas, las 4 Predice, los 24 «Ahora tú» y los 4 «En el mundo», leídos contra su texto,
  alternativa por alternativa. Todos con una sola respuesta defendible (la tarjeta 05, la radio, era defendible a medias:
  ver la ronda 1 del lector).
- Las cuentas y los saberes que piden: 12 de 50 no es la mayoría; 10 contra 45 de cada 100; 300 > 240 vicuñas; 90 < 150
  huevos y junio con días más cortos que octubre (hemisferio sur, correcto); 8 contra 3 cm; 30 contra 6 visitas; julio
  es invierno en Juliaca; 08 es nota desaprobatoria; el aluminio no se pega al imán; el delfín es mamífero (decisión 10
  de la propuesta). Todo bien.
- Letras: nivel 3 por idea A B C D E · C D E A B · E A B C D · B C D E A (sin repetir lugar entre ideas); «Así se
  resuelve» A 4, B 3, C 3, D 3, E 3 veces en las 16 hojas.
- Los 24 textos de la práctica con su pregunta y sus 4 trampas, contra `CLAVE` y `casos.json`: todos defendibles.
- Validador con `calidad: 2` simulada, 200 semillas: 0 hallazgos (prueba propia). Fugas: dentro de azar ± 10 (pruebas
  propias de la unidad y de la práctica).

## Hallazgos

### Alta
Ninguno. Un alumno puede resolver todo y nada de lo que se enseña es falso.

### Media

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | Lección 19 y regla de Karma (un dato sin fuente se quita) | «En el mundo» de las 4 ideas y la historia | Fechas y cifras sin cotejar (no hay red): 1912 (Wegener), 1747, 1753, doce marineros, seis parejas, sidra (Lind), «hace unos 2300 años» (Aristóteles), 1963 y «unas tres páginas» (Gettier), 1665 y Henry Oldenburg (historia). Las fuentes citaban Britannica, la SEP y Wikipedia sin haberlas abierto. | Se cuentan sin fechas ni cifras: «a comienzos del siglo XX», «hace más de dos siglos», «varios enfermos… en grupos pequeños», «en la antigua Grecia», «en el siglo XX… un artículo muy breve», «en el siglo XVII»; Oldenburg sale. Cada `fuente` dice qué es y «falta cotejarlo en su fuente». |
| M2 | 13 y lección 15 (el comienzo del `siFuera` calza) | `FAM.conf` (RVR2): Predice 4 (hongo), «Ahora tú» de la idea 4 (loncheras de 5.º A); práctica `tarde` | «Es cierto que ese caso encaja con la afirmación» delante del hongo (no es planta), del alumno de 5.º A (no es de 5.º B) y de «Que confirma lo que dice la tutora» (Ana la desmiente). | Comienzo de la familia: «Es cierto que ese caso no va en contra de la afirmación», que vale para todas las de la unidad; en la práctica, `tarde` trae su comienzo propio («Bien que miraste el caso de Ana»), con un cuarto elemento opcional en las trampas de `R()`. |
| M3 | Estilo y lección 18 (el porqué no repite el comienzo) | `siFuera` de RVR2, RV8 y RV56 en la teoría y en la práctica | «…encaja con la afirmación, pero esa aula encaja, y no vuelve segura la afirmación» (11 porqués); «Es cierto que eso puede pasar en la vida, pero eso puede ser cierto / pensarse / pasar / ayudar» (1 en la teoría, 10 en la práctica); «Es cierto que eso podría ser un caso, pero eso es un caso que uno imagina / sería un caso» (5 y 2). | Porqués reescritos: «ese árbol encaja, y un caso que encaja no basta para probarla»; «el boletín no lo dice»; «se pide el sentido que da el mural, no un caso». |

### Baja

| # | Dónde | Evidencia | Qué se hizo |
| --- | --- | --- | --- |
| B1 | Idea 2, ejemplo 6 (focos) | «no se sabe cuál de ellas pesó más» (las cosas no pesan; los pollos sí). | «cuál de ellas los hizo pesar más». |
| B2 | Idea 4, RVR3 de «Ahora tú» y ejemplos | «no comen alfalfa: leen la afirmación desde engordar» (sujeto: los cuyes); igual, sin sujeto, en otros cuatro. | «eso es leer la afirmación desde…». |
| B3 | Idea 4, ejemplo 10 (desayuno) | «La trampa: A encaja con la afirmación» cuando A es «Que con Carlos queda probada la afirmación». | `FAM.conf.trampa`: «se queda con un caso que encaja, pero un caso que encaja no la vuelve segura para todos». |
| B4 | «Así se resuelve» de la idea 4 y ejemplos | «Lo escribe Don Hugo» (también «Don Celso», «Doña Alicia») a media oración. | «don», «doña» en minúscula (la tarjeta dice «De: don Hugo»). |
| B5 | «En el mundo» de la idea 1 | «Hoy se enseña con otro nombre: la tectónica de placas» (la tectónica no es otro nombre de la deriva). | «Hoy esa idea forma parte de lo que se llama tectónica de placas». |
| B6 | `nucleo/avance.js`, juegos de las ideas | Si un alumno tuviera un caso viejo guardado con la mesa `texto-filosofico` y `k: 5`, `juegosGuardados` lo devolvería como juego con valores que el juego nuevo no tiene (1 a 4). En la versión anterior cada idea tenía su mesa (`informe`, `amistad`), así que no debería existir. | Se anota; la regla general es de `app/teoria.js`, fuera del alcance. |
| B7 | Idea 2, «Así se resuelve» (cascos) | La respuesta «van juntos: la causa sigue abierta» es correcta para el texto, pero el casco sí protege en la vida. | Se deja: es lo que el texto permite; ningún paso dice que el casco no sirva. |
| B8 | Práctica `maiz` | «setiembre» en la práctica, «septiembre» en la teoría. | Se deja (las dos formas son correctas). |

**Regla 5 (contenido propio).** Ningún texto de la teoría ni de la práctica copia un autor ni trae una cita textual
atribuida a una persona real: los textos son de clubes, tutoras y vecinos ficticios; Aristóteles, Lind, Wegener y
Gettier van contados, sin cita, y la única cadena entre comillas de un autor real es el título del artículo de Gettier
en la `fuente`.

**Migración de las mesas retiradas** (`nucleo/avance.js` y su prueba). Correcta contra la versión anterior: en
`informe`, la oración de la hipótesis era la 3 (`PARTE[3]`) y pasa a la 4 de `cuaderno` (la del «quizá»); las demás, a
la 1; el reto viejo 0 («la oración que solo propone una explicación») pasa al reto 1 de `cuaderno` (`k === 4`), con sus
ayudas; los otros tres retos no tienen par y se quedan guardados sin mostrarse. `amistad` (oraciones 1 a 5) pasa a
`amigo` (casos 1 a 4) con `k: 1`, sin retos. Una sola vez (marcas), y nada se marca si no hay qué mudar. `REHECHAS_E6`
conserva «Ya la estudié» a quien terminó las dos ideas de antes. Las dos pruebas pasan.

## Lo que está bien y hay que copiar al molde
- Cada texto en su soporte (cuaderno, mural, folleto, grupo de mensajes), con quién lo escribe y para quién; los hechos
  reales solo en «En el mundo» y la historia.
- «No se puede saber» es correcta en unos ejercicios (la causa) y trampa en otros (lo medido), y la que duda es correcta
  cuando se pregunta por la hipótesis y trampa cuando se pregunta por lo comprobado.
- Cada Predice pide algo que el juego no mostró (lo que falta comprobar, el grupo elegido por cada uno, el uso común que
  choca, el caso de otro grupo).
- Juez aparte (`CLAVE`) en la teoría y en la práctica, y los motores de los juegos recalculados con tablas a mano.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `abre-calza` (verbal, ya propuesta el 10 dic) | El comienzo fijo de una familia es verdad para cada opción en que se usa («ese caso encaja» solo si encaja). | En parte: una lista de comienzos y una condición por familia (aquí, que el caso cumpla la condición). |
| `abre-repite` (ya propuesta) | El porqué no repite la idea del comienzo («encaja… encaja», «puede pasar… puede pasar», «un caso… un caso»). | Sí: la palabra clave del comienzo no vuelve en el porqué. Esta unidad la trae para sus tres familias. |
| `mundo-sin-cifras-sin-cotejo` | Si la `fuente` de «En el mundo» o de la historia dice que falta cotejarla, el texto no trae años ni cifras. | Sí: `/falta cotejar/` en la fuente → sin dígitos en los párrafos, la pregunta y sus opciones. |
| `color-de-leyenda` | Un estado pintado en Mira o en la regla significa lo mismo que en la leyenda del juego (el hongo en violeta decía «la pone a prueba»). | En parte: por idea, la marca `f` solo sobre lo que la leyenda llama violeta. |

## Correcciones (23 dic)

Cada una con su prueba, que falla con la versión anterior (comprobado con copias de los archivos de antes).

- **M1** (`textos-filosoficos-y-cientificos.js`): los cuatro «En el mundo» y la historia, sin fechas ni cifras; las
  preguntas de Wegener («con lo que se sabía en tiempos de Wegener») y de Lind («Porque probó con muchos enfermos», «los
  grupos se parecían») ajustadas; fuentes honestas. Lo que queda es saber escolar (Wegener, la amistad en Aristóteles, la
  Royal Society) o muy establecido y contado sin datos (Lind, Gettier): decidido por la sesión con la regla de Karma,
  Gerson revisa después. Prueba nueva: «auditoría: «En el mundo» y la historia sin años ni cifras sin cotejar».
- **M2, M3, B2, B3** (teoría y `plantillas/textos-filosoficos-y-cientificos/generador.js`): comienzo de RVR2 cambiado; 11
  porqués de RVR2, 6 de RV56, 11 de RV8 y 5 de RVR3 reescritos; `tarde` con comienzo propio. Pruebas nuevas: «auditoría:
  el comienzo de cada «siFuera» calza con su opción y el porqué no lo repite» (unidad) y «auditoría: las explicaciones
  no repiten su comienzo y el de «confirma» no es falso» (práctica). `casos.json` y `papel.json` no cambian
  (`papel-generador.js --revisar`: al día).
- **B1, B4, B5**: cambiados en el texto.
- Ronda 1 del lector: `rutinas/frio/razonamiento-verbal.textos-filosoficos-y-cientificos.md`.
- Pruebas: la de la unidad (51), la de la práctica (35) y `nucleo/avance.test.js`, en verde, y `contenido/teoria/teoria.test.js` (167) también; el validador con `calidad: 2`
  simulada sigue en 0.

Pendiente para Gerson: el cotejo de los cuatro «En el mundo» y la historia en su fuente (decisión 6 de la propuesta; las
fechas que se quitaron están en los comentarios del código para cuando se coteje) y la prueba del curso de verbal
(decisión 8).
