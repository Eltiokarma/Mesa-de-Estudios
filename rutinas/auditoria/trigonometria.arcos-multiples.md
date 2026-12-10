# Auditoría de contenido: «Ángulo doble, mitad y triple» (trigonometria.arcos-multiples)

10 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10, `docs/metodo/unidad/lecciones-e10-e11.md` y
`docs/metodo/unidad/reglas-validador.md`, idea por idea. Propuesta: `docs/etapa16/propuesta-trigonometria.md`. Lo que
vea el lector en frío va en `rutinas/frio/trigonometria.arcos-multiples.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/trigonometria/arcos-multiples.js` (0.2.0, sin `calidad: 2`): 5 ideas con sus momentos,
  los 75 ejemplos (leídos enteros), «En el mundo», «Así se resuelve» y «Ahora tú», el glosario y la tabla `letras`.
- La práctica `plantillas/trig-multiples/` (15 tipos, 200 semillas por tipo), `casos.json` y `papel.json`; las mesas
  viejas `trig-identidades` e `identidades-trig` (con `rehacer` para esta unidad, bien).
- Los ítems `am-01` y `am-02` de `catalogo/pruebas/trigonometria.json` (cuentas rehechas: 28/45, 21/20, 3/7 y 2/7, con
  sus distractores) y las marcas `prediccionAM` / `estudiadaAM` de `nucleo/avance.js` (prueba propia en verde).
- El ícono `app/dibujos/trigonometria.js` (bloque `trigonometria.arcos-multiples`): escribe «x», «x» y «2x» (el cambio
  fue θ → x). Ningún texto es la respuesta de una Predice ni de una misión: cumple `icono-respuesta`.
- Las figuras de los ejemplos, rendidas aparte, y la app a 390 px (servidor propio, puerto 4717).

**Validador con `calidad: 2` simulada** (`Teoria.problemas`, 200 semillas): 0 faltas antes y después de corregir.

**Cuentas, por otro camino** (scripts propios en el scratchpad, `trigonometria/aud/scripts/`: un evaluador de
expresiones escrito aparte, `expr.js`, que lee el texto que ve el alumno, resuelve la condición por barrido y bisección
en el rango del cuadrante o de las vueltas y exige la misma respuesta en todos los ángulos que la cumplen; no usa ni la
unidad ni `juez.js`):
- «Así se resuelve» y «Ahora tú» de las 5 ideas en 200 semillas cada uno: 2000 casos, 0 diferencias; ninguna respuesta
  ambigua, ningún distractor igual a la correcta. En las simplificaciones simbólicas (cot x, tan²x…) se compara en ocho
  ángulos y se descarta el distractor equivalente.
- Práctica: los 15 tipos en 200 semillas (3000 problemas): 0 diferencias (el tipo `sen-doble`, con dos datos, aparte:
  0 diferencias y los dos datos cumplen la pitagórica).
- Los 75 ejemplos a mano, con todos los distractores de nivel 3 (por ejemplo: 1.11 sen x = −2√2/3 y E = −4√2, −12√2 =
  9 · 2 sen x; 2.13 0,5 ÷ 0,9375 = 0,533 y 47,1 % = 0,5 ÷ 1,0625; 3.11 sen⁴x = (3 − 4 cos 2x + cos 4x) ÷ 8; 4.15
  E = 3(−2/3) − 3√5(√5/3) = −7 con los cuatro errores de signo; 5.9 cos 3x = 2035/2197 contra cos 337,85° = 0,9263;
  5.14 sen 18° = (√5 − 1)/4).
- Las 5 Predice (0,87 · 2 > 1; tan 120° = −1,73; sen²x = 1 en 90° y 270°; 400°/2 = 200°; 0,866³ = 0,650), las 5
  misiones (45°, 30° con tan 60°/tan 30° = 3, 30°, 120°, 30°), los 8 de papel y las 5 preguntas de «En el mundo».

**Hechos de «En el mundo», verificados en su fuente** (la propuesta los dejó sin abrir):
1. Galileo, *Dos nuevas ciencias* (1638), jornada cuarta: el mayor alcance a 45° y alcances iguales para elevaciones
   que se pasan o se quedan cortas de 45° en lo mismo. Confirmado en la traducción de Crew y de Salvio (galileoandeinstein,
   U. de Virginia) y en el Max Planck Institute (MPIWG, Galileo Prototype). Bien dicho.
2. Machin: MacTutor dice que las «más de 100 cifras» calculadas «por la pluma» de Machin se publicaron en 1706 en el
   libro de William Jones (no da el año del cálculo). Se ajustó la frase a «En 1706 se publicaron… que Machin había
   calculado a mano». tan 4x = 120/119 y la corrección con 1/239 son la fórmula de Machin.
3. NOAA (National Ocean Service, educación de mareas): día lunar de 24 h 50 min; dos pleamares por día lunar, separadas
   12 h 25 min. Confirmado por búsqueda (oceanservice.noaa.gov no abre desde esta sesión: el host no está permitido).
4. Sinnott, «Virtues of the Haversine», *Sky and Telescope* 68 (2), 1984, p. 159: la cita coincide en tres fuentes
   secundarias (Math Doctors, Scientific American, Wikipedia); el artículo no se pudo abrir. Lo que dice la unidad (la
   fórmula del semiverseno evita la resta 1 − cos x cerca de 1) es el argumento conocido del artículo. Queda como está.
5. Wantzel, *Journal de Mathématiques Pures et Appliquées* 2 (1837), pp. 366-372: confirmado en Numdam y MacTutor.

## Hallazgos

### Alta
Ninguno. Todas las respuestas cuadran y ningún ejercicio deja al alumno sin lo que necesita.

### Media
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | 13 (Datos sin la respuesta) | ejemplo 2.14 «De vuelta al ángulo simple» | Datos: «Las soluciones de 3a² + 8a − 3 = 0 son a = 1/3 y a = −3»: con «x es agudo», la respuesta (1/3) se lee en el recuadro. | Datos con la fórmula general de segundo grado; el resuelto la aplica: (−8 ± 10) ÷ 6. |
| 2 | 13 (Datos sin el paso) | ejemplo 5.14 «El seno de 18°» | Datos: «Con x = 18°, sen 2x = cos 3x, porque 36° + 54° = 90°» (la idea del problema) y las dos raíces de 4a² + 2a − 1 = 0. | Datos: «Si dos ángulos suman 90°, el seno de uno es igual al coseno del otro», la fórmula general y √20 = 2√5. El paso pasa al resuelto. |
| 3 | lección 3 (nada antes de presentarlo) | regla de la idea 2 | La regla trae sen 2x = 2 tan x/(1 + tan²x) y cos 2x = (1 − tan²x)/(1 + tan²x), que ningún paso de «Mira» mostraba; los ejemplos 2.5 y 2.7 y la práctica las usan. | Paso 6 de «Mira»: se divide entre sen²x + cos²x = 1 y después entre cos²x. |
| 4 | lección 4 / tabla de letras | ejemplos 3.9, 3.11, 3.13, 4.13, 4.14; «Ahora tú» de la idea 3; práctica (`cuarto`) | «para cualquier ángulo a», cuando `letras` dice que a y b son números. En 3.11 el mismo recuadro trae «cos²a = (1 + cos 2a) ÷ 2, para cualquier ángulo a» y «(a + b)² = …»: una letra con dos sentidos en una pantalla. | Letra u para el ángulo cualquiera («para cualquier ángulo u»), nueva en `letras`. |
| 5 | «En el mundo» que se responde solo | «En el mundo» de la idea 5 | El párrafo escribe «4c³ − 3c = cos 60°» y la pregunta es «Si c es el coseno de 20°, ¿cuánto vale 4c³ − 3c?». | Pregunta nueva: partir 150° en tres pide cos 50°; ¿cuánto vale 4 cos³50° − 3 cos 50°? (−√3/2; distractores √3/2, el signo del cuadrante II, y 1/2, el seno de 150°). Se descartó 40°: es el ejemplo 5.8. |
| 6 | lección 15 (distractor que se confunde) | «Ahora tú» de las ideas 1, 4 y 5; práctica `cos-doble` | Distractores a menos del 3 % de la correcta: 7/48 contra 1/7 (2,1 %), 107/216 contra 13/27 (2,9 %), −18/41 contra −720/1681 (2,5 %), 35/36 contra 17/18 (2,9 %). Salen de errores reales, pero en pantalla no se distinguen. | Umbral de `opcionesAM` de 2 % a 3 %; el mismo filtro en `generar` de la práctica. |
| 7 | molde §3 (figura del ejemplo) | ejemplos | 1 de 75 ejemplos traía figura; los de cuadrante o de vueltas (16) eran solo texto. | Figura en los 15 de nivel 2 y 3 con cuadrante o vueltas y en el banderín (1.14): la rueda con el cuadrante de x sombreado y la letra x (la vuelta de más, con la espiral y «x − 360°»). No se dibuja la canastilla en su sitio (en la rueda a escala se mediría lo pedido) ni el cuadrante de x/2 o de 2x (es lo que se practica). Dibujos de prueba de la pieza `trig-pos`. |

### Baja
| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| 1 | concordancia | «Ahora tú» de las ideas 2 y 4; práctica `mitad-signo` / `mitad-vuelta` | «la tangente es negativo», «la tangente y la cotangente son negativos», «esa razón es positivo». | Femenino en las tres frases. |
| 2 | lección 15 | «Ahora tú» de la idea 4, tangente de la mitad | El distractor (1 + cos x)/sen x decía «revisa el signo del coseno: en el cuadrante I, cos x = 5/13» cuando el coseno es el dato. | «Esa cuenta suma el coseno a 1, o le cambia el signo. Arriba va 1 − cos x, con cos x = … en el cuadrante …». |
| 3 | notación | «Mira» de la idea 4, paso 3 | cos²60° = (1 − 1/2) ÷ 2 se lee como la fórmula del seno; la regla escribe (1 + (−1/2)) ÷ 2. | Igual que la regla. |
| 4 | lección 3 | regla de la idea 3 | «Los dos cuadrados se repiten cada 180°» no salía antes (el ejemplo 3.12 lo pide). | El paso 1 de «Mira» lo dice: media vuelta de P es una vuelta entera de D. |
| 5 | «En el mundo» | idea 2 | «En 1706, Machin calculó a mano…»: la fuente da 1706 como año de publicación. | Frase ajustada. |
| 6 | papel | `plantillas/trig-multiples/papel.json` | No estaba al día con el generador (`papel-generador.js --revisar`): las frases de entrada viejas («Se conoce el coseno del ángulo doble y se pide un cuadrado»). | Regenerado. |
| 7 | prosa | ejemplos 2.8, 4.8, 5.9 | Un paso en la prosa («cos x = −12/13», «Su cubo es −125/2197») sin su ecuación. | No se tocó (no es una cadena de igualdades; el lector dirá si traba). |
| 8 | distractor débil | ejemplos 5.11 (3 y 1: «otro coeficiente»), 5.14 (1/4: «no resuelve la ecuación») | Explicación sin cuenta. | No se tocó (barato si el lector lo marca). |

Lo que se miró y está bien: el Juega de cada idea no adelanta su Predice (idea 1: el control llega a 45°, D sube hasta
90° y la Predice pregunta por 120°; idea 4: llega a 340°, M a 170°, y la Predice pregunta por 400° y 200°; idea 2,
hasta 30° contra 120°; idea 5, hasta 30° contra 60°/180°; idea 3, de 0° a 90° contra la vuelta entera); colores por
dirección sin verde; letras A–E de nivel 3 repartidas 5 y 5; los niveles suben; ningún dato de ejercicio con la
respuesta escrita (fuera de los dos de arriba); las alternativas se nombran por valor o por letra sin figuras con
puntos.

## Lo que está bien y hay que copiar al molde
- El evaluador que lee el texto del alumno y resuelve la condición en el rango del cuadrante, exigiendo la misma
  respuesta en todos los ángulos (`juez.js` y el de esta auditoría): encuentra preguntas ambiguas sin conocer el motor.
- Figuras de cuadrante que muestran dónde vive x sin dibujar la canastilla a escala: el planteamiento sin lo pedido.
- Juegos con el control recortado para que la Predice quede fuera (340° en vez de 360°), con su prueba.

## Reglas que faltan en el contrato o el validador
| Regla | Qué pide | ¿Automática? |
|---|---|---|
| `datos-soluciones` | Una línea de Datos no da las soluciones de una ecuación del propio problema («Las soluciones de … son …»). | Sí: patrón de texto en Datos de ejemplos, «Ahora tú» y práctica. |
| `mundo-se-responde` | Ninguna `linea` de «En el mundo» es la igualdad que su pregunta pide (lado izquierdo de la línea dentro de la pregunta). | Sí (la prueba propia de esta unidad lo hace). |
| `distractor-cerca` | Ningún distractor numérico a menos del 3 % de la correcta (hoy 2 % en varias unidades). | Sí, en el validador de «Ahora tú» y en la prueba de los generadores. |
| `letra-con-dos-sentidos` | Una letra de `letras` («a: un número») no se define en Datos con otro sentido («para cualquier ángulo a»). | En parte: buscar «ángulo <letra>» o «<letra>: …» contra la tabla. |
| `concordancia-signo` | «la tangente / la razón es positivo|negativo». | Sí, como `texto-crudo`. |

## Pruebas que hay que invertir al poner `calidad: 2`
Ninguna. La prueba propia ya corre el validador con la marca simulada (`arcos-multiples.test.js`, primera prueba) y no
hay pruebas compartidas que exijan que la unidad no tenga la marca.

## Correcciones (10 dic)
Todas las de Alta y Media, y las bajas 1 a 6. Cada una con su prueba en `arcos-multiples.test.js` (las siete
«auditoría: …»); las siete fallan con la versión anterior (comprobado contra el commit 385e322 en una copia aparte) y
pasan con la nueva.
- M1, M2: Datos de 2.14 y 5.14 con la fórmula general de segundo grado (`p·a² + q·a + r = 0`), el hecho de los
  ángulos que suman 90° y √20 = 2√5; los resueltos rehechos ((−8 ± 10) ÷ 6 = 1/3 o −3; (−2 ± √20) ÷ 8 = (−1 ± √5)/4).
- M3: paso 6 de «Mira» de la idea 2.
- M4: letra u en 5 ejemplos, «Ahora tú» de la idea 3 y el dato `da` de la práctica; `u` en `letras`.
- M5: pregunta de «En el mundo» de la idea 5 con 150° y cos 50° (cuenta rehecha: 4 cos³50° − 3 cos 50° = −0,8660).
- M6: umbral 3 % en `opcionesAM` y en `generar` de la práctica. Rehecho: 0 distractores a menos del 3 % en 2000 casos
  de la unidad y 3000 de la práctica; las 2000 + 3000 respuestas siguen cuadrando.
- M7: 16 ejemplos con figura (helper `figCuad`); 17 de 75 en total.
- B1 a B6 como dice la tabla. `papel.json` regenerado (mismas cuentas; cambian las frases de entrada).
- Pruebas: `arcos-multiples.test.js` y `plantillas/trig-multiples/*.test.js` en verde (30 pruebas); validador con
  `calidad: 2` simulada y 200 semillas: 0 faltas.
- Decidido por la sesión, Gerson revisa después: las figuras de cuadrante (dibujo de prueba) y la pregunta nueva de
  «En el mundo» de la idea 5.

### Después del lector en frío (ronda 1)
Lo que marcó el lector y cómo quedó está en `rutinas/frio/trigonometria.arcos-multiples.md` («Correcciones de la
ronda 1»). Toca esta auditoría en dos puntos. Las figuras de cuadrante (M7) ahora rotulan el gajo con P y no con x,
porque se leía como si x fuera todo el gajo. Y el seno y el coseno de la mitad se piden con el intervalo de x, no con
el cuadrante: era un grave que se me pasó.
