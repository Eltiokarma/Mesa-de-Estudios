# Auditoría de contenido: «Lectura en inglés» (razonamiento-verbal.lectura-en-ingles)

23 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 19, `docs/metodo/unidad/cierre-delegado.md`), que
no escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md` §10, las reglas de
`docs/metodo/unidad/reglas-validador.md` y la auditoría de la unidad modelo (`razonamiento-verbal.textos-discontinuos`).
Propuesta: `docs/etapa19/propuesta-verbal-ingles.md`. El inglés se revisó como lo haría un profesor: gramática y
ortografía, nivel A2–B1, una sola respuesta defendible con el texto y distractores que salen de errores reales de
hispanohablantes (falsos amigos, cuantificadores, not stated frente a false).

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-verbal/lectura-en-ingles.js` (sin commitear en `a/etapa-19-parte-1`): 5 ideas
  (palabras-que-enganan, palabras-pequenas, main-idea, stated-or-not, infer) con 75 ejemplos, 20 hojas de «Así se
  resuelve» (4 distintas por idea en 200 semillas), 25 textos de «Ahora tú» (5 por idea en 200 semillas), 5 predicciones,
  la historia, el glosario (15 términos) y el laboratorio (5 mesas). También su prueba propia.
- La práctica `plantillas/ingles-por-idea/` (20 textos con 4 trampas, `casos.json`, `papel.json`, juez `CLAVE`) y la
  ficha del catálogo (la vieja `lectura-ingles` queda como segunda práctica, decisión 5).
- Los bloques de esta unidad en `nucleo/avance.js` (`REHECHAS_E6` con `prediccionLEI`/`estudiadaLEI`, y `mesaRetirada`
  de `palabras` → `palabras-que-enganan` y `stated` → `stated-or-not`) y sus dos pruebas.
- La app a 390 px con servidor propio (puerto 4333), `--entera --lector` (125 capturas, sin pantallas de error ni
  repetidas).

**Cuentas rehechas** (scripts propios en `/tmp/claude-0/s/367334410867/scratchpad/etapa19/cierre-ingles/aud/`: `dump.js`
vuelca los 75 ejemplos con su texto, `at.js` los «Ahora tú» y «Así se resuelve» distintos de 200 semillas, `resto.js` Lee,
Juega, Predice, Mira y Regla; ninguno usa las funciones de armado de la unidad).
- Los 75 ejemplos, las 5 Predice, las 20 hojas y los 25 «Ahora tú», leídos contra su texto alternativa por alternativa,
  con la clave rehecha a mano. Fuera de lo anotado abajo, todos con una sola respuesta defendible.
- Las pocas cuentas: 15 + 2 = 17 (My sister); 7:45 > 7:30 (Exam day); 21:00 es de noche; 8 < 10 (Swimming pool);
  5:00 → 4:00 es una hora antes; 6 huevos ÷ 2 = 3 vecinos (por eso «Every neighbor will get two eggs» no alcanza);
  19/20 (Brenda); de 8 a 12 contiene 10 (taller de la práctica); 20:00 < medianoche (piscina). Todas bien.
- Los 20 textos de la práctica con sus 4 trampas, contra `CLAVE`, y los 8 problemas del papel.
- Validador con `calidad: 2` simulada, 200 semillas: 0 hallazgos, 0 excepciones (prueba propia), antes y después de las
  correcciones. Fugas: la prueba propia las mide en la unidad y por idea, en palabras y en letras; todas dentro de azar
  ± 10 después de las correcciones (cada cambio de una correcta se volvió a medir).
- Historia: el Marco común europeo de referencia es de 2001 y su volumen complementario de 2020 (bien).
- Migración (`nucleo/avance.js`): las mesas viejas eran `palabras` (k: a Actually, b library, c used to, f few; 3 retos) y
  `stated` (k: stated/false/notstated, f: o1–o3; 4 retos), leídas de la versión de `HEAD`. La mudanza a la mesa de la
  idea 1 deja «Actually» en 2 y todo lo demás en 1 («library»), que son valores que la mesa nueva tiene; los retos de
  `palabras` no pasan (la mesa nueva no tiene retos equivalentes). `stated` pasa con sus mismos controles y sus 4 retos
  en el mismo orden, y la prueba los comprueba con la mesa de verdad. `REHECHAS_E6` conserva «Ya la estudié» a quien
  terminó las tres ideas de antes. Las dos pruebas de esta unidad en `nucleo/avance.test.js`, en verde.
- La regla de la idea 1: el constructor reportó que su captura mostraba la versión vieja con flecha. La versión actual
  dice «palabra + su oración = su sentido» (comprobado en el código y en la captura del 23 dic: el renglón parte después
  del «=»).

## Hallazgos

### Alta

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| A1 | Aprende algo falso | Práctica, ítem `sensible` (`plantillas/ingles-por-idea/generador.js`) | «Puppies are very sensitive to cold»: la clave era «Delicados ante el frío» y la trampa de falso amigo (RV54) era «Muy sensibles a los sentimientos», con «Bien que te fijaste en el parecido con el español, pero…». «Sensitive» es cognado de «sensible» (el falso amigo es «sensible» = sensato): la práctica enseñaba a desconfiar de un parecido que sí vale. | Correcta «Sensibles al frío» («aquí el parecido no engaña»); la trampa pasa a RVS6 (desconfiar del parecido): «Sensatos, que piensan bien», con «sensato se dice «sensible»». |

### Media

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 13 y lección «abre-calza» | `FAM.nd` y `FAM.cau`, en la teoría y en la práctica | El comienzo fijo del `siFuera` era falso para su opción: RV36 «Bien que no encontraste esa idea en el texto» delante de opciones que el alumno eligió como true (Book exchange, Norma, Bus timetable, Science project, Iván); RVA1 «Es cierto que las dos cosas están en el texto» delante de causas que el texto no nombra (un alumno rompió el baño, una huelga, la recompensa, que es alta, que el hijo no sabe cocinar). Lo mismo con RV13 en la Predice de la idea 3 («el texto nombra eso» ante «invite new students») y con RV1 «Es cierto que eso dice el texto, pero es verdad en la oración 2» (dos «Ahora tú»). | RV36 abre «Es cierto que eso no choca con el texto» (y su «trampa»: «no choca con el texto; pero ninguna oración lo dice: es not stated»); en las preguntas de false, comienzo propio («Bien que notaste que el cartel no nombra un café»). RVA1 abre «Es cierto que suena a una buena razón». Comienzo propio en la Predice 3; porqués de RV1 sin repetir el comienzo. |
| M2 | Inglés correcto | Idea 2, ejemplo 8 (Field trip); idea 5, ejemplo 15 (Exam day) | «All students need a permission signed at home»: «permission» es incontable. «Every postulante arrives before 7:00»: español dentro de una opción en inglés. | «a permission slip signed at home»; «Every applicant arrives…». |
| M3 | Una sola respuesta defendible | Idea 4, «Ahora tú» (Book exchange, Norma, Science project) | Tres correctas de true que no son lo que una oración dice: «Only those who bring a book take one» y «Only neighbors who ask will get eggs» (el «only» lo decide el alumno, no el texto: justo la trampa RV11 que la unidad enseña) y «The window plant got sunlight» (junto a la ventana no prueba sol: es inferencia, no statement). | «The exchange is only once a month» («the last Saturday of each month»), «Norma will share some of her eggs with neighbors», «A box kept one plant away from light». Para no abrir fugas («la que trae una palabra absoluta» bajaba a 10 %), Bus timetable pasa a «Only window 3 sells tickets», que la oración 2 dice con otras palabras. |
| M4 | Una sola respuesta defendible | Idea 3, ejemplo 11 (Volunteers wanted) | La correcta «The library needs young readers for children» agrega «young» (el aviso no pide jóvenes; «los jóvenes» es solo el destinatario del mural) y se lee como «lectores niños». | «The library needs volunteers to read to children». |
| M5 | 13 (la etiqueta de la respuesta) | Idea 4, ejemplo 9 (Computer room) | La pregunta pide el statement false y la respuesta decía «C: la que una oración dice». | `Q` acepta `si` propio: «la que una oración contradice». |
| M6 | 13 (lo que se juzga) | Idea 3, ejemplos 3 y 4 (nivel 1) | La tarjeta decía «Main idea:» en una pregunta de purpose («To invite neighbors…») y en una de título («Dogs»): confunde justo lo que la idea separa. | `Q` acepta `etq` propia: «Purpose» y «Title». |
| M7 | R1 / lección del modelo (el glosario se lee antes de jugar) | Glosario: «infer», «main idea» | «Si el bus salió a las 8:00 y llegaste a las 8:15, se infiere que lo perdiste» es la misión del juego de la idea 5. «The school opened a reading corner puede ser la main idea» es casi la propuesta C del juego de la idea 3, que cubre solo una oración (enseña lo contrario). | Ejemplos neutros: la tienda que cierra a las 6:00; «Our class cleaned the park and planted trees». |
| M8 | 10 (credibilidad) | Idea 3, «Ahora tú» (Mensaje de Kevin) | «We walked up a hill and saw the whole lake»: desde un cerro de Chucuito no se ve el Titicaca entero. | «saw the lake from above». |
| M9 | Orden y estilo de las trampas (lección 15) | Idea 1, «Ahora tú» (change, bill) | RV18 «Es cierto que la palabra suele significar eso, pero «bill» también es un billete»: repite la opción en vez de decir por qué falla. «Cambio de ropa» no es el sentido más común de «change». | «Un cambio de planes»; los porqués dicen qué pasa en la tienda o con el mozo. |
| M10 | Práctica: porqué que no calza | `taller` (nd), `agua` (con) | «The teacher gives paint to each child» → «el aviso no dice quién enseña»; «To say that July has the most rain» no choca con «less water in the reservoir». | «el aviso no dice si dan pintura»; «To say that there is more water in July». |
| M11 | Práctica: inglés y respuesta | `papa`, `llaves` | «Part becomes chuño» (telegráfico); «Students must ask for the key» agrega quién (el cartel está en la sala de profesores). | «Some turn into chuño»; «The key used to be elsewhere» («now in this box»), que además repasa «used to». |

### Baja

| # | Dónde | Evidencia | Qué se hizo |
| --- | --- | --- | --- |
| B1 | Idea 5, Juega (`bien`) | «ella llegó 8:15». | «El bus salió a las 8:00 y ella llegó a las 8:15: lo perdió.» |
| B2 | Idea 4, «Así se resuelve» (Lost and found) | «It was in the sports field»; la correcta dice «on». | «on the sports field». |
| B3 | Glosario, «suggest» | «No more chicken today sugiere que se acabó el pollo» es la respuesta de una hoja de «Así se resuelve». | «Bring an umbrella sugiere que puede llover». |
| B4 | Glosario, «not stated» | «Rosa has two brothers» es el statement C del juego de la idea 4. | «Luis has a bike es not stated si el texto solo habla de su colegio». |
| B5 | Cabecera de la teoría y propuesta | La lista de códigos omitía RV34 y RVA1. La propuesta se contradecía con sus decisiones (§3 «dos controles» en la idea 3 contra la decisión 11; §8 «papel de 10» y «`rehacer`: true» contra la decisión 5; «cinco mesas, una por idea» contra la decisión 10). | Cabecera y propuesta alineadas con lo construido. |
| B6 | Idea 2, ejemplo 13 (Bakery) y «Así se resuelve» | «few» contra «a few» como única diferencia entre B y E: la distinción es real y de examen, pero fina para A2. | Se deja: la regla y los Datos la dicen («few: pocos, casi ninguno»). |
| B7 | Idea 4, nivel 1 | «¿este statement es true según el texto?» con respuesta «No» junta false y not stated. | Se deja: el porqué de cada «No» dice cuál de los dos es. |

## Lo que está bien y hay que copiar al molde
- Los falsos amigos son de los que traban de verdad a un hispanohablante (embarrassed, library, actually, lecture,
  parents, college, record, realize, assist, introduce, pretend, rope, fabric, argument, success), y los cognados también
  salen como correctas («hospital», «soup»), así que «desconfiar siempre» también se castiga (RVS6).
- Las preguntas de las ideas 1 y 2 en español (la trampa del falso amigo solo existe frente al español) y las de las
  ideas 3 a 5 en inglés, como en San Marcos.
- Ningún aviso afirma un hecho del mundo sin fuente; los nombres van solo en chats y cuadernos.
- «Not stated» es la correcta en unos ejercicios y la trampa en otros, igual que «false».
- La migración de las mesas retiradas se prueba contra la mesa nueva de verdad (los retos viejos cumplen los nuevos).

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `abre-calza` (verbal, otra vez) | El comienzo fijo de una familia es verdad para cada opción que lo usa: «no encontraste esa idea» solo cuando la pregunta pide el false; «las dos cosas están en el texto» solo si la opción nombra dos hechos del texto. | En parte: la prueba nueva de esta unidad busca las frases que fallaron; una regla común podría pedir que cada familia declare en qué tipo de pregunta vale su comienzo. |
| `absoluto-en-correcta` | En una pregunta de true, la correcta no trae «only», «all» ni «every» que el texto no tenga: el alcance lo decide el texto, no la opción (la unidad enseña lo contrario como trampa RV11). | Sí: las mismas listas `ABS` y `absNuevas` que ya usa la trampa de alcance, aplicadas a la correcta. Choca con la fuga «la que trae una palabra absoluta»: el banco tiene que traer correctas con un absoluto que el texto sí dice. |
| `idioma-de-opcion` | Una opción en inglés no trae palabras del español (postulante, combi se acepta como préstamo). | Sí, con una lista corta de palabras españolas frecuentes en los textos. |
| `cognado-falso` | Una trampa RV54 (falso amigo) no puede caer en un cognado verdadero (sensitive/sensible, important, hospital). | No del todo: pide una lista de cognados verificados; se puede empezar por los de esta unidad. |

## Correcciones (23 dic)

Cada una con su prueba, que falla con la versión anterior (comprobado con copias de los archivos de antes: las 7
pruebas nuevas de la teoría y las 3 de la práctica fallan con la versión del constructor y pasan con la corregida).

- **A1** (`generador.js`, ítem `sensible`): correcta «Sensibles al frío», trampa RVS6 «Sensatos, que piensan bien».
  Prueba «auditoría: «sensitive» es cognado de «sensible»». `CLAVE` y `casos.json` al día.
- **M1**: `FAM.nd` y `FAM.cau` con comienzos que calzan en la teoría y en la práctica; comienzos propios en la Predice 3
  y la 4 y en `piscina`; porqués de RV1 reescritos. Pruebas «el comienzo del «siFuera» calza…» (teoría) y «el comienzo
  de cada explicación calza…» (práctica).
- **M2, M8, B2**: textos y opciones en inglés corregidos. Prueba «inglés correcto y creíble…».
- **M3, M4**: correctas nuevas, con el juez (`CLAVE` de la prueba) reescrito leyendo cada texto. Prueba «en idea 4, la
  correcta de una pregunta de true es lo que una oración dice…». Fugas medidas otra vez: todas dentro de azar ± 10.
- **M5, M6**: `Q` acepta `si` y `etq` propios. Prueba «la respuesta de una pregunta de false dice «contradice»…».
- **M7, B3, B4**: glosario. Prueba «el glosario no da la misión del juego de la idea 5…». `npm run catalogo` regeneró
  `app/datos/glosario/razonamiento-verbal.json` (solo cambian esos cuatro ejemplos en esta unidad).
- **M9, M10, M11, B1, B5**: cambiados en el texto. El papel de la práctica se regeneró con
  `herramientas/papel-generador.js` (cambia una alternativa del problema 3).
- Pruebas: la de la unidad (59) y la de la práctica (28) en verde; el validador con `calidad: 2` simulada sigue en 0;
  las dos pruebas de esta unidad en `nucleo/avance.test.js`, en verde; `papel-generador --revisar`, al día.

Decidido por la sesión, Gerson revisa después: la línea «Palabras:» en Datos (pedido del lector, ver
`rutinas/frio/razonamiento-verbal.lectura-en-ingles.md`) y el reemplazo de las correctas de M3, que cambian lo que pide
cada «Ahora tú» de la idea 4.
