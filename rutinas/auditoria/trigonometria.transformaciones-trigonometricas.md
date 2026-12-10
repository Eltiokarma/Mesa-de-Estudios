# Auditoría de contenido: «Transformaciones y series trigonométricas» (trigonometria.transformaciones-trigonometricas)

10 dic 2026. La hizo un auditor que no escribió la unidad (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`, Etapa 17).
Se revisó idea por idea contra `docs/plan-calidad.md` §3, `docs/molde-unidad.md` §10, `docs/metodo/unidad/lecciones-e10-e11.md`,
`docs/metodo/unidad/reglas-validador.md` y la §4 de `docs/revision-14-etapas.md`. Decisiones: `docs/etapa17/propuesta-trigonometria.md`.

**Qué se revisó.**
- **La teoría** (`contenido/teoria/trigonometria/transformaciones-trigonometricas.js`): las 6 ideas con sus 8 momentos, los 90
  ejemplos, el glosario (15 términos), el laboratorio (3 mesas), la historia y la cabecera.
- **La práctica:** `plantillas/trig-transformaciones/` (generador armado con los constructores de «Ahora tú», juez propio,
  20 casos, papel de 8) y la ficha de la escena vieja `transformaciones-trig` (con `"rehacer": true`).
- **Lo compartido:** `trf-01` y `trf-02` de la reserva de `catalogo/pruebas/trigonometria.json` y de `verificar.js` (las cuatro
  formas recalculadas a mano) y los tres códigos TRF nuevos; el bloque `TRF` de `nucleo/avance.js` (su prueba, en verde).
- **Validador con `calidad: 2` simulada** en 200 semillas: sin avisos al empezar y al cerrar.

## Cuentas rehechas aparte

Con un evaluador propio (`ev.js` en el scratch del auditor: tokenizador y descenso recursivo, ángulos en radianes, x como
variable en cinco valores) que **no usa** ni la unidad ni el juez de la plantilla; solo lee el texto que ve el alumno.

| Qué | Cuántos | Resultado |
| --- | --- | --- |
| «Ahora tú», 200 semillas por idea: la correcta es la pregunta; ninguna incorrecta vale lo mismo ni queda a menos del 2 % | 1200 casos, 4914 opciones | Todas las correctas bien. **7 distractores a menos del 2 %** (M4) |
| «Así se resuelve», 200 semillas por idea: la respuesta es el enunciado | 1200 casos | Bien |
| Cada igualdad de las soluciones, Mira, la regla, Lee y los 90 ejemplos (cadena «a = b = c», también con x) | todas | Bien (los únicos avisos eran «x = 45°», que no son cuentas) |
| Cuentas «… da N» y «… = N» de los `siFuera` de Predice, «En el mundo» y «Ahora tú» | 3714 explicaciones, 978 cuentas leídas | Bien, salvo las del tipo C de la idea 6 (M3) |
| Ejemplos de nivel 3 (30): valor de cada alternativa contra el error que nombra el resuelto | 30 | **6 explicaciones que no dan su alternativa** (M2) |
| Práctica, 400 semillas | 400 | Correctas bien; 4 distractores a menos del 2 % (M4) |
| Predice (6) y «En el mundo» (6) | 12 | Bien: 8 alturas en 45° suman 0 (8 sen 10° ≈ 1,39; las de arriba ≈ 2,55); sen 120° − sen 80° ≈ −0,12; cos 20° cos 40° cos 80° = 1/8; 23,4° · sen 10° ≈ 4,1°; cos 45° cos 22,5° cos 11,25° = 1/(8 sen 11,25°) ≈ 0,641 |
| `trf-01` y `trf-02`, las dos formas | 4 | Bien: cos 15° − cos 75° = √2/2; cos 195° − cos 75° = −√6/2; tan 30° y tan 40°, cada error con su valor |
| Misiones | 6 | Bien. La de la idea 4 (2 sen α cos β = 1,5) tiene una sola solución en la grilla (α = 60°, β = 30°), como dice su `bien` |

## Hallazgos

### Alta

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| A1 | 13 (datos que regalan) | idea 6, ejemplos 1 y 2 | «Simplifica E = cos x · cos 2x» con el dato «cos x · cos 2x = sen 4x / (4 sen x)»: el dato es la respuesta. Igual el 2 con tres factores. El validador no lo ve (`datos-respuesta` solo mira «lo que se pregunta = …» con valor) | El 1 trae solo sen 2x = 2 sen x cos x y el resuelto pone el seno de ayuda; el 2 trae la forma de dos factores y la extiende a tres |
| A2 | glosario-predice | glosario «cero entre cero» (idea 3) | Sus ejemplos eran «Con P en 20° y Q en 200°, las dos sumas valen cero» y «No vale 0 ni vale 1: no existe»: el caso exacto de la Predice de la idea 3 y su respuesta, con los dos distractores. El término aparece en la opción correcta de la Predice: tocarlo da la respuesta. La regla no lo ve porque la respuesta no es un número y no repite cuatro palabras seguidas | Otros dos casos (x = 90° y x = 45° en cocientes de ejemplos ya resueltos) |

### Media

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | Predice regala | idea 4, voz de Predice; idea 6, pregunta de Predice | La voz de la idea 4 decía «Ahora se suman avances, no alturas»: con el dato «el avance es el coseno», es la respuesta (cos 75° + cos 15°). La pregunta de la idea 6 traía la fórmula («fue sen 8x entre 8 sen x»), y Predice va sin fórmula | Voz: «¿Qué cambia si los dos factores son cosenos?». Pregunta: «el producto de los avances de tres focos fue un cociente de dos senos» |
| M2 | Distractor con su cuenta | 6 ejemplos de nivel 3 | idea 1 ej. 12, D (4 sen 40° cos 30° cos 10°): «multiplica cos 30° por cos 10°» da 2 sen 40° cos 30° cos 10°. idea 2 ej. 15, B: «pierde un signo al transformar cos x − cos 7x» da −4 sen 4x sen 2x cos x, no B. idea 2 ej. 11, C (2 sen 20°): «no reemplaza sen 30° por 1/2» no da 2 sen 20°. idea 3 ej. 12, C (−tan 5x): ningún error da ese valor. idea 4 ej. 11, C (2 cos 6x): «suma los términos con 6x» no da eso. idea 6 ej. 14, B (sen 40°/16): sin el último coseno sale sen 40°/8 | Explicaciones reescritas con el error que da el valor; alternativas nuevas donde no había error: −tan 3x (invierte la fracción), 2 cos 6x + cos 4x + cos 2x (suma los productos), sen 40°/8 |
| M3 | Distractor con su cuenta | idea 6, «Ahora tú» tipo C (seno de ayuda puesto, con 2 o 4 delante) | En «2 sen 5° · cos 5° · cos 10°», la opción «sen 20° / 4» decía «con 2 cosenos son 4, no 8»: ni el 4 ni el 8 son los números a la vista (la correcta es sen 20°/2). Lo mismo en `pot` cuando hay un número delante | La explicación agrega lo que queda abajo con el número de adelante: «…; con el 2 de adelante, abajo quedan 2, no 4». También en el generador de la práctica |
| M4 | Distractor a menos del 2 % | idea 5, «Ahora tú» C y B; idea 6, C; práctica | «1 / sen 5°» contra cot 5° (0,4 %), «1 / sen 7,5°» contra cot 7,5° (0,9 %), «sen 80° … / sen 10°» contra «sen 90° … / sen 10°» (1,5 %), «sen 10°» contra «sen 20° / 2» (1,5 %) | Los dos fijos cambian a un error de medio paso (sen 85°/sen 10°, sen 82,5°/sen 15°, SUM-MITAD); `distinto` y `nv` descartan un distractor a menos del 2 % de la correcta o de otro. En la unidad y el generador |
| M5 | Una letra, un sentido | ejemplos de nivel 3 de las seis ideas | E es la expresión (tabla de letras) y también la alternativa E: «**E** pierde el 2 de la fórmula», «**E**: E = 1/2» | «La alternativa **E** …» en los seis resueltos; la respuesta dice «**E**: 1/2». Decidido por la sesión (Gerson revisa después): no se cambia la letra de la expresión, que usan todos los generadores |
| M6 | «En el mundo» con fuente | idea 6 | «La primera fórmula exacta de π … la primera que se conoce». MacTutor (leído en la fuente, 10 dic) dice «as far as is known, the earliest infinite representation of π»: la más antigua forma infinita, no «la primera fórmula exacta». «Cada cifra nueva costaba años de cuentas» exagera | Hecho: «Un producto sin fin que da π»; texto con la cita de St Andrews y su cautela («la forma infinita de escribir π más antigua que se conoce») |
| M7 | Ecuación partida después de «=» | idea 3, Mira paso 2; idea 6, regla | Las dos que dejó el constructor: fracción = fracción ancha | Mira 2 muestra solo el cociente transformado (el texto dice que es el de las dos sumas). La regla va en dos renglones: «E = cos x · cos 2x ⋯» y «E = sen 2ⁿx / (2ⁿ sen x)» |

### Baja

| # | Dónde | Evidencia | Qué se hizo |
| --- | --- | --- | --- |
| B1 | idea 3, Lee «Antes de dividir» | Avisa que entre cero no se divide justo antes de una Predice de cero entre cero. Es un hecho general, no el caso | Se deja |
| B2 | idea 3, ejemplo 5 | Los Datos traen cos 270° = 0 y cos 90° = 0: casi el paso entero de un ejemplo de nivel 1 | Se deja: son valores notables de tabla |
| B3 | idea 2, ejemplo 5 | «¿qué signo tiene…?» con respuesta «Negativa: …» (concuerda con «resta», no con «signo») | Anotado |
| B4 | «Ahora tú», ideas 1, 2, 5 y 6 | Dos distractores distintos que valen lo mismo («2 sen 140° cos 60°» y «sen 140°»). Los dos son incorrectos y se ven distintos | Se deja |
| B5 | Así se resuelve, «sentido» | «su cociente es unos 1, igual que 1» | Anotado |
| B6 | «En el mundo» 1 a 5 | No se pudieron abrir en su fuente (la red de la sesión no llega a ecfr.gov ni a los demás). Son hechos de libro (pulsaciones, etimología de solsticio, trifásica, bandas laterales de AM) o con «unos» (los 10 600 espejos de Cerro Dominador) | Quedan para verificar con red; ningún número del hecho decide una respuesta |

## Lo que está bien y hay que copiar al molde

- Un juez propio (`plantillas/trig-transformaciones/juez.js`) que lee el texto que ve el alumno y prueba la unidad y la práctica
  sin usar su código, más la prueba «la correcta no es la central en más del 40 %» (fugas de forma en distractores que
  cambian un solo rasgo).
- El generador de la práctica armado copiando los constructores de «Ahora tú» (una sola fuente de cuentas). Lo que se
  corrige en la unidad hay que copiarlo a mano o rearmarlo (`docs/etapa17/wip-trigonometria/`): esta auditoría lo hizo a mano
  en los dos sitios.
- Las alturas y los avances de la rueda como objeto de todas las ideas: la semisuma y el coseno de la semidiferencia se leen
  del triángulo OMP.

## Reglas que faltan en el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `datos-es-respuesta` | Ninguna línea de Datos de un ejemplo es «X = R» con R la respuesta del ejemplo (comparando el texto sin espacios) | Sí: es lo que hace la prueba nueva de la unidad; generalizable |
| `glosario-predice-caso` | El glosario de una idea no trae el caso de la Predice (sus mismos números) junto a una frase de su respuesta, aunque la respuesta no sea un número | En parte: mismos números de la pregunta y alguna palabra de contenido de la respuesta |
| `distractor-cerca` en «Ahora tú» con 200 semillas | Ninguna opción a menos del 2 % de la correcta ni de otra | Sí, con un evaluador de expresiones como el del juez |
| `letra-alternativa-expresion` | Si la tabla de letras tiene A–E, el resuelto no nombra esa alternativa con la letra sola | Sí |

## Correcciones (10 dic)

Todo lo Alto y lo Medio, cada cosa con su prueba en `transformaciones-trigonometricas.test.js` (las cuatro pruebas nuevas
fallan con la versión anterior):
- **A1:** ejemplos 1 y 2 de la idea 6 con otros Datos y su resuelto paso a paso. Prueba «ni los Datos de un ejemplo ni el
  glosario traen la respuesta».
- **A2:** ejemplos nuevos de «cero entre cero». Misma prueba.
- **M1:** voz de Predice 4 y pregunta de Predice 6.
- **M2:** seis explicaciones y tres alternativas nuevas (la tabla de valores de la prueba propia se ajustó a «sen 40° / 8»).
  Prueba «cada error explicado da su alternativa».
- **M3 y M4:** en la unidad y en `plantillas/trig-transformaciones/generador.js`. El barrido aparte da 0 distractores a menos
  del 2 % en 1200 casos de «Ahora tú» y en 400 de la práctica. El papel, regenerado, no cambia.
- **M5:** «La alternativa **E**» en seis resueltos y la respuesta sin «E: E =». Prueba «la alternativa E no se confunde con
  la expresión E».
- **M6:** el hecho de Viète con su fuente y su cautela.
- **M7:** Mira 2 de la idea 3 y regla de la idea 6.

Pruebas al cerrar: la unidad, la práctica, `transformaciones-trig`, `nucleo/avance.test.js` y `catalogo/pruebas/pruebas.test.js`
en verde; validador con `calidad: 2` simulada en 0 (200 semillas).
