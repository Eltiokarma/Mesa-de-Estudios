# Auditoría de contenido: «Electroquímica» (quimica.electroquimica)

10 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10, `docs/metodo/unidad/lecciones-e10-e11.md`,
`docs/metodo/unidad/reglas-validador.md` y la §4 de `docs/revision-14-etapas.md` (revisadas idea por idea). Lo que vea
el lector en frío va en `rutinas/frio/quimica.electroquimica.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/quimica/electroquimica.js` (0.3.0, sin `calidad: 2`): 6 ideas con sus momentos, los 90
  ejemplos, «En el mundo», «Así se resuelve» y «Ahora tú» (200 semillas por idea), el glosario (15 términos), `letras` y
  el laboratorio (tres mesas, con la nueva `mapa-libre`).
- Las piezas `quim-celda` y `quim-electro` (dibujos de prueba con `data-prueba`) y lo que la unidad dibuja con `recta`.
- La práctica `plantillas/electroquimica-practica/` (19 tipos, `casos.json`, `papel.json`); la escena vieja
  `celda-galvanica` (con `"rehacer": true`); el p6 de papel de `quimica-conceptos`.
- La prueba del curso: `eqm-01` y `eqm-02` (verificador en `catalogo/pruebas/verificar.js`, ítems en la reserva de
  `catalogo/pruebas/quimica.json`); el bloque `EQM` de `nucleo/avance.js` y su prueba.
- Capturas de la app (servidor propio, puerto 4717) para el lector; ver «Capturas y 390 px».

**Pendientes del constructor, cerrados.** `teoria.test.js` de la unidad (con el de reglas y catálogo): en verde, antes y
después de corregir. `electroquimica.test.js`, `generador.test.js` de la práctica, `motor.test.js` de `celda-galvanica`,
las piezas `quim-celda`, `quim-electro` y `recta`, `quimica-conceptos`, `papel-reglas` y `catalogo/pruebas`: en verde.
`ecuaciones-ancho` y las capturas de ejemplos: ver abajo.

**Cuentas, por otro camino** (scripts propios en el scratchpad `aud-quimica/`, sin `motor.js` ni `MotorCelda`):
- `verif-prac.js`: lee el texto que ve el alumno (enunciado y opciones) y rehace la respuesta con una tabla propia (CRC
  redondeada como en las academias: K −2,93; Ca −2,87; Na −2,71; Mg −2,37; Al −1,66; Zn −0,76; Fe −0,44; Ni −0,25;
  Sn −0,14; Pb −0,13; Cu +0,34; Ag +0,80; agua −0,83 V; F = 96 500; masas de academia) y el diagrama del zinc rehecho
  aparte (vertical en pH 14 + ½·log(3 × 10⁻¹⁷) = 5,74; inclinada −0,76 − 0,0591·(pH − 5,74), −1,25 V a pH 14). 200
  semillas por tipo en los tres bancos (generador, «Ahora tú» y «Así se resuelve»): 19 tipos × 600 = 11 400 casos, 0
  diferencias (fem, potencial que falta, notación y fem, ocurre sola, recipiente y «sacar el metal», mejor agente,
  productos fundidos y acuosos con Cl⁻/Br⁻ concentrados, masa, tiempo, celdas en serie, gases y gases totales, zonas,
  pH desde [H⁺], forma de la línea). Ningún distractor numérico a menos del 2 % de la correcta (6 736 revisados), ninguna
  opción repetida, y cada explicación que termina en «da/sale N» termina en el valor de su opción.
- Los 30 ejemplos de nivel 3, cada distractor desde su error: Mg/Ag 3,17 (3,97; −1,57; −3,17; 0,80); X²⁺/X −0,13 (0,81;
  0,13; −0,47; 0,47); Al/Ni 1,41 (2,57 = 3·(−0,25) − 2·(−1,66); −1,91; −1,41; 2,82); Fe/Ag VFF (1,24 y 2,04; suma
  0,36); 0,46 (1,26; −0,46; 1,14; 1,24); Fe en Ag⁺ +1,24 (−1,24; 0,36; 2,04); recipiente de Pb²⁺: cobre (+0,63; +0,31;
  +0,12; +2,24); seis vasos: 3; masa de Cu 6,35 g (12,7; 25,4; 0,1; 3,175); Al en 2895 s (965; 1930; 28 950; 48,25);
  serie Ag→Cu 6,35 g (21,6; 12,7; 3,175; 10,8); O₂ 2,24 L (4,48; 8,96; 3,2; 6,72); VVF (1,27 g). Pourbaix: pH 12 y
  −1,00 V sobre la inclinada (−1,13 V); pH 7 a la derecha de 5,74; pH 4 bajo −0,76 V. Las secuencias V/F de las ideas 1,
  3, 4 y 6, rehechas una por una (dos explicaciones no calzaban: medias 2 y 3). Niveles 1 y 2, a mano: bien.
- Predice: 0,80 + 0,76 = 1,56 V (2,36; 0,04; −1,56); solo el zinc (+0,76 y −0,34); H₂ (−0,83 > −2,71); 9650 C =
  0,1 mol e⁻ → 10,8 g de Ag y 3,175 g de Cu (5,4 y 6,35 desde su error). Misiones: 0,78 V solo con hierro y cobre (las
  15 parejas de la escala, rehechas); 6,35 g = 19 300 C; Zn(OH)₂ y la frontera a pH 5,7. Laboratorio: menor masa con la
  misma carga, el níquel (29,35 g por mol de e⁻ contra 31,75 del cobre); pH 5,5 a 0,4 V; a pH 13 el metal desde −1,19 V.
- «En el mundo»: 1 kg de Al = 111,1 mol de e⁻ contra 94,5 de 3 kg de Cu (el «más carga que tres kilos» se cumple).
- Prueba del curso: eqm-01 1,41 (2,57; −1,91; −1,41) y 3,17 (3,97; −1,57; −3,17); eqm-02 3,175 (10,8; 6,35; 5,4) y 21,6
  (6,5; 10,8; 13). Bien.
- Papel de la práctica (8): Fe→Ag; 1,61; −0,59 (no); K en el polo negativo; 0,24 g; horizontal; Sn│Sn²⁺║Cu²⁺│Cu 0,48;
  5,87 g. Bien.
- Validador con `calidad: 2` simulada, 200 semillas (`Teoria.problemas(def, { semillas: 200 })`): 0 problemas, antes y
  después de corregir.

**Convención de signos y potenciales.** No cambia dentro de la unidad: «ánodo, oxidación; cátodo, reducción» en las dos
celdas; en la pila el ánodo es el polo negativo (regla de la idea 1, que avisa que en la idea 4 se invierte), en la
electrólisis el positivo (regla de la idea 4, ejemplo «Pila y electrólisis»). Todo potencial es de reducción; la fem es
cátodo menos ánodo; los potenciales nunca se multiplican. Lo único que se movía era la letra: E° es el de un par y,
desde la idea 3, también el de una reacción (media 1).

**Datos de potenciales y la Predice.** Revisado: ningún dato regala la respuesta. Idea 2: los Datos dan los dos E° y la
semirreacción por 2; lo que se predice (si el 2 toca el potencial) no está escrito antes (el juego usa solo pares de dos
electrones, sin plata; Lee y misión no lo dicen; el validador lo confirma). Idea 3: el par H⁺/H₂ no está en el juego.
Idea 4: el dato del agua (−0,83 V) obliga a comparar, no da el producto. Idea 5: sin plata en el juego. El glosario no
trae ninguna respuesta de Predice (regla `glosario-predice`).

## Hallazgos

### Alta
Ninguna.

### Media
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | 3, §5 (una letra, un sentido) | idea 3: regla, leyenda del juego; `letras` | La regla escribía «E° = E° (del que se reduce) − E° (del que se oxida)»: la misma E° para el par y para la reacción, y `letras` no daba el segundo sentido. | La ecuación de la regla rotula el lado izquierdo («de la reacción»), como los dos de la derecha; `letras.E` dice los dos sentidos. Cambiar la letra en toda la unidad y la práctica (E°reacción) se descartó: reescribe `casos.json`, el papel y 6 tipos del motor por una notación que el examen no usa. |
| 2 | 15 | idea 1, ejemplo 11 («Tres afirmaciones») | La E, VVV, decía «toma el primer metal como cátodo»: con eso la III saldría falsa. | VVV sale de creer que el cátodo es el electrodo de donde salen los electrones (con eso las tres parecen ciertas). |
| 3 | 15 | idea 3, ejemplo 14 («Dos vasos cruzados») | La E, FFV, decía «resta al revés»: restar al revés en los dos vasos da FVV. | «Resta al revés solo en el primer vaso, −0,25 − 0,34 = −0,59 V». |
| 4 | 15 | idea 4, ejemplo 15 («Desde el agua») | «Calcio: lee la escala al revés» (al revés sale el potasio, −2,93 V); «Potasio: mira el ion y no el potencial» y «Magnesio: no compara con el agua» no son errores con su valor. | Potasio: lee la escala al revés; magnesio: elige el par más cercano al del agua, pero debajo; calcio: confunde Ca con Cu. |
| 5 | 3 | idea 6, Lee («El pH») | «[H⁺] = 10⁻⁴ mol/L» sin decir qué son los corchetes (ninguna unidad de `requiere` los presenta). | «Se lee en el exponente de la concentración de H⁺, que se escribe [H⁺]». |
| 6 | 19 | idea 2, «En el mundo» | «Las pilas de botón de los relojes … suelen ser de litio» (los relojes usan casi siempre pilas de óxido de plata, de 1,55 V) y «el potencial de reducción más bajo de la tabla» (el CRC trae pares más bajos). | «Las pilas de botón planas y anchas, como las de las balanzas de cocina…» y «uno de los potenciales de reducción más bajos». |
| 7 | 8 (rótulos) | juegos de las ideas 2 y 3, mesa `escala-completa` | Con seis u ocho pares, el rótulo de la flecha («1,10 V») cae sobre las guías punteadas de Fe y Ni (captura del juego de la idea 2). | La flecha va sin rótulo en esas tres escalas; el valor ya está en la lectura de abajo (consigna de la idea 3 al día; `alt` dice el valor). Las escalas de dos o tres pares (Predice, Mira, regla) siguen rotuladas. |

### Baja
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | química | idea 4, misión | «Haz que el sodio se deposite»: a unos 800 °C el sodio sale líquido. | «Haz que el sodio salga en la barra de la derecha». |
| 2 | 15 | idea 5, ejemplo 15 | La C (FVF) «descarta la I sin hacer la cuenta» no es un error con su valor. | Queda: es una secuencia V/F; anotado. |
| 3 | 13 | prueba del curso, eqm-02 B | «¿cuánto plata ganó…?». | «¿cuánta plata ganó…?». |
| 4 | química | `quimica-conceptos` p6 (papel, dato de la batería) | «Pb → Pb²⁺ + 2 e⁻» en la batería de plomo (sale PbSO₄). | «Pb + SO₄²⁻ → PbSO₄ + 2 e⁻». |
| 5 | 8 (rótulos) | pieza `quim-celda`, galvánica | «puente salino» queda a 2 px de las paredes de los vasos (hueco de 52 px y tope de 14 px de letra). No se pisa con otro rótulo, pero se ve apretado. | Queda: la pieza no tiene otro sitio libre sin pisar las flechas de iones. Para Gerson al mirar las capturas. |
| 6 | 1 (orden) | idea 4, ejemplo 6 | «Sal de mesa en agua» resuelve la misma pregunta que la Predice (H₂ en el cátodo). La pestaña de ejemplos está siempre abierta. | Queda: pasa en otras unidades del curso; anotado. |
| 7 | 8 | idea 6, Predice | Que una línea vertical depende solo del pH se lee de los ejes, y el juego lo deja ver al mover el punto. Lo que la idea agrega (sin electrones) va en Mira. | Queda: el enunciado ya da la reacción sin electrones; anotado. |
| 8 | 19 | «En el mundo» de las ideas 1 y 4 a 6 | Fuentes cotejadas por el constructor solo con el buscador; desde la sesión no se pudo abrir ninguna (la red no deja). Lo que afirman es general (ánodo de zinc de la alcalina; refinería de Ilo que vende cátodos; Hall-Héroult; drenaje ácido con barro naranja) y no da cifras sin fuente. | Quedan con su cautela; Gerson revisa las fuentes primarias (propuesta, decisión 12). |

## Lo que está bien y hay que copiar al molde
- La prueba propia rehace Predice, misiones, «En el mundo» y cada distractor de nivel 3 con una tabla propia.
- El juego de cada idea quita justo lo que la Predice pregunta (sin plata, sin hidrógeno, sin agua, sin celdas en serie):
  el comentario de cabecera de cada idea dice qué se reserva.
- La convención de signos se declara en la regla de la idea 1 y se vuelve a mostrar en la idea 4, con la frase que no
  cambia («ánodo, oxidación; cátodo, reducción»).
- La práctica arma «Así se resuelve» con un banco propio (`resuelve`), y la teoría saca los dos del mismo motor.
- Una sola tabla de valores (la de academia) para teoría, práctica, escena y prueba del curso.

## Reglas que faltan en el contrato o el validador
| Regla | Qué pide | ¿Automática? |
|---|---|---|
| `vf-coherente` | En una secuencia V/F, la explicación de cada distractor reproduce su secuencia: aplicar el error nombrado a las tres afirmaciones da esa secuencia. | Solo en la prueba propia (hace falta el motor de cada afirmación). Aquí fallaba en 2 de 18 secuencias. |
| `rotulo-sobre-guia` | En `recta`, el rótulo de un `salto` no cae sobre la guía de un punto de otra fila. | Sí, en la pieza: comparar la caja del rótulo con las guías verticales. |
| `letra-dos-sentidos` | Una letra de `letras` que la unidad usa con dos sentidos (E° del par y de la reacción) lo dice en `letras` y la regla rotula cada uno. | A medias: avisar cuando la misma letra está a los dos lados de un «=» en una regla. |
| `concordancia-cuanto` | «cuánto» + sustantivo femenino («cuánto plata»). | Sí, con una lista corta de sustantivos de masa femeninos. |

## Capturas y 390 px
- Capturas para el lector: `momentos,ejemplos --entera --lector`, servidor propio (puerto 4717), con la herramienta
  copiada al scratchpad con más espera (la máquina estaba cargada, carga 20; la de `herramientas/` se cortó a los 30 s).
  Se sacaron con la versión anterior a las correcciones.
- Miradas una por una las de las ideas 1 y 2 (y las de las demás que salieron antes de cerrar el informe): de ahí salen
  la media 7 y la baja 5.

## Correcciones (10 dic)
Todas con su prueba en `contenido/teoria/quimica/electroquimica.test.js` (tres pruebas nuevas, «auditoría: …», que
fallan con la versión anterior):
- Medias 1 a 7: hechas como dice la tabla.
- Bajas 1, 3 y 4: hechas. Las bajas 2 y 5 a 8 quedan, con su motivo.
- Validador con `calidad: 2` simulada (200 semillas): 0 problemas. Topes de texto: las explicaciones nuevas se
  acortaron para entrar en las 50 palabras del resuelto y la consigna de la idea 3 en las 25.
- Decidido por la sesión, Gerson revisa después: la letra del E° de una reacción sigue siendo E°, con la regla rotulada
  (media 1); la flecha de las escalas largas sin rótulo (media 7).
- Después del lector en frío (ronda 1, `rutinas/frio/quimica.electroquimica.md`): convención espacial única en la escala
  (derecha e izquierda), flechas sin rótulo en la regla de la idea 3, Datos de «Pila y electrólisis» sin los signos,
  barras «grafito», pies de figura, m y M en la regla de la idea 5, pregunta de «En el mundo» de la idea 6, y los cuatro
  puntos en la pregunta de «Así se resuelve» de zonas (motor de la práctica, banco `resuelve`). Una prueba nueva («lector
  en frío, ronda 1»). Validador con `calidad: 2` simulada, 200 semillas: 0 problemas; cuentas de la práctica rehechas
  otra vez en los tres bancos: 0 diferencias.
