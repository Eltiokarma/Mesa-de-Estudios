# Auditoría de contenido: «Campo y fuerza magnética» (fisica.magnetismo)

10 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 17, `docs/metodo/unidad/cierre-delegado.md`), que
no escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md` §10, las reglas de
`docs/metodo/unidad/reglas-validador.md`, las 21 lecciones de `docs/metodo/unidad/lecciones-e10-e11.md` y la §4 de
`docs/revision-14-etapas.md`, idea por idea. Propuesta: `docs/etapa17/propuesta-fisica.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/fisica/magnetismo.js` (rama `claude/etapa-17`): 6 ideas (iman-brujula, oersted,
  espira-solenoide, fuerza-carga, orbita, fuerza-cable) con sus 90 ejemplos, Lee, juego y misión, Predice, Mira, regla,
  «En el mundo», «Así se resuelve» y «Ahora tú», el glosario (18 términos), `letras` y las dos mesas del laboratorio.
  También su prueba propia.
- La pieza `nucleo/kit/piezas/fis-iman.js` (con `huecos`) y su prueba.
- La práctica nueva `plantillas/fis-magnetismo/` (18 tipos, `casos.json`, `papel.json` de 8, prueba con oráculo), la
  vieja `plantillas/magnetismo` (con `"rehacer": true`) y el papel de `plantillas/carga-en-campo/` (Datos nuevos).
- Los bloques compartidos: `prediccionMG`/`estudiadaMG` en `nucleo/avance.js` y su prueba; `mg-01` y `mg-02` en
  `catalogo/pruebas/verificar.js` y en la reserva de `catalogo/pruebas/fisica.json` (códigos `MG-…`); «tesla» en el
  glosario en lugar de «microtesla».
- La app a 390 px con servidor propio en el puerto 4715 (`--entera --lector`). La máquina estaba muy cargada (el
  servidor tardaba 18 s en servir `/app/`): la herramienta de capturas se copió al scratch con esperas de 90 s.

**Cuentas rehechas** (scripts propios en `/tmp/claude-0/s/810348975748/scratchpad/aud-fisica/scripts/`, sin el código de
la unidad: `plano.js` y `momentos.js` vuelcan lo que ve el alumno; `oraculo.js` rehace la práctica).
- Los 90 ejemplos, a mano desde el texto plano, con cada distractor de los 30 de nivel 3: todos bien y con su valor
  exacto (p. ej. oersted 14: 400 A deja cm, 0,04 A toma 0,001 m, 0,64 A sin 2π; orbita 12: 1,6 × 10⁻²² kg toma el
  tiempo de 1000 vueltas, 10⁻²⁴ sin dividir entre 2π; fuerza-cable 15: 0,25 mN/m suma las corrientes). Letras de nivel 3
  por idea: C A E B D · B D A E C · E C B D A · D B C A E · A E D C B · C A E B D (6 por letra).
- Las 6 predicciones (partir el imán; invertir la corriente a 4 cm y 4 A: 20 μT; 200 vueltas de 20 a 10 cm: el doble;
  campo a lo largo del haz: sin fuerza; doble rapidez: doble radio y mismo período; corrientes opuestas: se repelen),
  las 6 misiones (encima del centro el campo va a la izquierda; 4 A a 4 cm; 400 vueltas y 2 A en 20 cm: 5,03 mT; campo
  saliente para torcer hacia arriba; 2 mT para 2,5 cm con el electrón de 8,8 × 10⁶ m/s; 1,2 A para 0,12 N) y las lecturas
  iniciales (1,41 mT; 40 μT; 2,51 mT; 1,28 × 10⁻¹⁵ N; 5 cm y 35,7 ns; 0,04 N).
- Las 6 preguntas de «En el mundo»: aguja inclinable cerca del polo; 500 A a 10 m dan 10 μT (1 μT con d², 63 μT sin
  2π); 10 000 vueltas por metro para 1,5 T: 119 A (0,019 A, 1,19 × 10⁶ A); protón que baja en el ecuador con campo al
  norte: fuerza al este (v × B = (−z) × y = +x); hélice angosta; parlante 0,5 · 5 · 0,8 = 2 N (4 N, 0,08 N).
- 200 semillas de «Ahora tú» y «Así se resuelve» por idea: muestra de 30 enunciados distintos rehechos a mano (campos,
  sentidos con v × B, solenoides con π, períodos, hélices, alambres sostenidos, cables paralelos), todos bien; la prueba
  propia los rehace en 400 semillas con su oráculo.
- La práctica: 60 semillas por cada uno de los 18 tipos (1080) con un oráculo propio; 0 diferencias, cada explicación
  termina en el valor de su opción, ningún distractor a menos del 2 %. Los 8 problemas de su papel y los 8 de
  `carga-en-campo` rehechos a mano (2 cm; 8π × 10⁻⁸ s; 3 veces; 1600 V; hélice de 3 cm y 8π cm de paso; 120 V; 0,8 N;
  20 V y 20π V).
- La reserva: `mg-01` A (120 − 40 = 80 μT; 160, 40, 120) y B (80 − 20 = 60 μT; 100, 30, 80); `mg-02` A (4,71 μs; 14,14,
  1,57, 0,75) y B (5,03 μs; 10,05, 2,51, 0,8). Bien.

**Validador.** Con `calidad: 2` simulada y 200 semillas: 0 hallazgos antes y después de las correcciones.

## Hallazgos

### Alta

Ninguno. Ninguna cuenta mal, ningún sentido de fuerza o de campo al revés, ninguna figura que escriba lo que se pide.

### Media

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| M1 | 9 (orden) y lección 3 | idea 2 (oersted): ejemplo 14 (Datos y alternativa), ejemplo 15 (alternativa) y «Ahora tú» tipos 0 y 1 (Datos `D.espira` y opción MG-ESPIRA) | La idea del cable recto da la fórmula «en el centro de una espira de radio R» y explica distractores con «la fórmula de la espira», que se presenta en la idea 3. El alumno no sabe qué es una espira. | Quitar la espira de la idea 2 y poner otro error real: dividir entre la distancia al cuadrado (el mismo que ya usa «En el mundo» de esa idea). |
| M2 | 13 (glosario no regala la Predice) | glosario, «mano derecha», ejemplos | «Corriente hacia ti: antihorario» y «Corriente que se aleja de ti: horario»: el par es la respuesta de la Predice de oersted (invertir la corriente invierte el campo), y el glosario se abre antes de predecir. `glosario-predice` no lo ve porque la respuesta no es un número. | Cambiar el tercer ejemplo por un caso que no invierta la corriente. |
| M3 | lección 1 (cuentas en la prosa) | idea 1 ejemplo 14 («5 − 2 = 3 mT hacia el este»), idea 3 ejemplo 11 («10 · 2 = 20 V»), idea 6 «Así se resuelve» del alambre sostenido («El peso es 0,06 · 10 = 0,6 N») | Igualdades dentro del texto del paso. | Pasarlas a la ecuación del paso. |
| M4 | 10 y lección 19 («En el mundo» con su fuente) | idea 1, fuente; idea 2, párrafo; idea 3, párrafo y fuente | (a) El artículo «93 years of geomagnetic data acquisition at the Huancayo Observatory» es de J. K. Ishitsuka (Sun and Geosphere 10 (2), 2015), no de «Rosales y otros». (b) La OMS da unos 20 μT como valor alto bajo las líneas grandes, no como el de siempre («es de unos 20 μT»). (c) Las notas sobre el resonador del Cayetano Heredia se contradicen (Andina: pruebas; Expreso y Correo: sin instalar o inoperativo): nombrar el hospital es arriesgado. Sin red a who.int, igp.gob.pe, sungeosphere.org ni noaa.gov; se comprobó con el buscador. | (a) Citar a Ishitsuka. (b) «puede llegar a unos 20 μT». (c) «Muchos resonadores de hospital, también en el Perú, trabajan con 1,5 teslas», sin nombre. Los otros tres hechos (Compton 1933, Phys. Rev. 43, 387; NOAA, auroras sobre los 80 km en un óvalo alrededor del polo magnético; Britannica, parlante) se quedan: los resúmenes vistos los respaldan. |
| M5 | 5 (notación) y lección 11 | `plantillas/carga-en-campo/papel.json`, p8 (y p7, indicación) | En p8 «R» es el radio de la espira y la ley de Ohm dice «V = I·R» en el mismo problema; el paso «V = I·R = 10 · 2 = 20 V» usa R con los dos sentidos. Además «µ0» (signo de micro, sin subíndice) y «μ₀ = 4π × 10⁻⁷» sin «≈», contra la convención de la unidad. | Ley de Ohm en palabras; μ₀ con su letra y «≈»; el hilo recto con d. |

### Baja

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| B1 | lección 2 (concordancia) | idea 5, ejemplo 3 | «son unos 12,6 millonésimas de segundo». | «unas». |
| B2 | lección 2 / igualdad | práctica `fis-magnetismo`, tipo «solenoide» (largos de 120, 150 y 200 cm) | «n = 400 / 1,2 = 333,3 vueltas por metro»: un redondeo con «=». | «≈» cuando no es exacto. |
| B3 | punto 13 (prueba del curso) | reserva `mg-01` A y B | El enunciado da μ₀/(2π) pero no la fórmula del cable ni las equivalencias; `mg-02` sí las trae. | Agregar «Datos: B = μ₀·I/(2π·d)…» (sin «100 cm»: la prueba de atajos de la reserva rechaza un número del enunciado que sea una opción). |
| B4 | 9 (orden) | práctica `fis-magnetismo`, tipos «cable-campo» y «cable-corriente» | El error MG-ESPIRA nombra la espira en la práctica de la idea 2. | Cambiarlo por el de la distancia al cuadrado. Se deja: el cambio mueve las entradas de `casos.json` (el error de d² cae fuera de escala con 2 a 4 cm y obliga a reintentar). Para Gerson, menor. |
| B5 | 10 (creíble) | idea 4, ejemplo 14, y práctica tipo «gota» | Una gotita de 1 a 5 mg con 2 a 8 μC: esa carga en una gota de un milímetro es imposible (decenas de millones de voltios). Es un clásico de academia. | Dejar; para Gerson: «una partícula» o cargas en nanoculombios. |
| B6 | 8 (pantalla bien usada) | juegos de las ideas 1 y 2 | La figura deja mucho blanco: el imán de 6 cm en una vista de 20 cm de ancho (la brújula recorre de −8 a 8 cm), y el cable con su brújula en la mitad derecha de una vista centrada. | Dejar en la 1 (el recorrido lo exige); en la 2, encuadrar el juego de −4,5 a 7,5 cm daría un 27 % más. No se toca: es poco y mueve las pruebas de encuadre. |
| B7 | estilo | figura de Predice de la idea 1 y del juego | El rótulo «norte» sobre la mitad gris lleva un halo claro que se lee como letra con borde. | Rótulos de dentro del imán sin halo (pieza). Corregido en la ronda del lector (`rutinas/frio/fisica.magnetismo.md`). |
| B9 | 3 (rótulos) | juego de la idea 4 | Las dos marcas de la pantalla del televisor dicen «marca»; la misión pide «la de arriba». Se entiende por la posición. | Dejar; si se cambia, «marca de arriba» no cabe a la derecha de la pantalla sin mover el dibujo. |
| B8 | propuesta, decisión 10 | laboratorio | Quedan dos mesas (la 3D y «Dos cables a tu medida»); la propuesta decía dos mesas nuevas más la 3D. Cada mesa dice su idea. | Dejar; anotar en la propuesta. |

## Lo que está bien y hay que copiar al molde

- Los sentidos de todas las figuras salen del motor (`fuerzaCarga`, `campoHilos`), no de la mano del autor: no hay una
  sola flecha al revés en 90 ejemplos ni en las semillas.
- Una sola mano con el pulgar siempre en lo que se mueve, presentada con dos gestos y nombrados en el glosario.
- El juego de cada idea no puede mostrar su Predice (el imán no se parte; la corriente no se invierte; el largo del
  carrete es fijo; el campo solo entra o sale; la rapidez es fija; hay un solo cable).
- «Ojo: junto a un número, T es la unidad tesla; sola, aquí es el período»: el choque de letras se avisa en el momento en
  que aparece, sin cambiar la notación del examen.
- La práctica calcula con sus fórmulas y su prueba las rehace con un oráculo que solo lee las entradas.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `termino-antes` | Un término del glosario que estrena una idea posterior no aparece en los textos (Datos, alternativas, siFuera) de una idea anterior. | Sí: el glosario sabe qué idea estrena cada término si se le agrega `idea`; hoy no lo dice. |
| `glosario-predice-frase` | Además del valor, el glosario no trae un par de ejemplos que muestren el cambio que pregunta la Predice (invertir, duplicar). | No del todo: se puede marcar cuando dos ejemplos del mismo término difieren solo en una palabra y su contraria (antihorario/horario, se acerca/se aleja). |
| `cuenta-en-prosa` | Ninguna igualdad con operación en el texto de un paso de ejemplo o de «Así se resuelve». | Sí (ya la proponen nueve unidades; aquí la prueba propia la exige). |
| `letra-doble-papel` | En un problema de papel, una letra de la tabla de letras de la unidad (R radio) no se usa en sus Datos o pasos con otro sentido (R resistencia). | Parcial: con la tabla de letras y una lista de usos comunes. |

## Correcciones (10 dic)

Todas con su prueba, que falla con la versión anterior (comprobado antes de cambiar el contenido).

- **M1:** idea 2, ejemplos 14 y 15: la alternativa de la espira pasa a «0,4 A» y «0,3 A» (distancia al cuadrado:
  8 × 10⁻⁶ · 0,1² / 2 × 10⁻⁷ y 2,4 × 10⁻⁵ · 0,05² / 2 × 10⁻⁷), y los Datos ya no traen la fórmula de la espira. «Ahora
  tú» de la idea 2: el error MG-ESPIRA pasa a MG-D2 (dividir entre d²), con su valor en `casoCable`; Datos sin la espira.
  Prueba nueva «la idea del cable recto no usa la espira antes de presentarla» (ejemplos con su solución y 60 semillas
  de «Ahora tú» y «Así se resuelve»); el oráculo de nivel 3 y el de «Ahora tú» rehacen el error nuevo. Queda B4 (práctica).
- **M2:** glosario «mano derecha»: el tercer ejemplo es ahora «Un cable vertical con corriente hacia arriba: al norte del
  cable, el campo apunta al oeste» (ẑ × ŷ = −x̂). Prueba nueva: el glosario no trae los dos giros ni la corriente que se
  aleja o se invierte.
- **M3:** las tres cuentas pasan a la ecuación del paso. Prueba nueva «las cuentas de los resueltos van en la ecuación»
  (90 ejemplos y 60 semillas de «Así se resuelve» por idea).
- **M4:** fuente de Huancayo (Ishitsuka, 2015), «puede llegar a unos 20 μT» y el resonador sin nombre de hospital. Prueba
  nueva «En el mundo: fuentes bien citadas y hechos con su alcance». Decidido por la sesión, Gerson revisa después.
- **M5:** papel de `carga-en-campo`: ley de Ohm en palabras (p7, p8), μ₀ con su letra y «≈» (indicación, p8), el hilo
  recto con d. Prueba nueva en `plantillas/carga-en-campo/generador.test.js`.
- **B1:** «unas 12,6 millonésimas». Prueba nueva de concordancia.
- **B2:** `fis-magnetismo`: «n = 400 / 1,2 ≈ 333,3». Prueba nueva en `generador.test.js` (400 semillas de los dos tipos de
  solenoide). El papel no cambia (`--revisar` al día).
- **B3:** `mg-01` A y B traen «Datos: B = μ₀·I/(2π·d) …; 1 cm = 0,01 m; 1 T = 1 000 000 µT». La prueba de la reserva
  (`catalogo/pruebas/pruebas.test.js`, 63 en verde) ya cubre que ningún número del enunciado sea una opción: con
  «1 m = 100 cm» fallaba (100 µT es una opción de B), por eso va «1 cm = 0,01 m».
- **B4 a B9:** se dejan, con su razón arriba (B7 se corrigió después, con la ronda del lector); B5 y B8 quedan para Gerson (`docs/etapa17/propuesta-fisica.md`,
  «Decisiones para Gerson»).

Después de corregir: validador con `calidad: 2` simulada y 200 semillas, 0 hallazgos; pruebas de la unidad, de
`fis-iman`, `fis-magnetismo`, `magnetismo` y `carga-en-campo` (105) en verde; bloque MG de `nucleo/avance.test.js` en
verde; `npm run catalogo` corrido (glosario de física).

**Pendiente del constructor, cerrado:** `herramientas/ecuaciones-ancho.js` (copia con esperas de 90 s y reintentos)
recorrió la unidad completa, también los Ejemplos de la idea 1: 60 pantallas, 511 renglones, ninguno se corta ni se
parte mal. La captura de Juega de la idea 1 que salió en «Abriendo la teoría…» era de la máquina cargada: con más espera
se ve el juego entero (`claro-cel-iman-brujula-2-juega.png`). Capturas del lector: 48 momentos y 90 ejemplos, sin
pantallas de error ni repetidas.
