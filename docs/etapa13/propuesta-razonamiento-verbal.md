# Propuesta: «Resumen y síntesis» (`razonamiento-verbal.resumen-y-sintesis`)

3 dic 2026 · Etapa 13 del plan de calidad · Rama «Comprensión de lectura», después de Tipología textual y de Tema e idea
principal. Encargo: `docs/metodo/unidad/etapa-delegada.md` y `docs/metodo/unidad/lecciones-e10-e11.md` (criterio
delegado: nada espera el visto bueno de Gerson; la sección 10 dice qué se decidió y qué se descartó). Modelo de formato y
de unidad terminada: `docs/etapa12/propuesta-verbal.md` y `tipologia-textual.js`, con su auditoría y su lector en frío.

Leído: CLAUDE.md, `docs/plan-calidad.md` §3, `docs/metodo/unidad/` (etapa delegada, lecciones, reglas del validador),
la teoría actual de la unidad (v0.2.0, entera), su ficha del catálogo, su plantilla `resumen-sintesis` (formato lectura),
el informe de ideas erróneas del curso (RV1 a RV66 y la sección RVT), la investigación de ChatGPT
(`docs/investigacion/etapa13/razonamiento-verbal.resumen-y-sintesis.md`, por verificar), las preguntas de San Marcos
(`docs/datos/admision-unmsm.csv`), Tipología textual (mapa, idea 1 en código, glosario, laboratorio, prueba, auditoría y
lector) y los glosarios de Tema e idea principal, Eliminación de oraciones e Inferencias.

**Lo que pregunta la admisión, en corto.**
- **San Marcos** pregunta «el resumen más adecuado», «la síntesis del texto» y, en textos dobles, qué dicen los dos
  autores. Las trampas anotadas en el CSV son justo las fronteras de esta unidad: «resumen que omite al agente o añade
  datos no dichos», «demasiado general o con un término absoluto (solo)», «resumen parcial que omite un componente o
  restringe el alcance», elegir «un detalle, el caso inicial o una idea secundaria», y «síntesis que atribuye a un texto
  lo que dice el otro».
- **UNI:** el catálogo pone la unidad en la semana 15 (resumen literal, paráfrasis, resumen interpretativo y síntesis).
  En el repo no hay examen de verbal de la UNI: la forma de sus preguntas va como hipótesis, como en las unidades
  anteriores.
- **Errores con respaldo:** RV1, RV2, RV3 y RV43 (parciales), RV10, RV11, RV44, RV58, RV59, RV60 y RV61 (los de lectura
  que el informe ya registra). Los que no tienen estudio van como hipótesis con prefijo propio, RVR1 a RVR3 (sección 8).

Lo que tomo de la investigación: que resumir es suprimir, generalizar y construir (las macrorreglas de van Dijk), que el
alcance de una frase (algunos, todos, solo, a veces) es lo que más se pierde al resumir, que parafrasear no es copiar ni
agregar, y que la síntesis de dos fuentes conserva quién dice qué. Lo que descarto: su idea 1 (asunto e idea principal),
porque es de Tema e idea principal (`calidad: 2`); sus códigos COPI, DETA, INTE, etc., porque casi todos repiten
códigos que el informe del curso ya tiene (RV1, RV5, RV58, RV59); y su consejo de llamar «texto A / texto B» a las
fuentes: lo sigo al revés, como ella misma advierte, porque las alternativas usan letras (las fuentes se nombran por
quien escribe).

---

## 0. Diagnóstico de la teoría actual (v0.2.0) contra el contrato

- Tres ideas (alcance, paráfrasis, síntesis) con la pieza vieja `rv-texto`: no muestra el texto en su soporte (regla de
  Gerson del 17 nov: el objeto de la primera pantalla en verbal es el texto donde se lee).
- Colores c-d y c-h (verde y carmín), prohibidos en verbal desde la etapa 11.
- No enseña a suprimir (el primer paso de todo resumen) ni a unir dos ideas con su relación (resumen interpretativo).
- Usa un código sin registrar (RVR1) y su historia cita una «Matriz…» del CVC como fuente.
- Sin «Lee», «En el mundo», «Así se resuelve» ni «Ahora tú» con hojas de simulacro.

## 1. Las ideas en orden

| # | id | título | lo que el alumno puede decir al final |
|---|---|---|---|
| 1 | `suprimir` (nueva) | Quitar sin perder lo esencial | Un resumen quita los ejemplos y las repeticiones, pero no la condición, la excepción, la cantidad ni el plazo. |
| 2 | `alcance` (conserva id) | Resumir sin cambiar el alcance | Un resumen fiel dice lo mismo de las mismas cosas: no cambia «algunos» por «todos» ni «puede» por «siempre». |
| 3 | `parafrasis` (conserva id) | Decir lo mismo con otras palabras | Una paráfrasis cambia las palabras y conserva quién hace qué; no agrega, no quita ni invierte. |
| 4 | `relaciones` (nueva) | Unir las ideas con su relación | Al juntar dos ideas en un resumen, se conserva su relación (aunque, porque, por eso, primero y luego). |
| 5 | `sintesis` (conserva id) | Sintetizar sin borrar voces | Una síntesis de dos fuentes dice en qué coinciden y en qué no, y conserva quién dice qué. |

Las tres que conservan id cambian su Predice: van a `REHECHAS_E6` (sección 8).

## 2. La primera pantalla de cada idea

Siempre la pieza `rv-soporte`, con el texto en su lugar y quién lo escribe:
1. El aviso de la biblioteca, pegado en su puerta (la bibliotecaria a los alumnos).
2. La nota del taller de lectura en el mural del colegio.
3. El mensaje del grupo de padres sobre Rosa, con versiones.
4. El periódico mural del club de Ciencias sobre la cosecha de quinua.
5. Dos papeles en el mural: la carta del club de lectura y la respuesta de la bibliotecaria.

## 3. La misión de «Juega»

1. Tachar todo lo que el aviso puede perder sin dejar de decir lo mismo (el ejemplo y la repetición, sin tocar la
   condición ni el plazo). Una sola combinación de las 16 la cumple.
2. Armar el resumen fiel de la nota con dos controles (cuántos alumnos; qué dice de leer). Una de nueve.
3. Hallar la versión del mensaje que agrega algo que el original no dice, y tocar la parte que lo agrega.
4. Elegir la relación entre «llovió menos» y «la cosecha fue mayor», y qué la explica. Una de ocho.
5. Encontrar la síntesis que borra la voz de la bibliotecaria.

## 4. La predicción de cada idea (sin Datos)

Cada una es un caso que el juego no mostró:
1. Un aviso del comedor con una excepción («a la una, salvo los martes, a las doce») y un ejemplo del menú: el resumen
   fiel conserva la excepción.
2. «No todas las papas nativas resisten la helada»: el resumen fiel dice «algunas»; las trampas dicen «ninguna», «todas»
   o agregan.
3. Una paráfrasis de «El club de ajedrez le ganó al equipo de Juliaca en la final»: la fiel cambia el orden y la voz;
   la trampa más fuerte usa las mismas palabras con los papeles invertidos.
4. Dos hechos en orden (en marzo pintaron las aulas; en abril subieron las notas) que el texto no une con un «porque»:
   la fiel conserva «primero… luego…».
5. Dos fuentes que se complementan (caminar al colegio: la salud, según la profesora de Educación Física; el pasaje y
   el tráfico, según el municipio escolar): la fiel dice que los dos lo recomiendan por razones distintas.

## 5. Qué es «dato» en esta unidad y qué no se da

Datos de los ejemplos, de «Así se resuelve» y de «Ahora tú»: definiciones (qué es un resumen, una paráfrasis, una
síntesis, qué es el alcance de una frase). Nunca el paso («la excepción no se quita») ni la respuesta. Predice sin
Datos, como en las unidades verbales anteriores.

## 6. Colores y símbolos

La paleta de lectura de verbal, sin cambios: turquesa (i) = lo que se conserva o la evidencia; naranja (o) = lo que
engaña, sobra o cambia; violeta (f) = la versión fiel o la respuesta; raya de tinta = lo tachado. Sin verde ni carmín;
marcas con fondo, sin subrayado (`estado.fondo`). Sin letras de fórmula (`letras: {}`).

## 7. Ejemplos resueltos (15 por idea)

- Nivel 1: un texto y un resumen (o una paráfrasis, o una síntesis) en la tarjeta de abajo: «¿Es fiel? ¿Por qué?».
- Nivel 2: tres alternativas (la fiel y dos trampas de errores distintos), con «La trampa».
- Nivel 3: la hoja del simulacro con cinco alternativas; cada letra A–E una vez por idea, sin repetir lugar entre ideas.
- «Así se resuelve»: cuatro hojas de simulacro por idea (cada letra cuatro veces en la unidad). «Ahora tú»: seis textos
  con cuatro opciones, distintos de los ejemplos.

## 8. Práctica, códigos y datos del mundo

**Qué existe:** `resumen-sintesis` (formato lectura, solo de esta unidad): pasa a «Más mesas del tema» con `rehacer`.

**Qué falta:** generador propio `plantillas/resumen-y-sintesis/` (formato «predicciones»), dos tipos por idea
(`TIPOS_POR_IDEA`): uno de nivel 2 (cuatro opciones) y uno de examen (cinco). Banco de textos propios, separado del de
la teoría; cada incorrecta lleva el código de su error. `casos.json` con un juez aparte; `papel.json` con
`herramientas/papel-generador.js resumen-y-sintesis`.

**Familias de distractores y su código** (dos incorrectas de una misma pregunta no comparten familia):
detalle RV1 · solo una parte RV3 · borra la condición RVR1 · generaliza de más RV11 · muy general RV2 · posibilidad
por certeza RVR2 · negación de más RV10 · agrega lo no dicho RV58 · invierte la relación RVR3 · relación cambiada RV44 ·
lista sin relación RV43 · acuerdo falso RV60 · autoría cruzada RV59 · desacuerdo donde coinciden RV61.

**Códigos nuevos, como hipótesis** (sección «Resumen y síntesis (códigos RVR, etapa 13)» del informe del curso;
`herramientas/codigos-verbal.js` lee también las filas RVR, cambio mínimo en archivo compartido):

| Código | Error |
| --- | --- |
| RVR1 | Al resumir se borra una condición, una excepción o un plazo |
| RVR2 | Se cambia una posibilidad («puede», «a veces») por una certeza |
| RVR3 | Se invierte la relación: la causa por el efecto, o quién hace qué |

**En el mundo** (verificado con búsqueda web, 3 dic; ninguno está en `scratchpad/hechos-usados.txt`):
1. La Hoja Resumen de un crédito (Ley 27768 y reglamento de transparencia de la SBS): la tasa de costo efectivo anual
   (TCEA) junta la tasa, las comisiones y los gastos. Un resumen que se queda con la tasa omite lo esencial.
2. Censo 2017 (INEI): el 13,9 % de la población de 5 años o más declaró el quechua como lengua materna. El censo
   preguntaba por una sola lengua materna: decir «solo el 13,9 % habla quechua» cambia el alcance. La cifra se confirmó
   en fuentes secundarias (prensa y universidades que citan al INEI): se dice con cautela.
3. «Elemental, mi querido Watson» no está en los relatos de Conan Doyle; Holmes dice «Elementary» en «The Crooked Man»
   (Britannica; Quote Investigator): una cita que se fue cambiando al repetirla.
4. Matthews (2000), «Storks Deliver Babies (p = 0.008)», Teaching Statistics 22(2): en 17 países de Europa, más cigüeñas
   van con más nacimientos; lo explica el tamaño del país, no las cigüeñas.
5. La política del punto de vista neutral de Wikipedia: un artículo presenta de forma justa y proporcionada las posturas
   publicadas, y dice quién sostiene cada una.

**Prueba del curso:** verbal no tiene banco en `catalogo/pruebas/`: no se agregan ítems. **Prueba propia:**
`contenido/teoria/razonamiento-verbal/resumen-y-sintesis.test.js`.

**Avance:** bloque en `REHECHAS_E6` de `nucleo/avance.js` con las marcas `prediccionRS` y `estudiadaRS` (libres según
grep), `cambian` y `antes` = alcance, parafrasis, sintesis; prueba en `nucleo/avance.test.js`.

## 9. Lo que se corrigió en las unidades verbales anteriores y aquí se evita desde el principio

- La opción que más palabras repite del texto, la más larga y la más corta no aciertan más que el azar + 10 puntos
  (medido por la prueba propia, en la unidad y por idea).
- Cada descarte de una hoja de examen dice por qué esa alternativa falla, contra el texto, con su propio `por`.
- Quien firma un cuaderno o un mensaje no aparece en tercera persona como sujeto del texto; un chat no lleva título ni
  «Para».
- Las reglas tienen su leyenda en la ecuación (qué es cada color), porque la regla no muestra la leyenda del juego.
- Ningún término de otra unidad sin presentar: no se usan «idea principal», «tema central», «inferencia», «premisa»,
  «tesis» ni «argumento»; se dice «lo esencial», «lo que el texto dice», «se deduce».

## 10. Decisiones tomadas (Gerson revisa después)

1. **Cinco ideas, dos nuevas (suprimir y relaciones).** Elegida: seguir los cuatro temas del catálogo (resumen literal,
   paráfrasis, resumen interpretativo, síntesis) y partir el resumen literal en «quitar» y «no cambiar el alcance»,
   porque son los dos errores que más anota San Marcos. Descartada: la idea de «asunto e idea principal» de la
   investigación (ya es de Tema e idea principal).
2. **Las fuentes de la síntesis se nombran por su autor, no «texto A / texto B».** Motivo: las alternativas usan letras
   y el alumno confundiría «A» la fuente con «A» la alternativa. Descartada: la forma de San Marcos tal cual.
3. **Códigos nuevos RVR1 a RVR3 como hipótesis.** Motivo: borrar la excepción, volver certeza una posibilidad e invertir
   la relación no tienen un código propio en el informe; RV10, RV11 y RV44 se acercan, pero miden otra cosa. Descartada:
   meterlos dentro de RV11 o RV44.
4. **«En el mundo» de la idea 2 con el censo y cautela.** La cifra del INEI (13,9 %) se confirmó solo por fuentes que la
   citan; la página del INEI no se pudo abrir desde la sesión. Descartada: una cifra de otro país mejor documentada,
   porque esta es peruana y explica justo el alcance.
5. **El juego de la idea 1 sin tarjeta de resumen debajo.** La tarjeta cambia de alto con cada oración tachada y movería
   la figura; la lectura en vivo dice qué se pierde. Descartada: la tarjeta «frase» con el texto que queda.
6. **Práctica en una plantilla nueva (`resumen-y-sintesis`).** La vieja (`resumen-sintesis`, formato lectura) queda en
   «Más mesas del tema» con `rehacer`, como en las unidades anteriores.
