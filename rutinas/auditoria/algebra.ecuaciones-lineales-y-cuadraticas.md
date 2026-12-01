# Auditoría de contenido: «Ecuaciones de primer y segundo grado» (algebra.ecuaciones-lineales-y-cuadraticas)

1 dic 2026. Auditor externo (cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`; encargo de
`docs/metodo/unidad/5-auditor.md`), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara:
`docs/molde-unidad.md` §10. Reglas automáticas: `docs/metodo/unidad/reglas-validador.md`. Decisiones:
`docs/etapa10/propuesta-algebra.md` (§10 y «Cambios»). No hay todavía informe del lector en frío.

**Qué se revisó.**
- La teoría `contenido/teoria/algebra/ecuaciones-lineales-y-cuadraticas.js` (sin `calidad: 2`, sin commit): las 6 ideas
  con sus momentos, «En el mundo» y los 90 ejemplos; «Ahora tú» y «Así se resuelve» en 200 semillas por idea; la prueba
  propia `ecuaciones-lineales-y-cuadraticas.test.js`.
- Las piezas: `alg-taller` (nueva) y la opción `pesaAncha` de `balanza` (compartida).
- La práctica `plantillas/ecuaciones-cuadraticas-practica/` (24 tipos, 4 por idea, `casos.json` y `papel.json`).
- La prueba del curso: `lc-01` y `lc-02` en la reserva y su verificador en `catalogo/pruebas/verificar.js`; el bloque
  `estudiadaLC` de `nucleo/avance.js`.
- La app a 390 px con `--entera` (momentos y ejemplos), servidor propio en el puerto 4511.

**Validador.** `Teoria.problemas` con `calidad: 2` simulada: sin hallazgos en 60 semillas (la prueba propia) ni en 200.
`herramientas/papel-reglas.js`: sin hallazgos de esta unidad.

**Cuentas.** Rehechas con scripts propios en
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e10/algebra-cierre/`, sin el
código de la unidad ni el evaluador de su prueba:
- `exporta.js` solo saca a JSON lo que ve el alumno; `verifica.py` lo lee con el analizador de sympy y resuelve cada caso
  por su lado: `solveset` en los reales para toda ecuación escrita (con «todo número» y «ninguna»), el k que anula el
  coeficiente (comprobando que el otro lado no sea 0), consecutivos, edades y utilidad despejados con sympy, el marco
  con la raíz positiva de (A + 2x)(B + 2x) = T, Δ con los coeficientes del polinomio leído, los k de raíz doble con
  `solveset(Δ = 0)`, suma y producto con −b/a y c/a, la ecuación de las raíces al cuadrado con s² − 2p y p².
  **2400 casos** (1200 de «Ahora tú» con cada opción, 1200 de «Así se resuelve» con su respuesta): una sola opción
  cumple y es la marcada en los 1200; las 1200 respuestas cuadran.
- Los 90 ejemplos, uno por uno (`dump.js`): la respuesta y el valor de cada alternativa incorrecta con el error que su
  explicación le atribuye. Todas las respuestas cuadran. Dos explicaciones no (M1, B3).
- Las seis Predice con sus distractores, las seis preguntas de «En el mundo» (incluida la identidad
  (x − 10)² + (x − 14)² = 2(x − 12)² + 8 y la de 3 y 9), los 8 problemas del papel con sus alternativas, y `lc-01`
  (2500/5 = 500) y `lc-02` (9 y 6: x² − 15x + 54 = 0).

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| A1 | 10, 13 (dato del mundo) | Idea 6, «En el mundo» | «En la AO 8862 se conocen la suma del largo y el ancho y también el área». Los problemas de la AO 8862 dan la suma y el área **modificada** (n.º 1: l + w = 27 y lw + (l − w) = 183; n.º 2: l + w = 7 y lw + l/2 + w/3 = 15), y el escriba los lleva a una suma y un área antes de usar la mitad de la suma (Høyrup, *Algebra in Cuneiform*, cap. 4). El texto afirma algo que la tablilla no dice. | Decir que la tablilla da la suma y el área «con algo agregado», que el escriba lo vuelve un rectángulo de suma y área conocidas, y que 16 y 63 son números nuestros. |

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| M1 | 10, 13 | Ejemplo 4.11 «El marco del cuadro» (alternativa D cambiada) | «La D da el ancho del cuadro con el marco»: 40 cm es el **largo** con el marco (30 + 2 · 5); el ancho con el marco es 30 cm. | «La D da el largo del cuadro con el marco: 30 + 2 · 5 = 40». Captura nueva. |
| M2 | 13 (el paso hecho) | Ejemplos 5.7 «Sin raíces reales» y 5.13 «El menor k sin raíces» | Datos: «Si 4k > 16, entonces k > 4» y «Si 4k > 36, entonces k > 9»: es el paso del resuelto (y en 5.13, casi la respuesta). | Dar la herramienta: «Sumar lo mismo a los dos lados de una desigualdad, o dividirlos entre un mismo número positivo, no la cambia». |
| M3 | 13 (Predice sin el paso) | Idea 4, Predice (x² + 6x = 16) | Datos: «5² = 25 y (−5)² = 25». El error que la Predice busca es quedarse con la raíz positiva ({2}); el dato le recuerda al alumno la negativa antes de predecir. | Quitar esa línea; queda (x + 3)² = x² + 6x + 9, que es una equivalencia. |
| M4 | 10 (cautela con la fuente) | Idea 2, «En el mundo» | «Más de un tercio respondió mal» y, en el comentario, «el 37 %». El autor lo tomó de resúmenes. En lo que se puede abrir desde aquí, Clement (1982, *JRME* 13) y los trabajos que lo citan confirman que el error 6S = P es frecuente en universitarios; el 37 % solo aparece como cita de segunda mano y no se pudo comprobar en el artículo de 1981. | Quitar la cifra: «Muchos respondieron mal…»; «En un estudio publicado en 1981»; agregar Clement 1982 a la fuente. El comentario dice por qué. |
| M5 | 4h, 5 (ecuación en su línea) | Pasos de los ejemplos 1.14, 2.4, 3.7, 3.14, 4.10, 4.11, 5.11, 6.11 | El texto del paso encadena tres o más igualdades («(x + 3)² = 4x² da x² + 6x + 9 = 4x², y pasando todo a un lado, 3x² − 6x − 9 = 0»). Ver «Ecuaciones dentro de los pasos», abajo. | La cadena pasa al campo `ecuacion` del paso (partido en dos pasos si hace falta); el texto dice qué se hace. |
| M6 | 3 (letra con dos papeles) | Ejemplo 5.15 «El área más grande» | A es el área en los datos («A: el área que se pide») y en el resuelto («Con A = 36»), y también la alternativa A («La **A** olvida el 4»). | En ese ejemplo las alternativas incorrectas se nombran por su valor (la regla ya lo admite). |

### Baja (estilo)

| # | Dónde | Evidencia | Corrección |
|---|---|---|---|
| B1 | Idea 5, «Ahora tú» y «Así se resuelve» tipo `signos` (las 100 semillas) | «6x² + kx −7 = 0»: sin espacio después del menos. | «− 7». Corregido. |
| B2 | Idea 2, «Así se resuelve» tipo `porCada` | «Hay 6 de lo primero por cada uno de lo segundo», «si hay 2 de lo segundo…»: abstracto cuando el enunciado dice sillas y mesas. | Nombrar las cosas («6 sillas por cada mesa»). Corregido. |
| B3 | Ejemplo 5.13 | «La **B** olvida el 4»: olvidar el 4 da k > 36, cuyo menor entero es 37; 36 es el borde. | «olvida el 4 y se queda en el borde: 36 − k = 0». Corregido. |
| B4 | Papel, problema 2 (y el tipo del generador) | «x² − (−4)x = 0 da x(x + 4) = 0». | «x² + 4x = 0». Corregido en el generador; papel regenerado. |
| B5 | Idea 3, «Así se resuelve» (comprobación) | «con x = 0 los dos lados dan lo mismo, y con x = −4 los dos lados dan lo mismo»: dice que cuadra sin mostrar los valores. | Mostrar los dos lados («0 = 0; 16 = 16»). Queda anotado. |
| B6 | Idea 5, «Ahora tú» tipo `cuantas` | Los dos distractores llevan el mismo `siFuera`, que empieza «Bien usar b² − 4ac» aunque el error sea no calcularlo. | Uno por error. Queda anotado. |
| B7 | Ejemplos 2.14 y 3.11 | La figura de la vereda rotula «12 + 2» y «x + 2» (es la primera línea del resuelto, el molde lo acepta como «lo que marca cada dato», pero junta dos datos); en 3.11, «La D mezcla una raíz con el 8» y en 3.15 «La A piensa en la otra raíz» explican poco. | Queda anotado. |
| B8 | Idea 1, Predice (captura) | La balanza va trabada (apoyos punteados bajo los platillos y el aviso «Trabada: todavía no se suelta»), pero la barra queda horizontal y los apoyos son finos: de lejos se puede leer como nivelada. No delata la respuesta. | Apoyos más visibles en `balanza` (pieza compartida, fuera de mi alcance: decisión de la sesión). |

### Ecuaciones dentro de los pasos (pedido 3 del encargo)

Reglas, Lee, Mira, consignas y «En el mundo» ya llevan cada ecuación en su línea (la regla de la idea 3 y la de la 6
juntan dos relaciones con el separador `   ·   `, que la app pinta como dos renglones). Quedan ecuaciones cortas en el
texto de los pasos de los ejemplos. Comparado con las unidades de álgebra con `calidad: 2` (pasos con «=» en el texto que
no son la explicación de una alternativa):

| Unidad | Pasos | Con «=» en el paso principal |
|---|---|---|
| esta (antes de corregir) | 182 | 53 |
| ecuaciones-polinomiales | 213 | 75 |
| factorización | 210 | 81 |
| productos-notables | 176 | 70 |
| polinomios | 213 | 67 |
| division-de-polinomios | 215 | 85 |
| binomio-de-newton | 171 | 91 |

Criterio: se toleran, como en las unidades con calidad 2, una igualdad corta o la lectura de coeficientes («a = 1, b = −5
y c = 6») y las cuentas que delatan un distractor; no se tolera una **cadena de derivación** (tres «=» o más) en el texto:
esa es la ecuación del paso y va en su `ecuacion` (M5). Prueba nueva: ningún paso principal de los 90 ejemplos tiene tres
igualdades en el texto.

### Pedidos puntuales

1. **Clement 1981, «6S = P»**: el error al revés está bien sostenido (Clement, Lochhead y Monk 1981; Clement 1982, *JRME*
   13, 16–30, y la literatura que los cita). El 37 % no se pudo abrir en una fuente primaria accesible: el texto queda sin
   cifra (M4). Los sitios con el texto completo no se pudieron abrir desde esta sesión (red restringida).
2. **AO 8862**: corregido (A1). Lo demás del hecho (Louvre, paleobabilónica, hacia 1800 a. C., la receta de la mitad de
   la suma, la fuente de Høyrup) es correcto.
3. **Ecuaciones**: ver arriba.
4. **Predice de la idea 1**: trabada, no dibuja la igualdad 2x + 5 = 2x + 9, no adelanta la respuesta; «Mira» la suelta
   inclinada hacia los 9 kg con cajas de 1 y 4 kg. La prueba propia lo comprueba. Nota visual en B8.
5. **Ejemplo 4.11**: la alternativa cambiada (D, 40 cm) es un distractor válido, pero su explicación decía «ancho» (M1).
   Captura nueva.

## Lo que está bien y hay que copiar al molde

- La prueba propia rehace «Ahora tú» con un evaluador propio en 400 semillas y comprueba que ningún distractor cumple; mi
  verificación con sympy por otro camino dio lo mismo en 2400 casos.
- Las cinco Predice viejas conservan pregunta, correcta e ids, con prueba (el avance no se pierde).
- El color fijo por magnitud con prueba (ni carmín ni verde en fichas ni figuras).
- Los distractores de nivel 3 reparten las cinco letras una vez por idea.
- «En el mundo» con preguntas que usan la regla con otros números (Boole con x² = −x; Legendre con 3 y 9).

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
|---|---|
| **Una línea de Datos no es una implicación con la incógnita del ejercicio** («Si 4k > 36, entonces k > 9»). | Sí, en general: «Si … entonces <letra pedida> …» en datos. |
| **Ningún paso de un resuelto encadena tres igualdades en su texto** (van en `ecuacion`). | Sí, en general (la prueba propia nueva lo hace por unidad; excluye las explicaciones de alternativas y la lectura de coeficientes). |
| **Una letra que es variable del ejercicio (A, B, C, D, E) no nombra alternativas en ese ejercicio.** | Sí: si una línea de datos empieza por «A:» y el resuelto usa `negrita` A–E, falla. |
| **Una Predice no trae en sus Datos el valor que descarta su distractor principal** (M3: (−5)² = 25 contra {2}). | Semi: comparar los números de los datos con los de los `siFuera`. |
| **Un dato del mundo con cifra lleva una fuente primaria comprobada, o va sin cifra** (M4). | No: el auditor. |

## Correcciones (1 dic)

Paso 3 del cierre (`docs/metodo/unidad/6-correcciones.md`). Pruebas nuevas al final de
`ecuaciones-lineales-y-cuadraticas.test.js` (7, «Auditoría del cierre») y una condición más en la de notación de
`ecuaciones-cuadraticas-practica/generador.test.js` («− (−»). La de las tres igualdades falló con la versión anterior
(marcó 4.10, 5.11 y 6.11 además de los que ya había movido); las demás se escribieron contra el texto exacto que
corrigen.

| Hallazgo | Qué se hizo |
|---|---|
| A1 | MUNDO_6: «se dan la suma del largo y el ancho y el área con algo agregado; el escriba lo vuelve un rectángulo de suma y área conocidas»; «(números nuestros)». Comentario con los datos de los dos problemas de la tablilla. |
| M1 | 4.11: «La **D** da el largo del cuadro con el marco: 30 + 2 · 5 = 40»; la cadena del área pasó a la ecuación en dos pasos. |
| M2 | 5.7 y 5.13: dato `DESIG` (la propiedad de la desigualdad); el resuelto de 5.13 muestra 36 < 4k. |
| M3 | Predice de la idea 4: solo «(x + 3)² = x² + 6x + 9». |
| M4 | MUNDO_2: «En un estudio publicado en 1981», «Muchos respondieron mal»; fuente con Clement 1982; comentario de por qué no hay cifra (y la pregunta usa 18 profesores, no 30 como decía el comentario). |
| M5 | 1.14, 2.4, 3.7, 3.14, 4.10, 4.11, 5.11 y 6.11: la cadena va en `ecuacion`. Prueba en los 90 ejemplos. |
| M6 | 5.15: las incorrectas por su valor (144, 24, 12 y 48 dm²). |
| B1–B4 | Corregidos (ver tabla). Papel regenerado con `herramientas/papel-generador.js`. |
| B5–B8 | Quedan anotados: estilo, o pieza compartida (B8, decisión de la sesión). |

Comprobación: la prueba de la unidad, la de la práctica, `pruebas.test.js`, `avance.test.js`, `balanza.test.js` y
`alg-taller.test.js` en verde; validador con `calidad: 2` simulada en 200 semillas sin hallazgos.

Después, con el lector en frío (ronda 1, `rutinas/frio/algebra.ecuaciones-lineales-y-cuadraticas.md`): el separador
`SEP` de la unidad pasó a `   ;   `, que la app parte en renglones (antes «; » dejaba dos igualdades en un renglón, por
ejemplo x₁ + x₂ = −b/a; x₁ · x₂ = c/a en la regla de la idea 6), con prueba; el ejemplo 1.15 pasó a 4 cajas contra 1
(mismas respuestas, x = 5 y 20 kg: la balanza dibujaba «×5»), y el generador de `balanza`, a 3 o 4 cajas. Cuentas
rehechas otra vez después de todo: 2400 casos con sympy sin fallas; validador con `calidad: 2` en 200 semillas, limpio.
