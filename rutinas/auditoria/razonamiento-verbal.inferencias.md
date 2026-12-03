# Auditoría de contenido: «Inferencias» (razonamiento-verbal.inferencias)

3 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 14, `docs/metodo/unidad/cierre-delegado.md`), que no
escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md` §10, las reglas de
`docs/metodo/unidad/reglas-validador.md` (con `texto-crudo` y `distractor-valor`) y las 21 lecciones de
`docs/metodo/unidad/lecciones-e10-e11.md`, revisadas idea por idea. Propuesta: `docs/etapa14/propuesta-razonamiento-verbal.md`.
Lo que vio el lector en frío está en `rutinas/frio/razonamiento-verbal.inferencias.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-verbal/inferencias.js` (sin commit, en el árbol de trabajo): 4 ideas
  (dicho-o-inferido, necesaria-probable, implicito, intencion-global) con 60 ejemplos, 16 hojas de «Así se resuelve»,
  24 textos de «Ahora tú», 4 predicciones, 4 «En el mundo», la historia, el glosario y el laboratorio. También su prueba
  propia.
- La práctica `plantillas/inferencias/`: el generador (12 textos, 3 por idea, con 4 trampas cada uno), `casos.json` y
  `papel.json`.
- `prediccionINF`/`estudiadaINF` de `nucleo/avance.js` y su prueba, la línea de plantillas de la ficha del catálogo y la
  entrada en «rehacer» de `plantillas/lectura-verbal/plantilla.json`.
- La coherencia con Resumen y síntesis (por integrar), Eliminación de oraciones, Sentido contextual, Tema e idea
  principal y Tipología textual: códigos RVR2/RVR3, «pista», «idea principal», «intención», «deducir».
- La app a 390 px con un servidor propio en el puerto 4604: primero `--entera --lector` (93 capturas, md5 sin repetir;
  la única que salió en «Abriendo la teoría…» se rehízo), y después de las correcciones, todas las partes en claro y
  oscuro, celular y pantalla ancha.

**Cuentas rehechas.** Con scripts propios en `…/scratchpad/e14/rv-cierre/aud/` (`dump.js`, `textos.js`, `fugas.js`,
`tune2.js`), que leen solo el texto armado.
- Leí cada texto contra cada alternativa: los 60 ejemplos (las 20 frases de nivel 1 con su Sí/No incluidas), las 16
  hojas, los 24 «Ahora tú» (los distintos que salen de 200 semillas: 6 por idea), las 4 predicciones, los 4 «En el
  mundo» y los 12 textos de la práctica con sus 4 trampas. Para cada trampa anoté su error (copia, posible, choca,
  generaliza, saber del mundo, da por seguro, regla al revés, no se atreve, una parte, el tema, una postura citada) y si
  un alumno exigente podía defenderla.
- Las horas y los días, a mano: bus de las 9 con unas cinco horas (las 2 de la madrugada), jarabe cada ocho horas desde
  las 6 (las 2 de la tarde), lancha de las 7 con unas tres horas (las 10), turnos de media hora desde las 3, riego cada
  siete días desde un lunes, pasaje de un sol a mitad (50 céntimos), primer viernes el 4 (el 11 es el segundo), charla de
  10 a 10 y media antes de las 11, función de 7 con dos horas (las 9). Todas bien.
- El juez de cada prueba (`CLAVE`, un trozo que solo trae la correcta) lo revisé clave por clave: mide lo que dice la
  inferencia, no la forma.
- Fugas por idea, contra el azar ± 10 puntos, **en palabras y en letras**: la más larga, la más corta, la que más y la que
  menos repite el texto, la que trae conector, «probable», «no se sabe» o «nada», «antes» o «ya», la que pide, la que
  informa; y, aparte, la que trae palabra absoluta, la que niega y la que nombra a una persona. En la teoría, sobre
  ejemplos, hojas, «Ahora tú», Predice y «En el mundo». En la práctica, 1 500 problemas por idea.
- Validador con `calidad: 2` simulada (200 semillas, en la prueba propia): 0 problemas antes y después.
- Ecuaciones a 390 px (`herramientas/ecuaciones-ancho.js` contra el puerto 4604): 35 pantallas, 286 renglones, todo cabe.

## Hallazgos

### Graves (la correcta se adivina sin leer, o se aprende algo falso)
1. **Fugas de largo en palabras en la práctica.** El constructor midió el largo solo en letras. En palabras, con 1 500
   problemas por idea (azar 23 %):
   - dicho-o-inferido: la más larga acertaba el 4 % y la más corta el 35 %;
   - implicito: la más larga, el 7 %;
   - intencion-global: la más larga, el 2 %, y la más corta, el 45 %.

   Con la regla «descarta la más larga» se ganaba casi siempre en intención.
2. **«En el mundo» de la idea 1, un hecho que ya no es cierto.** Decía que en la Unión Europea «un jugo puede decir
   “sin azúcar añadida”». Desde la Directiva 2012/12/UE, a los jugos de fruta no se les puede agregar azúcar y la
   declaración dejó de permitirse en ellos (transición hasta 2015-2016). El anexo del Reglamento 1924/2006 sigue igual
   para los demás alimentos. Además, «muchos compradores leían…» no tenía fuente.

### Medias (el alumno se traba o duda)
3. **Ocho «siFuera» con dos «pero»** («Bien que viste el patrón del texto, pero un mes de casos apoya la conclusión, pero
   no la vuelve segura»). Uno estaba roto: «Es cierto que podría pasar, pero podría ser, pero la oración no lo supone».
   Pasaba en Predice 2 y 4, en «Ahora tú» (combi, pan de anís, chompas/papas, canal, feria de ciencias) y en la práctica
   (Umayo, bolsas, lluvia). La familia abre con «…, pero» y el porqué repetía el «pero».
4. **«Sin internet» (Ahora tú, idea 3): una explicación falsa.** «Que antes sí tenían internet en el aula» se marcaba como
   contradicción («“seguimos” supone lo contrario»). No choca: «seguimos sin» supone que ayer tampoco había, no que nunca
   hubo.
5. **«Llamas del fundo» (Ahora tú, idea 2).** La trampa «Es seguro que la llama se escapó» abría con «Bien que viste el
   patrón del texto», pero el texto es una regla más un caso: no hay ningún patrón.
6. **Predice 4 (calle sin luz): «¿cuántas caídas más?» sin antecedente.** El relato decía «volví caminando» y nadie se
   caía. Ahora: «Anoche me caí al volver por la calle Arequipa.».
7. **Frases que un alumno exigente discute.**
   - Feria de semillas (nivel 1): «Quien llegue en el bus de Juli encontrará la feria abierta». El bus llega todos los
     días y la feria es el domingo.
   - Pan del día: «a las 7 y media, la tienda aún no tiene pan». Puede tener pan de ayer.
   - Truchas: la E se descartaba por «lago» frente a «laguna» (lo vio también el lector).
8. **Lo que vio el lector en frío** (ver `rutinas/frio/`):
   - la misión de implícito pedía una «oración» cuando los botones son palabras;
   - el violeta de intención no se entendía;
   - «contradicho», «sin respaldo» y «fuerza justa» no se definían;
   - «Ilave» se lee «llave»;
   - «deje la botella descartable» se podía entender como «tírela»;
   - las tarjetas 11–15 decían «Pregunta 21…45»;
   - «Octubre seco» decía «muchos años» sin número;
   - en Guaman Poma, la trampa de la historia era casi defendible.
9. **Datos del mundo poco creíbles** (lección 6). «Octubre fue el mes más seco» no vale en el altiplano: llueve desde
   octubre, y lo seco es junio y julio.
10. **Coherencia con Sentido contextual: «deducir».** Sentido contextual define «deducir» como «sacar del texto algo que
    no está dicho con esas mismas palabras». Aquí, lo dicho con otras palabras es **dicho**, no inferido. Inferencias
    agregaba además «deducir» y «se deduce» como formas de su «deductiva», así que dos entradas del curso marcaban la
    misma palabra.

### Menores
11. La leyenda de la idea 1 decía «naranja: lo que choca con el aviso», pero el naranja también pinta «Posible».
12. Glosario, «probable»: «Que lo más seguro es que pase, pero no es seguro». Suena a contradicción.
13. Historia (Grice): «La panadería cierra a las 7» → «entiende que todavía puede ir a comprar». Faltaba la mitad de la
    implicatura: en casa no hay pan.
14. Machu Picchu: «estaba escrito el nombre de Agustín Lizárraga». La inscripción, con carbón, decía «Lizarraga 1902»:
    el apellido y el año.
15. Credibilidad: algunos avisos públicos nombran a un alumno («Ana es escolar» en un cartel de combi, «Wilmer está en
    5.º» en la puerta del aula de música, Mario en la puerta del coliseo, Pedro en el mural de la casa de la cultura,
    Abel en un cartel de la plaza).
16. «Coro» (práctica): la correcta «No se sabe si Sara es del coro o si no es así» estaba mal redactada.
17. Fugas de marcas en la teoría, medidas con mi conjunto (sin repetir los «Ahora tú» y con «En el mundo»):
    - idea 2, «la que dice probable»: 35 % (azar 25 %);
    - idea 2, «la que trae palabra absoluta»: 13 %. La correcta de una conclusión segura nunca dice «seguro», porque el
      código de la unidad lo prohíbe.

    La prueba propia (su conjunto) da todo dentro de ± 10.
18. Fugas de marcas propias en la práctica, fuera del contrato:
    - dicho: la que niega acierta el 34 %;
    - fuerza: la que nombra a una persona, el 33 %;
    - implícito: la que niega, el 9 %;
    - intención: la que pide (contando «Lograr»), el 38 %, porque dos de los tres textos cierran con un pedido.

**Fuentes de «En el mundo» e historia.** Desde la sesión no abren eur-lex, legislation.gov.uk ni inei. Lo verifiqué por
búsqueda y cotejo de varias fuentes:
- **Reglamento 1924/2006, anexo** («sin azúcares añadidos» y «contiene azúcares naturalmente presentes»): confirmado. La
  Directiva 2012/12/UE confirma que no vale para jugos (hallazgo 2).
- **Cisnes negros:** Juvenal, *Sátira* VI, «rara avis… nigroque simillima cygno». De Vlamingh, río Swan, enero de 1697.
- **Bingham, 1911:** familias en los andenes y un niño que lo guió (lo cuenta el mismo Bingham). Lizárraga llegó el
  14 de julio de 1902 y dejó la inscripción con carbón en el templo de las Tres Ventanas; Bingham la anotó en su diario.
- **Guaman Poma:** «casi 1 200 páginas» (Biblioteca Real, GKS 2232 4º; otras fuentes dan 1 180 o 1 189). Pietschmann
  la halló en Copenhague en 1908. Dirigida a Felipe III. Los «unos cuatrocientos dibujos» (398 según la literatura) no
  los vi en una fuente primaria: «unos» basta.
- **Grice:** William James Lectures, Harvard, 1967 («Logic and Conversation», publicado en 1975). Es inglés. Con la
  Stanford Encyclopedia como fuente.

## Lecciones 1 a 21, idea por idea

| Lección | dicho-o-inferido | necesaria-probable | implicito | intencion-global |
| --- | --- | --- | --- | --- |
| 1–2 ecuación aparte, sin «_» | bien (ecuaciones-ancho: todo cabe) | bien | bien | bien |
| 3 nada antes de presentarlo | «contradicho» sin definir → corregido | «sin respaldo», «fuerza justa» → corregido | bien | bien |
| 4 doble sentido | bien | bien | bien | «deje la botella» → corregido |
| 5 «Vale si» | bien | bien | bien | bien |
| 6 números creíbles | bien | octubre seco → junio | bien | bien |
| 7–10 dibujo | el soporte es el texto; nada adelanta la Predice | igual | igual | igual |
| 11 colores | paleta de lectura; naranja de la leyenda → corregido | bien | bien | violeta de la leyenda → corregido |
| 12 Datos sin el paso | bien (definiciones) | bien | bien | bien |
| 13 no se adivina | práctica en palabras → corregido | bien en la teoría (probable 35 % con mi conjunto: menor) | práctica → corregido | práctica → corregido |
| 14 una sola defendible | feria, pan → corregido | truchas, llama → corregido | internet → corregido | Guaman Poma → corregido |
| 15 distractor con su error | dos «pero» → corregido | ídem | «podría pasar, pero podría ser» → corregido | ídem |
| 16 Predice calculable | bien | bien | bien | «caídas» sin antecedente → corregido |
| 17 niveles suben | 1 → 2 → 3 (Sí/No, 3, 5 opciones) | igual | igual | igual |
| 18 voz de la mascota | bien | bien | bien | bien |
| 19 «En el mundo» | jugo → compota | bien | inscripción precisada | historia vs. intención afinada |
| 20 misión exacta | una combinación, no cumplida al abrir (prueba) | igual | misión decía «oración» → «palabra» | igual |
| 21 bloque propio | `prediccionINF`/`estudiadaINF`: solo su bloque, prueba en verde | | | |

**Coherencia con las unidades vecinas.**
- **RVR2/RVR3** (Resumen y síntesis): mismo sentido. «Volver segura una conclusión que no lo es» y «dar vuelta una
  relación». En Inferencias, RVR3 es leer una regla al revés (si A, entonces B → si B, entonces A). La descripción de
  RVR3 en `docs/investigacion/razonamiento-verbal-ideas-erroneas.md` («la causa por el efecto, el orden de dos hechos o
  quién hace qué») podría sumar «o una regla (si A, B → si B, A)». Queda para quien integre la investigación.
- **«pista»:** Sentido contextual la define para el curso (la parte que decide una acepción). Aquí va `local: true` (la
  oración que sostiene una inferencia). Las dos son «la parte del texto que permite sacar algo»: no se contradicen.
- **«idea principal» y «tema»** (Tema e idea principal): Inferencias no los redefine. La trampa «tema» de la idea 4
  («dice de qué habla el texto, pero no qué busca») usa «tema» en el mismo sentido.
- **«intención»** (aquí) y **«propósito»** (Tipología textual) son la misma idea con casi la misma definición. No chocan.
  Si Gerson quiere un solo término, la regla de Tipología («tomar partido») y la de aquí («informar, pedir, convocar,
  advertir o convencer») ya se complementan.
- **«deducir»** (hallazgo 10): se corrigió lo que toca a esta unidad (la «deductiva» ya no marca «deducir» ni «se
  deduce»). La definición de Sentido contextual («no dicho con esas mismas palabras») choca con «dicho: con esas u otras
  palabras», y queda para esa unidad (fuera de mi alcance).
- **Eliminación de oraciones:** también nombra Machu Picchu, pero por otro hecho. No define términos de esta unidad.

## Reglas que faltan en el contrato o el validador

| Regla propuesta | Qué pide | ¿Automática? |
| --- | --- | --- |
| `fuga-palabras` | La medida de fugas de largo va en palabras **y** en letras. Aquí, en letras daba bien y en palabras, 2 % y 45 %. | Sí: la prueba de fugas de cada generador verbal suma las dos medidas. |
| `sifuera-dos-pero` | Un `siFuera` armado con «abre, pero porqué» no lleva otro «pero» en el porqué. | Sí: una expresión regular sobre todos los `siFuera` (con las semillas del validador) y las explicaciones de la práctica. |
| `numero-tarjeta` (ya propuesta en Resumen y síntesis) | «Pregunta N del simulacro» es el número de la tarjeta. | Sí. Aquí volvió a pasar en tres ideas. |
| `glosario-forma-repetida` | Dos entradas del curso no marcan la misma forma («deducir»). | Sí: `nucleo/glosario.js` ya junta las formas; falta avisar si se repiten entre entradas. |
| `familia-encaja` | La trampa «da por seguro un patrón» (RVR2) solo va donde el texto trae casos repetidos. | En parte: mirar «últimos», «seguidos», «durante» en el texto. Lo hace la prueba propia de esta unidad. |

## Correcciones (3 dic)

Cada una con su prueba: el bloque «Auditoría y lector en frío» de
`contenido/teoria/razonamiento-verbal/inferencias.test.js` (8 pruebas que fallan con la versión anterior; lo comprobé
corriendo la prueba nueva contra una copia de la teoría original) y dos pruebas nuevas en
`plantillas/inferencias/generador.test.js`, más la medida en palabras dentro de la prueba de fugas por idea (las tres
fallan con el generador anterior).

1. **Fugas en palabras (grave).**
   - Se reescribieron las correctas y algunas trampas de los 12 textos de la práctica, con el mismo sentido y la misma
     familia. En cada idea, la correcta empata en largo con una trampa en un texto, y en otro queda segunda.
   - Ahora todas las reglas de forma quedan entre el 16 % y el 27 % por idea (azar 22 %), en palabras y en letras.
   - La prueba de fugas por idea mide también palabras.
   - El juez (`CLAVE`) se actualizó y `casos.json` y `papel.json` se rearmaron. Mi juez da la misma respuesta en los
     16 casos.
2. **«En el mundo» 1 (grave).** El ejemplo pasa a una compota de manzana con «sin azúcares añadidos». La fuente nombra
   las dos declaraciones del anexo. «Muchos compradores leían…» pasa a «Quien lee rápido puede sacar de la etiqueta algo
   que ella no obliga». Prueba: el hecho no nombra un jugo.
3. **Dos «pero».** Los porqués se reescribieron sin «pero» («sin volverla segura», «nombra el canal sin mostrarlo»…).
   Prueba en la teoría y en la práctica.
4. **Sin internet.** La trampa es ahora «Que ayer sí había internet en el aula» (esa sí choca con «seguimos»).
5. **Llamas.** La trampa es ahora de saber del mundo (RV8): «La llama es del fundo, porque en Lampa casi todas llevan
   cinta». Prueba: toda trampa RVR2 de «Ahora tú» va con un texto de casos repetidos.
6. **Predice 4.** «Anoche me caí al volver por la calle Arequipa.», con Mira y la clave del juez al día.
7. **Feria de semillas** («Quien llegue el domingo…»), **Pan del día** («aún no tiene el pan del día») y **Truchas**
   («En todas las lagunas, las truchas ponen huevos en mayo»).
8. **Lo del lector en frío:** todo corregido (detalle en `rutinas/frio/`).
9. **Octubre → junio**, con «doce años».
10. **«deducir»:** se quitó de las formas de «deductiva». Lo de Sentido contextual queda anotado arriba para esa unidad.
11. **Menores corregidos:**
    - leyenda del naranja: «lo que choca o no tiene apoyo»;
    - «probable» en el glosario: «Que tiene apoyo para pasar, aunque podría no pasar»;
    - Grice: «entiende que en casa no hay pan y que todavía puede ir a comprarlo»;
    - Lizárraga: «En una piedra estaba escrito con carbón “Lizárraga 1902”…», con Bingham (1948) en la fuente;
    - Ana y Wilmer («Ahora tú», lo más visible) pasan a chats de familia;
    - la correcta de «coro».

**Quedó sin corregir (decidido por la sesión, Gerson revisa después).**
- Hallazgo 15: Mario, Pedro y Abel en avisos públicos. Es la forma de muchos textos de examen, y cambiar el soporte
  movía las claves y la numeración.
- Hallazgos 17 y 18: fugas de marcas fuera del contrato. «La que da por segura una conclusión segura» pediría relajar el
  código de la unidad (prohíbe palabras absolutas nuevas en la correcta). En intención, que la mayoría de los textos
  cierren con un pedido es fiel al examen.
- La descripción de RVR3 y la definición de «deducir» de Sentido contextual: fuera de mi alcance.

Pruebas tras las correcciones:
- `inferencias.test.js` y `plantillas/inferencias/*.test.js`: 70 en verde.
- `contenido/teoria/teoria.test.js` y `nucleo/glosario.test.js`: 173 en verde.
- La parte de Inferencias de `nucleo/avance.test.js`: en verde.
- `npm run catalogo` arma sin error.
- `node herramientas/papel-generador.js --revisar`: al día.
