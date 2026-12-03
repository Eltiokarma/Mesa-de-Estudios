# Auditoría de contenido: «Resumen y síntesis» (razonamiento-verbal.resumen-y-sintesis)

3 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 13, `docs/metodo/unidad/cierre-delegado.md`), que no
escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md` §10, las reglas de
`docs/metodo/unidad/reglas-validador.md` (con `texto-crudo` y `distractor-valor`) y las 21 lecciones de
`docs/metodo/unidad/lecciones-e10-e11.md`, revisadas idea por idea. Propuesta: `docs/etapa13/propuesta-razonamiento-verbal.md`.
Lo que vio el lector en frío está en `rutinas/frio/razonamiento-verbal.resumen-y-sintesis.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-verbal/resumen-y-sintesis.js` (sin commit, en el árbol de trabajo). Son 5 ideas
  (suprimir, alcance, paráfrasis, relaciones, síntesis) con sus momentos: 75 ejemplos, 20 hojas de «Así se resuelve»,
  30 textos de «Ahora tú», 5 predicciones y 5 de «En el mundo». También su prueba propia.
- La práctica `plantillas/resumen-y-sintesis/`: el generador (15 textos, 3 por idea, con 4 trampas cada uno),
  `casos.json` y `papel.json`.
- Los códigos RVR1 a RVR3 de `docs/investigacion/razonamiento-verbal-ideas-erroneas.md`, su paso a
  `contenido/razonamiento-verbal/codigos.json` con `herramientas/codigos-verbal.js`, `prediccionRS`/`estudiadaRS` de
  `nucleo/avance.js` y las fichas del catálogo (`resumen-sintesis` y `resumen-y-sintesis`).
- La app a 390 px, con un servidor propio en el puerto 4587: primero `--entera --lector` para el lector, y después de las
  correcciones, 115 capturas `--entera`, sin pantallas de error.

**Cuentas rehechas.** Las hice con scripts propios en `…/scratchpad/e13/rv-cierre/aud/` (`dump.js`, `diag.js`, `gdiag.js`,
`fugas.js`, `len.js`), que leen solo el texto.
- A mano, leí cada texto contra cada alternativa: los 75 ejemplos, las 20 hojas, los 30 «Ahora tú», las 5 predicciones,
  los 5 de «En el mundo» y los 15 textos de la práctica con sus 4 trampas. Para cada trampa anoté qué error real
  comete (un detalle, una parte, borrar la condición, generalizar, ampliar, dar por seguro, negar, agregar, invertir,
  cambiar la relación, listar, juntar, cruzar o inventar un desacuerdo) y si también se podía defender como resumen.
- El juez es una tabla congelada en las pruebas (`CLAVE`): un trozo que solo trae la correcta de cada texto. Lo revisé
  clave por clave para que mida fidelidad y no solo forma.
- Fugas por idea, contra el azar más o menos 10 puntos: la más larga y la más corta (en palabras y en letras), la que
  más y la que menos repite el texto, y la que trae conector. En la teoría conté ejemplos, hojas, «Ahora tú» con 12
  semillas, Predice y «En el mundo». En la práctica usé 1 500 problemas por idea.
- Validador con `calidad: 2` simulada (200 semillas, en la prueba propia): 0 problemas.
- `codigos-verbal.js` arma exactamente el `codigos.json` del árbol. Los 150 códigos anteriores quedan iguales y solo se
  suman RVR1 a RVR3. La expresión nueva (`RV[DASCKPETR]?`) sigue leyendo los otros prefijos.
- El hecho de «En el mundo» de alcance (censo 2017, lengua materna: quechua 13,9 %, castellano 82,6 %, aimara 1,7 %,
  población de 5 años o más) no lo pude abrir en la fuente primaria: inei.gob.pe responde 403 o no resuelve desde la
  sesión. Las cifras coinciden con las fuentes secundarias que cita la unidad (El Comercio, UDEP), y la unidad ya lo dice
  con cautela. Queda para Gerson confirmarlo en el INEI.

## Hallazgos

### Graves (más de una respuesta defendible, o la correcta se adivina sin leer)
1. **Trampas defendibles como resumen.**
   - Suprimir, hoja 3 (losa): la correcta perdía un dato del aviso y otra alternativa lo conservaba.
   - Suprimir, «Ahora tú» de las pelotas: la correcta no decía que se devuelven.
   - Alcance, nivel 3 de las lluvias de enero: la trampa «una» era la oración 3 tal cual, y también cerraba la idea del
     texto.
   - Paráfrasis, hoja 2 (dentista): la correcta perdía el «solo».
   - Práctica, concurso de dibujo: el texto no aclaraba «un solo dibujo», y la trampa de generalizar se podía defender.
2. **Fugas en la teoría.** Con la versión original, por idea:
   - la más corta en palabras acertaba del 4 al 10 % (azar 25 %);
   - la más corta en letras, del 0 al 7 %;
   - la que más repite el texto, del 0 al 4 % en cuatro ideas. En suprimir es la fuga inversa que pedía mirar el
     encargo: la que más repite nunca es la correcta, así que se descarta sin leer;
   - la que trae conector acertaba el 50 % en alcance;
   - la que menos repite acertaba el 41 % en paráfrasis.

   La prueba propia solo medía «más larga» y «más corta» en total, y sin cota inferior.
3. **Fugas en la práctica.** Con la versión original (1 500 problemas por idea, azar 22 %):
   - en suprimir, la más larga acertaba el 2 % y la más corta y la que más repite, el 0 %;
   - en síntesis, la más corta y la que más repite acertaban el 0 %, y la que menos repite, el 36 %;
   - en relaciones, la que más repite acertaba el 38 %.

   En total, 23 reglas fuera de rango.

### Medias (el alumno se traba o duda)
4. **El juez medía forma en varias claves**, por ejemplo «Ambos», «Aunque», «Primero», «ella» o «prefieren». Esas claves
   confirman que la opción elegida es la que tiene esa palabra, no que conserve lo esencial. Pasan a ser el dato que
   conserva la correcta: «pocas tienen», «puede moverse», «causas distintas», «porque muchos», «le preocupa», etc.
5. **«En el mundo»: la correcta era la más larga en 4 de 5 ideas.** La app baraja el orden, pero no el largo.
6. **Explicaciones que no calzan con el texto**, las del lector: vacuna, notas, trampas de negación, certeza y
   desacuerdo, pedido de la tutora, examen oral, «sin juntarlos». El detalle está en el informe del lector.
7. **Ejemplos que contradicen su regla y relaciones inventadas**, también del lector:
   - el desfile quitaba una orden;
   - la feria de ciencias quitaba una lista que no era un ejemplo;
   - en la quinua se perdía el «hasta»;
   - el Juega de Cabana pedía una causa que el texto no marcaba;
   - los resueltos de Mañazo y Azángaro afirmaban causas sin «por eso»;
   - Datos de relaciones definía solo «aun así».
8. **Numeración**: en cuatro ideas, la tarjeta 11 decía «Pregunta 21/31/41/51 del simulacro».
9. **«Ilave» se lee «llave»** en la letra de la app.

### Menores
10. **Estilo que delata.** En algunas ideas, la correcta lleva «;» o «:» entre el 61 y el 76 % de las veces, porque es
    la que junta dos datos. No llega a fuga de una regla simple, pero un alumno atento lo puede aprender. Lo propongo
    como regla (abajo).
11. **En alcance, «la que no trae palabra absoluta» acierta cerca del 50 %.** Es propio de la idea: las trampas de
    generalizar, negar y dar por seguro deben traer «todos», «nunca» o «seguro». Se compensa con trampas de detalle y
    de agregar sin absoluto. Lo dejo anotado.
12. **El hecho del censo no está verificado en el INEI** (ver Cuentas).

## Lecciones 1 a 21, idea por idea
- 1, 2 y 7 no aplican: no hay ecuaciones ni números en dibujo. La prueba de «sin _ ni ^ crudos» pasa.
- 3: cada término de la regla (resumen, alcance, paráfrasis, relación, síntesis) se ve antes en Lee o en Juega.
- 4: «Ilave» se corrigió.
- 5: los «Vale si» empiezan por la condición.
- 6: los lugares, precios y horarios son del altiplano y creíbles. La concordancia se revisó a mano.
- 8: ninguna figura trae marcas antes de responder (M7, en la prueba).
- 9 y 10: los soportes (cartel, mensaje, mural, folleto) se reconocen, y en las 115 capturas nada se sale ni se encima.
- 11: la paleta de lectura (i, o, f) es la misma en todas las ideas (R9).
- 12: Datos traía el método en relaciones, y se corrigió.
- 13: la letra correcta está repartida (R2), y las fugas se corrigieron (graves 2 y 3).
- 14: una sola defendible (grave 1, corregido).
- 15: cada trampa sale de un código RV o RVR con su familia, y su explicación dice qué hace mal.
- 16: Predice pregunta lo que el texto permite.
- 17: los niveles suben (sí/no, luego 3 y luego 5 alternativas).
- 18: la voz de Iris dice lo que pasa en cada pantalla.
- 19: un hecho por idea con fuente; el censo, con cautela.
- 20: las misiones de Juega piden una combinación exacta y no se cumplen solas.
- 21: en `nucleo/avance.js` y su prueba, la unidad toca solo su bloque (`prediccionRS`, `estudiadaRS`); 72 de 72 pruebas
  pasan.

## Reglas que faltan en el contrato o el validador

| Regla propuesta | Qué mira | Por qué |
|---|---|---|
| `fuga-forma-por-idea` | En cada idea: la más larga y la más corta (palabras y letras), la que más y la que menos repite el texto, la que trae conector. Cada una entre azar − 10 y azar + 10. | Las fugas de esta unidad salían por idea y por abajo (0 %), no en total. Hoy solo la prueba propia lo mide. |
| `fuga-inversa` | Que ninguna regla de forma acierte menos de azar − 10. | La que nunca acierta también se descarta sin leer (la que más repite en suprimir). |
| `juez-fidelidad` | Que la clave congelada de cada texto sea un dato del texto que solo conserva la correcta, y no una palabra de forma («Ambos», «Aunque»). | Si no, el juez confirma la forma y no lo esencial. |
| `puntuacion-delata` | El porcentaje de correctas con «;» o «:» frente al de las trampas, por idea. | Estilo que se aprende sin leer el texto. |
| `numero-tarjeta` | «Pregunta N del simulacro» = número de la tarjeta. | El lector se confundió en cuatro ideas. |
| `datos-de-la-idea` | Que Datos no defina solo una de las relaciones que trabaja la idea. | Datos empujaba a «aunque» en tarjetas de «por eso». |

## Correcciones (3 dic)

Cada corrección tiene su prueba, y cada prueba nueva falla con la versión anterior. Lo comprobé con un espejo del árbol
que tenía el archivo original.
- **Grave 1.** Rehice las correctas de la losa, las pelotas, el dentista y las lluvias de enero (la oración 3 cambia a
  «En esas tardes, el cielo se pone muy oscuro», y la trampa «una» pasa a ser un detalle). En la práctica, el texto
  del dibujo dice «un solo dibujo». La clave del juez cambió en cada uno.
- **Grave 2.** La prueba de fugas ahora mide, por idea, la más larga y la más corta en palabras y en letras, la que más
  y la que menos repite el texto y la que trae conector, con cota inferior y superior. Con el original falla («la más
  larga acierta 8 %»). Retoqué unas 50 alternativas de suprimir, alcance, paráfrasis, relaciones y síntesis (correctas
  y trampas), sin cambiar qué error hace cada trampa. Resultado, en %:

  | Idea | Larga (pal.) | Corta (pal.) | Larga (letras) | Corta (letras) | Más repite | Menos repite | Conector |
  |---|---|---|---|---|---|---|---|
  | suprimir | 34 | 22 | 33 | 17 | 33 | 19 | 28 |
  | alcance | 22 | 20 | 31 | 19 | 24 | 19 | 32 |
  | paráfrasis | 19 | 22 | 30 | 22 | 30 | 26 | 32 |
  | relaciones | 17 | 24 | 30 | 22 | 28 | 17 | 28 |
  | síntesis | 30 | 19 | 20 | 19 | 19 | 22 | 21 |

  Todo queda dentro de 15 a 35 (azar 25).
- **Grave 3.** Reescribí los 15 textos de la práctica. Para que ninguna forma de opción quede sola en un extremo, cada
  extremo tiene una trampa gemela del mismo largo y la misma repetición. Añadí a `generador.test.js` una prueba por
  idea (1 500 problemas): la más larga y la más corta en letras, la que más y la que menos repite y la que trae
  conector, dentro de azar ± 10. Con el original falla. Resultado: todo entre 16 y 27 % (azar 22 %). Las palabras no
  se exigen, como en la prueba anterior, y la más larga en palabras de síntesis queda en 2 %: anotado para Gerson.
  Regeneré `casos.json` desde el juez y `papel.json` con `herramientas/papel-generador.js`.
- **Media 4.** Las claves del juez pasan a datos de fidelidad, en la teoría y en la práctica.
- **Media 5.** En «En el mundo» acorté la correcta o alargué las trampas de suprimir, alcance, paráfrasis y relaciones.
  La correcta ya no es la más larga en ninguna.
- **Medias 6 a 9.** Todas las notas del lector quedaron corregidas. El detalle está en «Correcciones de la ronda 1» del
  informe del lector. Hay tres pruebas «lector:» nuevas: número de tarjeta igual al de la pregunta; sin «Ilave», Datos
  de relaciones con causa, contraste y orden, y las mismas preguntas en Mira y La regla de paráfrasis; y trampas de
  familia sin «nunca», sin «da como posible» y sin «los dos dicen que sí». Las tres fallan con el original.
- **Menores 10 y 11.** Anotadas, sin cambio: son reglas propuestas.

**Decisiones que tomé en lugar de Gerson** (se pueden revertir):
- Ilave pasa a Yunguyo.
- «Así se resuelve» va de 16 a 19 en todas las ideas.
- Las trampas de desacuerdo se explican con «coinciden en lo principal».

**Queda para Gerson.**
- Confirmar en el INEI la cifra del censo.
- Decidir si la regla de puntuación («;» y «:») y la de fugas por idea van al validador común.
- La más larga en palabras de síntesis en la práctica (2 %).
- El formato del nivel 2, donde «La trampa» y el descarte repiten la idea (`app/teoria.js`).
