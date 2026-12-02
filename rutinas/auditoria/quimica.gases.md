# Auditoría de contenido: «Estado gaseoso» (quimica.gases)

1 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §5b y §10. Decisiones: `docs/etapa11/propuesta-quimica.md`.
Lo que vio el lector en frío está en `rutinas/frio/quimica.gases.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/quimica/gases.js`: las 6 ideas con sus momentos (Lee, Juega, Predice, Mira, la regla, En el
  mundo, Así se resuelve, Ahora tú), los 90 ejemplos, el glosario (21 términos), el laboratorio (2 mesas) y la cabecera.
- La pieza `nucleo/kit/piezas/quim-gases.js` y su prueba.
- La práctica `plantillas/gases-practica/` (24 tipos en 6 ideas): 3 semillas o más por tipo mirando el texto que ve el
  alumno, sus `casos.json` y su papel (8 problemas, rehechos a mano).
- Lo compartido: el bloque `prediccionGS`/`estudiadaGS` de `nucleo/avance.js` (y su prueba) y la pregunta qui-26 en
  `catalogo/pruebas/quimica.json` (las dos formas rehechas: 3 atm y 1 atm; los distractores 1,09/0,72, 1/2 y 2/1,5 atm
  salen de las equivocaciones que nombran).
- La app a 390 px con `--entera --lector` (servidor propio, puerto 4544): 48 momentos y 90 ejemplos, sin pantallas de
  error ni capturas repetidas; `herramientas/ecuaciones-ancho.js`: 55 pantallas, 570 renglones, todo cabe.
- Validador con `calidad: 2` simulada en 400 semillas: sin hallazgos, antes y después de las correcciones.

**Cuentas rehechas aparte** (scratchpad `e11/quimica-cierre/verif/`, sin el motor ni la prueba del autor):
- `rehacer.js` lee el enunciado de «Ahora tú» y «Así se resuelve» con expresiones propias, calcula con R = 0,082,
  T = °C + 273 y una tabla propia de masas atómicas (incluye la razón molar leída de la ecuación) y compara con la
  correcta o la respuesta: 200 semillas por idea y por momento, 2334 casos con número y 66 conceptuales; 0 diferencias.
  Ninguna opción repite el valor de la correcta.
- Los 90 ejemplos, a mano: cada respuesta y cada distractor de nivel 3 con la equivocación que dice su explicación.
  Una sola diferencia (A1 abajo).
- Las seis Predice con sus distractores, las seis preguntas de «En el mundo» con los suyos, las misiones y qui-26.
- Datos del mundo, contra fuente primaria: NHTSA, «Tire Safety: Everything Rides On It» (frío = al menos tres horas sin
  rodar); Museum of Science, Boston, «Why do chip bags puff up on planes?» (el mecanismo; Boyle por OpenStax §9.2);
  IATA PI 954 (el embalaje debe dejar salir el CO₂); NASA, ASK Magazine (APPEL), «International Life Support» (la vela de
  perclorato de litio da el oxígeno de un tripulante por un día); Qualatex, tabla de flotación (globo de 11" con helio,
  hasta 24 h). Juliaca: atmósfera estándar OACI a 3825 m da 63,1 kPa = 0,622 atm, el mismo valor (63 kPa) de «Líquidos y
  sólidos»; La Rinconada a 5100 m, 0,526 atm; está citado en la cabecera y en la fuente de la idea 4. No se nombra el
  incendio de la Mir.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| A1 | 13 (credibilidad de las explicaciones) | idea 3, ejemplo 13 «Mismo volumen, otro gas» | La E («4 g») decía «usa 16 g/mol para el O₂», que da 8/16 · 44 = 22 g, el valor de la C; los valores estaban escritos a mano | Cada distractor sale de su cuenta: C = 22 g (16 g/mol para el O₂), E = 11,79 g (22,4 L por mol) |
| A2 | 10 y seguridad | práctica, tipo `gay-lussac` | «Un tanque rígido tiene gas a 4 atm y 127 °C. Al sol llega a 227 °C»: no es creíble y presenta calentar un recipiente cerrado | El tanque rígido va de −23 °C a 47 °C; el globo de Charles conserva su rango |

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 10 | idea 1, «Ahora tú» y «Así se resuelve»; práctica, `absoluta` y `otra-ciudad` | «el manómetro de una pelota marca 2,4 atm», «un balde con tapa a presión tiene 3,5 atm» | Objetos que aguantan esa presión: llantas de auto, moto, bicicleta y camioneta, y el tanque |
| M2 | 13 (dato del mundo) | idea 5, «En el mundo» | «flota más o menos medio día»; Qualatex: hasta 24 h | «más o menos un día», con la fuente precisa |
| M3 | 13 (dato del mundo) | idea 1, «En el mundo» | «no ha rodado en unas tres horas»; NHTSA: al menos tres horas | «al menos tres horas» |
| M4 | 5 (cada ecuación en su línea) | 30 textos cortos: porque, coincide, noCoincide, siFuera y pasos de ejemplos | «1 · 500 = 0,62 · V», «√(28/4) = √7 ≈ 2,65», «4/2 = 2 mol», «3² = 9» dentro del párrafo | La cuenta, en palabras («500 mL entre 0,62 dan unos 806 mL»); la igualdad queda en su campo `ecuacion` |
| M5 | 4 (regla 4 entre unidades) | todo el curso | En Mol y Estequiometría el turquesa es M y el naranja es m; aquí son V y P | Decidido por la sesión (abajo) |

### Baja (estilo)

| # | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- |
| B1 | idea 1, Predice | «−8 °C» escrito con guion | Signo menos |
| B2 | idea 6, «Ahora tú» | «medido en 27 °C y 1 atm» | «medido a 27 °C y 1 atm» |
| B3 | idea 2, «Ahora tú» | «Bien que la el volumen está fijo» | Concordancia |
| B4 | idea 4, «En el mundo» | «Cada respiro lleva la mitad de oxígeno» (0,11 de 0,21) | «casi la mitad» |
| B5 | idea 1, ejemplo 12 | «Juliaca (0,62 atm afuera)», sin «unos» como Cusco y Arequipa | «unos 0,62 atm» |
| B6 | `plantillas/gases/` (escena vieja, «Más mesas», `rehacer: true`) | «Se calienta hasta 127 °C» un tanque rígido | Fuera de alcance: se rehace con la escena |

**Seguridad.** Nada invita a calentar un recipiente cerrado: los cambios de la teoría son enfriar, dejar al sol (hasta
42 °C) o el calor de rodar; el KClO₃ de la Predice 6 se «descompone», sin decir cómo ni sugerirlo en casa; el único
experimento casero es el vinagre con bicarbonato. No hay balones de gas.

## Lo que está bien y hay que copiar al molde
- La prueba de la unidad rehace «Ahora tú» con masas propias en 400 semillas y exige que las partículas de las lupas no
  dibujen el error de la Predice («juntas abajo»).
- Los distractores de «Ahora tú» y de la práctica salen del motor de la escena con el dato que cambia la equivocación.
- Cada «Vale si» empieza por lo que tiene que cumplirse («la cantidad de gas no cambia…»).

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
| --- | --- |
| La explicación de un distractor nombra una cuenta que da su valor (no solo «por:» escrito a mano) | Parcial: exigir que el valor del distractor salga de una expresión, no de un literal |
| Ninguna cuenta con «=» dentro de porque, coincide, noCoincide, siFuera ni del texto de un paso | Sí: la expresión de la prueba de esta unidad |
| «En el mundo» no repite la respuesta de ninguna semilla de «Ahora tú» de su idea | Sí |
| Títulos de ejemplo únicos en la unidad | Sí |
| Signo menos tipográfico en todo texto visible | Sí |

## Correcciones (1 dic)

Cada una con su prueba en `contenido/teoria/quimica/gases.test.js` («auditoría (1 dic)», «colores entre unidades») o en
`plantillas/gases-practica/generador.test.js` («auditoría (1 dic)»). Las pruebas de M4 y A1 fallaron con el texto de
antes mientras se corregía (detectaron «280/300», «0,5/2» y la explicación de la E).

- **A1**: los cinco valores de «Mismo volumen, otro gas» salen de cuentas; C y E con su explicación. Rehecho: 8/32 · 44 =
  11 g; 8/16 · 44 = 22 g; 6/22,4 · 44 ≈ 11,79 g; 8 · 32/44 ≈ 5,82 g.
- **A2**: `charlesGay` con temperaturas de −23 °C a 47 °C para el tanque. El caso de `casos.json` cambió y se rehízo:
  8 · 260/270 = 208/27 ≈ 7,70 atm.
- **M1**: `OBJ_P` (teoría) y `OBJETOS` (práctica) sin pelota ni balde.
- **M2, M3, B1 a B5**: corregidos.
- **M4**: 30 textos con la cuenta en palabras.
- **M5, colores (decidido por la sesión, Gerson revisa después)**: Gases conserva P naranja, V turquesa, T carmín y n
  violeta, que coinciden con Líquidos y sólidos (P naranja, T carmín), Soluciones (V turquesa) y Termodinámica de física.
  La razón: P, V y T van juntas en casi todas las fórmulas y el verde no puede ir junto al naranja ni al carmín
  (`docs/molde-unidad.md` §5b), así que V no puede ser verde como en Estequiometría, y P no puede quedar en tinta siendo
  el dato de toda la unidad. Para que ningún color tenga dos papeles dentro de Gases, m y M van siempre en tinta (también
  los gramos de la cadena de la idea 6); la prueba nueva lo exige. **Propuesta para Estequiometría (no se tocó):** que su
  V pase del verde a tinta, como m y M aquí, y dejar el turquesa solo para M en Mol y Estequiometría; así el verde no
  significa V en una unidad y rapidez en la siguiente. Con cinco colores y más de diez magnitudes en el curso, un mapa
  único para todo química no cabe; la regla sigue siendo un color fijo por magnitud en cada unidad, con la letra siempre
  junto al color.

**Pendiente, fuera de alcance:** la escena vieja `plantillas/gases/` (B6) calienta tanques rígidos; se rehace con su
marca `rehacer`. La pregunta qui-03 de la prueba del curso calienta un tanque rígido (de la sesión, no de esta unidad).
