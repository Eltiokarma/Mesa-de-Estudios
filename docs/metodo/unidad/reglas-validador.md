# Reglas del validador para una unidad con `calidad: 2`

Léelo antes de marcar una unidad con `calidad: 2`. Desde el 19 nov 2026 (Etapa 5), al poner esa marca corren, además
del formato de siempre, las reglas de esta lista. Salen de lo que los auditores (`rutinas/auditoria/`) y los lectores en
frío (`rutinas/frio/`) encontraron una y otra vez en las 15 primeras unidades.

- **Dónde están:** las de la teoría, en `nucleo/teoria-reglas.js` (las llama `Teoria.problemas`, que corre en
  `contenido/teoria/teoria.test.js`). Las del papel, en `herramientas/papel-reglas.js` (prueba:
  `herramientas/papel-reglas.test.js`).
- **Cuándo corren:** solo con `calidad: 2`. Una unidad en proceso no las ve. En el celular del alumno no corren nunca.
- **Cómo se lee una falla:** `idea 3 (resultante) ejemplo 6: [letras-datos] en Datos, «B» sin decir qué es…`. Entre
  corchetes va el nombre de la regla, que es el de esta lista.
- **Cómo probar tu unidad:** `node --test contenido/teoria/teoria.test.js` y `node herramientas/papel-reglas.js` (lista
  los hallazgos del papel).

## Reglas de la teoría

| Regla | Qué pide | Cómo se cumple |
| --- | --- | --- |
| `glosario-predice` | El glosario de una idea (`simple`, definición y ejemplos de los términos que la idea estrena) no trae el valor ni la frase que responde su Predice. | Si Predice pregunta por 5 dobleces y la respuesta es «32 capas», ningún ejemplo del glosario dice «con 5 dobleces quedan 32 capas». Usa otro caso (2 dobleces, 4 capas). Tampoco va la respuesta escrita entera, ni cuatro palabras seguidas de ella. El valor se busca cuando la respuesta es un número de dos cifras o más (o con decimales o fracción); una respuesta de una cifra la revisa el auditor. |
| `antes-predice` | Nada de lo que se lee antes de Predice la responde: las tarjetas de «Lee», la consigna y la voz del juego, la misión (su texto, su `bien` y su `pista`) y la leyenda. | No escribas la respuesta entera ni la cuenta que la da («… = 25 m²»). |
| `letras-datos` | Toda letra de una línea de `datos` (ejemplos, Predice, «Así se resuelve» y «Ahora tú») está dicha en ese mismo ejercicio o en la tabla de letras de la unidad. | Ver «La tabla de letras», abajo. |
| `letra-repartida` | La letra de la alternativa correcta se reparte. Se mide en toda la unidad, por separado en los ejemplos de nivel 3 con alternativas y en «Ahora tú», con los casos de 4 o 5 alternativas y solo si hay 10 o más: ninguna letra pasa del 40 % y ninguna falta. | Al escribir los ejemplos, lleva la cuenta de las letras: con 25 ejemplos de A a E, unas 5 veces cada una. En «Ahora tú» la app baraja las opciones; no hay que hacer nada. |
| `respuesta-letra` | En un ejemplo con `alternativas`, la respuesta dice cuál es la suya: por su letra o por su valor. Si da la letra, es la de la alternativa que dice su valor. | Con letra: `respuesta: [{ negrita: 'B' }, ', ', { v: 'c-f', t: '8 m' }]`, con «8 m» en la segunda alternativa. Sin letra: «AC = 17 cm», con «17 cm» en la lista (una sola alternativa calza). Donde la figura tiene puntos A, B, C va sin letra (ver la nota de abajo). |
| `alternativa-sin-explicar` | En un ejemplo con `alternativas`, el resuelto nombra cada alternativa incorrecta, por su letra o por su valor. | Por letra: «**A** resta en vez de sumar; **C** olvida la llevada…». Por valor: «15 cm le resta 2; 34 cm es el doble…». Si varias salen del mismo error, vale «las demás…» o «las otras…». |
| `figura-respuesta` | La figura de un ejemplo o de Predice no escribe el número que se pide. | Lo pedido va con «?». Se miran los números de dos cifras o más de la respuesta que no están en el enunciado ni en los datos; una marca de la escala de un eje (0, 20, 40…) no cuenta. |
| `datos-respuesta` | Los Datos no traen «lo que se pregunta = la respuesta». | Si se pregunta «¿cuánto vale cos 37°?», los datos no dicen «cos 37° = 4/5»: dan el triángulo 3-4-5 y la definición. Una tabla de valores entre los que se elige sí va. |
| `datos-consejo` | Una línea de Datos es equivalencia, valor, constante, definición o fórmula. Nunca un consejo. | No empiezan por «Recuerda», «Ojo», «Cuidado», «No olvides», «Ten en cuenta», «Fíjate», «Conviene», «Primero halla…». El aviso de una letra que choca sí va: «Ojo: aquí T es el período…». |
| `resuelve-repite` | Los 4 primeros casos de «Así se resuelve» no son ninguno de los 12 primeros de «Ahora tú» (mismo enunciado y, si lo llevan, mismo dibujo). | Que `resuelve.generar` y `ahoraTu.generar` saquen sus casos de listas distintas, o de tipos distintos. |
| `leyenda-visible` | Toda letra y todo color que nombra la leyenda del juego se ve en el juego. | La letra («θ», «v₀», «Δx») está escrita en la figura, la lectura, la consigna, la misión o un control, al abrir o en algún caso del juego. Si la leyenda dice «naranja», algo se pinta con `c-o` (turquesa `c-i`, violeta `c-f`, carmín `c-h`, verde `c-d`). Si la letra no está en el juego, su explicación va donde se usa. |
| `igualdad-falsa` | Toda igualdad entre números que ve el alumno se cumple: «−14 + 11 = 8», «2 · 0,63 = 1,25» o «2π² · 0,25 = π²» no. El resultado (el lado derecho) puede ir redondeado a los decimales que escribe; la cuenta de la izquierda se hace con los números tal como se ven. | Rehaz la cuenta con lo que se muestra. Si un número viene redondeado («1,73» por √3), el resultado va con «≈». Con π escrita, el número que la acompaña va exacto (8π/3, no 2,67π), y el paso de una unidad de ángulo a otra va exacto o con «≈» («5° ≈ 5,56ᵍ»). Una potencia de algo que no es un solo número lleva paréntesis: (2π)². Ver «Las igualdades que se leen», abajo. |
| `icono-respuesta` | El ícono de la unidad (`app/dibujos/<curso>.js`, el que se ve en la cabecera y en el mapa antes de predecir) no escribe la respuesta de ninguna Predice ni de ninguna misión de la unidad: ni su número ni su texto («Fe₂O₃» junto a «Fe³⁺», o un «12» cuando una Predice da 12). | El ícono dice de qué trata la unidad, no lo que el alumno va a descubrir: dibuja el planteamiento («Fe³⁺ + O²⁻», «?») y no el resultado. Se miran los textos de los `<text>` del ícono contra la opción correcta de cada Predice y el `bien` de cada misión: los números de dos cifras o más y los textos de tres caracteres o más (0, 1, 2 o un símbolo suelto no cuentan). No cuenta lo que ya dicen la pregunta y sus datos (o el texto y la pista de la misión), lo que también dice una opción incorrecta, ni una marca de una escala del ícono (0, 7, 14 del pH). |
| `texto-crudo` | Ningún texto que ve el alumno muestra restos de código ni cuentas o plurales sin pulir: «[object Object]», «undefined», «NaN», «Infinity», «null»; un «_» o un «^» crudo; un coeficiente 1 escrito («1π», «1x», «−1b», «1·x»); dos signos seguidos («+ −4», «− −2»); un plural con 1 («1 canicas», «1 veces»). Mira los mismos textos que `igualdad-falsa`, con «Así se resuelve» y «Ahora tú» en las semillas del validador, más el glosario. | Ver «El texto crudo», abajo. Casi siempre es un generador que no mira el caso del 1: «${n} ${n === 1 ? 'vez' : 'veces'}», el coeficiente sin el 1, el negativo entre paréntesis («4 + (−4)») o con el signo ya puesto («3x − 6»). |
| `distractor-valor` | Lo que la explicación de una opción incorrecta (su `siFuera`, en Predice, «Ahora tú» y «En el mundo») dice que da el error es el valor de esa opción, y nunca el de la correcta. | Si el `siFuera` cuenta el error con su cuenta («Sumaste 4 + 3 = 7», «eso da 26 cm», «así sale −9»), esa cuenta termina en el valor de la opción, con su signo. Ver «El valor de un distractor», abajo. |
| `mundo-predice` | «En el mundo» (`idea.mundo`, 28 nov) no trae la respuesta de la Predice de su idea ni la de las ideas que siguen: ni la frase, ni el valor con los números de la pregunta, ni la cuenta. Se miran el hecho, los párrafos con sus líneas, la figura, la pregunta, sus opciones con su `siFuera` y el porqué. **Corre con o sin `calidad: 2`** (es nuevo y no tiene excepciones). | El hecho usa la regla de su idea con otros átomos, otros números u otra situación; no adelanta lo que la idea siguiente hace descubrir (`docs/teoria.md`, 4k). |

### Letra o valor de una alternativa

Las alternativas llevan A–E como en el examen. **Donde la figura tiene puntos con letras, ningún resuelto nombra una
alternativa por su letra** (decisión de Gerson, `docs/etapa3/decisiones.md`, «Letras de las alternativas»): ahí la
respuesta y las explicaciones van por el valor («AC = 17 cm», «34 cm es el doble»). Por eso `respuesta-letra` y
`alternativa-sin-explicar` aceptan las dos formas. El validador no comprueba que una unidad con puntos evite las
letras: eso lo mira el auditor. La letra de la correcta, para `letra-repartida`, se deduce del valor cuando no se escribe.

### Las igualdades que se leen

`igualdad-falsa` (Etapa 6, 19 nov 2026) sale de la falla que más repitieron los auditores de la Etapa 5: una igualdad
escrita que es falsa en algunas semillas («−14 + 11 = 8», «8π/3 = 2,67π», «5° = 5,56ᵍ», «P(0) = 99» cuando vale 9). Mira
las que tienen números a los dos lados; «P(0) = 99» tiene una letra a la izquierda y sigue en la prueba propia de la
unidad (abajo, «Lo que sigue a mano»).

- **Dónde mira:** todo texto que ve el alumno. En cada idea: las tarjetas de «Lee», la consigna, la voz, la misión y la
  leyenda del juego, la lectura del juego en su grilla (hasta 3000 casos; si hay más, una muestra pareja), Predice con
  sus opciones y sus `siFuera`, Mira, la regla y su condición, los ejemplos (enunciado, datos, alternativas, resuelto y
  respuesta), y «Así se resuelve» y «Ahora tú» en las semillas del validador (60), con sus opciones, `siFuera` y
  solución. En la unidad: el glosario y las mesas del laboratorio (retos y lectura en su grilla).
- **Qué lee:** un tramo de números con +, −, ×, ·, ÷, /, potencias (2³ o { sup }), √, ∛, π, %, paréntesis y fracciones
  (también las de la ecuación, `{ frac }`, `{ sup }`, `{ raiz }`, `{ par }`), con coma decimal, miles con espacio y
  notación científica (4,1 × 10¹⁴). «4/3» pegado es una fracción (0,6 / 4/3 = 0,45); «2π/3» y «3√2» multiplican sin
  signo.
- **Qué no lee:** un lado con una letra (x − 3, P(0), 2x, v₀), con una operación dicha en palabras («15 % de 200»,
  «3 por 4», «sen 30°», «12 entre 4»), con una cifra tapada (8☐), una base (1054₍₆₎, «en base 6»), un múltiplo (7̊), una
  raya o un operador propio (2 ★ 3), una razón (2 : 3) o lo que alguien dice o cree («Un compañero dice que…»). Tampoco
  dos números sueltos («queda 5 = 9», «360° = 0°»), salvo que sean dos medidas de ángulo en unidades distintas.
- **Unidades:** se quitan si son las mismas a los dos lados, o si un lado es la cuenta sin unidad y el otro el
  resultado con una sola («2 · 3 = 6 m»). Si la cadena cambia de unidad (m/s y km/h), o el desajuste es justo un factor
  de 10, 100, 1000 con unidades de por medio (0,368 mm/s calculado en m/s), no se mira. Las de ángulo (°, ′, ″, ᵍ, ᵐ, ˢ,
  rad) se pasan a grados: «2π rad = 360°» se comprueba. El % de un solo lado vale como «entre 100» o como unidad.
- **Redondeo:** el lado derecho es el resultado y admite media unidad de su última cifra («√20 = 4,47 m/s²» está bien).
  El izquierdo, si es una cuenta, se hace con lo que se ve: «5 · 1,73 = 8,66 m» falla porque 5 · 1,73 es 8,65 (el
  mensaje dice qué número está redondeado). «≈» no se comprueba. Dos redondeos no valen con «=» aunque cuadren: el número
  que acompaña a π («2,67π») y el paso de una unidad de ángulo a otra («5,56ᵍ»).
- **Un mensaje por sitio:** si la misma falta sale en varias semillas o casos del juego, va una línea con el primero y
  cuántas más hay.
- **Cómo mirar más semillas:** con 60 no salen las faltas raras (la de Divisibilidad salía en 1 de cada 200 semillas).
  Para una auditoría: `Teoria.problemas(def, { semillas: 200 })`.

### El texto crudo

`texto-crudo` (3 dic 2026) sale de lo que los lectores en frío y los auditores de las etapas 10 a 12 encontraron una y
otra vez en los textos que arma un generador. La teoría pinta sus textos con `Ecuacion.html` (`nucleo/ecuacion.js`), que
**no convierte** «_» ni «^» de un texto: eso solo lo hace `conSub` en la práctica y el repaso (`app/practica.js`,
`app/repaso.js`), que no leen la teoría. El subíndice va como `{ sub }` o con ₀₁₂, la potencia como `{ sup }` o con ²³.
Por eso «_» y «^» se buscan solo en los textos sueltos, no en lo que arman `sub` y `sup`.

- **No es falta:** los subniveles de química («1s», «2p»), un numeral con cifras desconocidas («1a83», «1a₍₄₎»), una
  sustitución con espacios («4 · 1 · k», «1 · x²»), el 1 puesto a propósito junto a otros coeficientes de la misma forma
  («1x + 1x = 2x», «entre 1x, 2x y 3x», «x = 1x», «3·v + 1·v»), «__» suelto (el espacio para completar: «__ NaCl»), una
  fracción apilada con el signo arriba (`{ frac: ['−4', '5'] }` después de «+»), el 1 de una cuenta o de una lista
  («n + 1 términos», «su exponente más 1 opciones», «5, 2 y 1 sueltos»), el 1 que es un nombre («con la 1 ves mejor»),
  los singulares que terminan en «s» («1 mes», «1 lunes») y los verbos («1 contarías»). Con π no hay excepción:
  «2π · 0,5 = 1π m» es la falta.
- **No mira:** los textos de las figuras (SVG) ni el `simbolo` del glosario. El símbolo se escribe con «_» porque es la
  clave de la tabla de letras («a_c», «v_máx»), y la app lo muestra tal cual en la ficha del glosario: si se decide
  pintarlo con subíndice, el arreglo va en `app/teoria.js`, no en la unidad.
- **Cómo se arregla:** con el caso del 1 en el generador. Con 60 semillas no salen las faltas raras; para una auditoría,
  `Teoria.problemas(def, { semillas: 200 })`.

### El valor de un distractor

`distractor-valor` (3 dic 2026) es la parte barata de «la explicación de cada distractor da su valor», que antes iba
entera a mano (abajo). Los auditores encontraron `siFuera` que contaban el error con un resultado que no era el de su
opción, a veces el de la correcta. Rehacer el error no se puede sin el motor de la unidad: la regla mira solo lo que la
explicación **dice que da el error**.

- **Qué frase mira:** la que cuenta lo que hizo el alumno, con un verbo suyo en pasado («Sumaste…», «Usaste…»,
  «Dividiste…») o con «eso da», «así sale», «esa cuenta da», «tu cuenta da». El tramo va desde ahí hasta el fin de la
  frase (punto, punto y coma) o hasta donde empieza otra idea («pero», «como si», «porque», «que solo», «aunque»,
  «cuando», «en vez de», «y no», «, con», «, si»).
- **Qué pide:** si ese tramo termina en «= N» o «da N» (con su unidad), N es un número de la opción. Si la opción es una
  sola cantidad («−9», «26 cm»), también su signo. Si N es el de la correcta, el mensaje lo dice.
- **Qué no mira:** el resto de la explicación. El estilo de la casa es «Bien X = N. Pero …: … = M»: N es un paso bueno
  y M la cuenta correcta, y ninguno es el valor de la opción. Tampoco un N que ya está en la pregunta o en sus datos, un
  «= N» sin cuenta a la izquierda («Usaste h² = 144»: es un dato) ni una opción sin números.
- **Lo que se midió (3 dic):** la versión literal («el último número tras = o da debe ser el de la opción») marcó 2266
  explicaciones en las unidades con calidad 2, y la de «antes del primer pero», 707: todas bien escritas (el paso bueno
  o la cuenta correcta). Con la frase del error, la regla mira 5685 explicaciones en 200 semillas y no marca ninguna que
  esté bien. Lo demás sigue en la prueba propia de cada unidad, que rehace la cuenta del error.

### La tabla de letras

`letras-datos` busca en cada línea de Datos las letras de fórmula: una letra sola, con subíndice («t_e», «v_B»), con
«Δ» o griega. No cuentan las unidades («5 m», «m/s»), π, los puntos de una figura tras «∠» o «△», las palabras «a», «y»,
«o», ni, en química, las fórmulas (H₂O) y los subniveles (s, p, d, f).

Una letra está dicha si se cumple una de estas cosas:

1. **El enunciado la usa**: «Una fuerza de A = 50 N…».
2. **El recuadro la dice**: «D: la distancia al cerro», «Densidad: ρ = …», «la base n», «M es el punto medio», «x en
   metros», «con k la medida de una parte», «la distancia recorrida, d, …», «a, b ≥ 0», «g = 10 m/s²», o una glosa al final de la
   fórmula:
   «v = d / t (distancia entre tiempo)».
3. **Está en la tabla de letras de la unidad**, que se arma con:
   - `letras` de la unidad, el campo nuevo: `letras: { v: 'velocidad', t: 'tiempo', t_e: 'instante del encuentro' }`;
   - el `simbolo` de los términos de su glosario;
   - el `simbolo` de los términos del glosario de las unidades que pide: la cadena de `requiere` del catálogo dentro de
     su curso, más las unidades de otro curso que esa cadena pide directamente.
4. **Es una letra cualquiera de una identidad**: está a los dos lados de un «=» («(a + b)² = a² + 2ab + b²»), o dos
   veces en una frase sin «=».
5. **Es una componente**: «A_x», «A_y», «A_z», si «A» está dicha. Con subíndice en mayúscula («v_B»), si «v» está dicha
   y «B» se nombra suelta en el ejercicio («la combi B»).

La manera más corta de cumplir: escribe la tabla de letras de la unidad (molde, §0.4) en `letras`, en vez de dejarla
solo en el comentario de cabecera.

## Reglas del papel

Valen para toda plantilla (`plantillas/<id>/papel.json`) que sirve a una unidad con `calidad: 2`, en los problemas de
esa unidad. No entran el papel de lectura (formato `lectura`) ni, en `papel-datos` y `papel-unidad`, las escenas con
`rehacer`.

| Regla | Qué pide |
| --- | --- |
| `papel-unidad` | La respuesta lleva su unidad cuando la magnitud la tiene. Si la solución termina en «25 m/s», la respuesta no dice «25». |
| `papel-datos` | Cada problema da sus datos y fórmulas (contrato, punto 13): el campo `datos` (lista de líneas) o «Datos: …» al final del enunciado, como lo arma `herramientas/papel-generador.js`. |
| `papel-unidades` | Si la plantilla sirve a dos unidades o más, cada problema dice de cuáles es: `"unidades": ["fisica.movimiento-rectilineo"]`. |

## Excepciones: la lista de pendientes

Las faltas reales que estas reglas encontraron en las 15 unidades ya hechas no se corrigieron al escribir las reglas.
Están en `EXCEPCIONES`, con unidad, idea, motivo y fecha, en `nucleo/teoria-reglas.js` (47 líneas) y en
`herramientas/papel-reglas.js` (10 líneas). Mientras una falta está en la lista, la prueba no falla.

- La lista no es un permiso: es lo que queda por corregir en esas unidades. `Teoria.pendientes(def)` da las de una unidad.
- Quien corrige una falta borra su línea. Si no la borra, la prueba no falla, pero avisa: «excepción que ya no hace falta».
- Una unidad nueva no agrega excepciones. Si una regla marca algo que está bien (un falso positivo), se afina la regla,
  con su caso de prueba en `nucleo/teoria-reglas.test.js`.

## Lo que sigue a mano

Estas reglas se probaron contra las 15 unidades y no entraron, porque marcaban como falta más de un caso de cada diez
que estaba bien. Las revisan el lector en frío y el auditor.

| Qué revisar | Por qué no es automática |
| --- | --- |
| **Los niveles suben**: el nivel 2 no es la cuenta del nivel 1 con otros números. | Comparar enunciados sin sus números marcó 24 pares, y en la mayoría la dificultad estaba justo en los números (otra base, ceros en medio, potencias de bases distintas). |
| **La respuesta de un ejemplo lleva el color de su magnitud.** | 108 casos, 88 de ellos en dos unidades que no pintan la respuesta (Productos notables, donde el violeta tiene otro papel, y Estructura atómica). Falta decidir si esas dos cambian. |
| **La leyenda se ve al abrir el juego** (antes de mover nada). | Al abrir, 3 de 9 casos estaban bien: la letra sale al elegir otra opción del control. Entró la versión «se ve en algún caso del juego». |
| **La misión tiene una sola respuesta.** | No es general: hay misiones que se cumplen de varias maneras a propósito (las cinco salidas del MRU). El validador ya exige que no esté cumplida al abrir y que alguien la pueda lograr. |
| **La letra de una alternativa va en negrita y en tinta.** | Las unidades no coinciden: cuatro pintan la letra de la respuesta con el color de la magnitud y una prueba suya lo exige. Falta una decisión. |
| **Un código de error por distractor.** | En 29 de las 76 ideas (9 unidades) dos distractores de un mismo «Ahora tú» comparten código, casi siempre el mismo error con otro número. Marcarlo sería exigir un cambio de criterio, no encontrar una falta. |
| **Los Datos no dan el método ni el paso hecho** («regala la fórmula»). | Depende de qué practica el ejercicio. Automático solo el caso literal (`datos-respuesta`). |
| **La explicación de cada distractor da su valor** (rehacer la cuenta del error). | Hace falta el motor de errores de cada unidad. Automático: que el resuelto nombre cada alternativa, por su letra o su valor (`alternativa-sin-explicar`), y que la frase que cuenta el error termine en el valor de su opción (`distractor-valor`); la cuenta la rehace la prueba propia de la unidad. En los ejemplos, el resuelto que explica las alternativas («**B** suma…: 15 − 2 = 13») sigue a mano. |
| **Datos del mundo con fuente, medidas creíbles, colores por magnitud, rótulos que no se pisan, fidelidad de los ángulos.** | Necesitan tablas o geometría de cada unidad: siguen en la prueba propia de cada unidad y de cada pieza. |
| **Un resultado redondeado con «=»** («√20 = 4,47 m/s²», «10/3 = 3,33 s»). | `igualdad-falsa` lo deja pasar: en las 25 unidades con calidad 2 hay 76 distintas, casi todas en física, y es como se escribe en el examen. Solo marca los dos redondeos que los auditores pidieron con «≈» (el número que acompaña a π y el paso entre unidades de ángulo). Si se decide que todo redondeo va con «≈», se cambia una línea de la regla. |
| **Lo que dice el `siFuera` de una alternativa** («da N», «sale N», «queda N»: N es el valor de esa alternativa). | Entró solo la frase que cuenta el error (`distractor-valor`, 3 dic). La versión general se probó como regla `siFuera-valor` y no entró: de 205 `siFuera` con «da/sale/queda + número» en las unidades con calidad 2, 127 nombran otro número, y ninguno es una falta. El número es un paso intermedio o lo que debió salir: «busca qué número, al cubo, da 64», «con x = −2 queda −2 − 2», «cada exterior con su interior da 180°». La cuenta del error la rehace la prueba propia de la unidad. |
| **Una igualdad con letras** («P(0) = 99» cuando P(0) vale 9, «x = −3: P(0) = …»). | Hay que saber qué vale cada letra en ese caso: es la prueba propia de la unidad (`polinomios.test.js` compara cada igualdad con polinomios en varios valores de x). `igualdad-falsa` solo lee números. |
