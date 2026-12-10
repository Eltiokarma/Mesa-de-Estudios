# Auditoría de contenido: «Lógica proposicional» (aritmetica.logica-proposicional)

10 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 17, `docs/metodo/unidad/cierre-delegado.md`), que
no escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md` §10, las reglas de
`docs/metodo/unidad/reglas-validador.md`, las 21 lecciones de `docs/metodo/unidad/lecciones-e10-e11.md` y la §4 de
`docs/revision-14-etapas.md`, idea por idea. Propuesta: `docs/etapa17/propuesta-aritmetica.md` (incompleta: el
constructor paró por créditos; se leyó su «Estado al parar» y sus 12 decisiones).

**Qué se revisó.**
- La teoría `contenido/teoria/aritmetica/logica-proposicional.js` (rama `claude/etapa-17`, versión 0.3.0): 6 ideas
  (proposicion, conectivos, condicional, tautologia, de-morgan, cuantificadores) con sus 90 ejemplos, Lee, juego y
  misión, Predice, Mira, regla, «En el mundo», «Así se resuelve» y «Ahora tú» (200 semillas de cada uno por idea), el
  glosario (27 términos, tres con `local: true`) y `letras`. También su prueba propia.
- La pieza `nucleo/kit/piezas/arit-encomienda.js` y su prueba; la práctica `plantillas/logica-practica/` (motor
  compartido con la teoría, 18 tipos, `casos.json`, `papel.json`, prueba) y la escena vieja `plantillas/logica`
  (compartida con Álgebra, con `"rehacer"` para las dos unidades).
- Los bloques compartidos: LP en `nucleo/avance.js` y su prueba; `lp-01` y `lp-02` en `catalogo/pruebas/verificar.js` y en
  la reserva de `catalogo/pruebas/aritmetica.json`. Pruebas en verde (avance y pruebas del curso: 151; unidad, pieza,
  práctica y escena: 78 antes de corregir).
- El validador con `calidad: 2` simulada y 200 semillas: 0 hallazgos antes de corregir y después.

**Cuentas rehechas** (scripts propios en `/tmp/claude-0/s/810348975748/scratchpad/aud-aritmetica/sc/`, en Python, con un
analizador de fórmulas propio que no usa `val()` de la unidad ni el motor de la práctica):
- `ej.py`: 44 respuestas de ejemplos con fórmulas (todas las de nivel 3 y las de nivel 1 y 2 que se calculan), cada
  distractor de nivel 3 que se puede calcular (columnas de (p → q) → q, (p ∧ q) ↔ (p ∨ q), etc.), y 14 de
  cuantificadores y de «En el mundo» (2⁷¹ con 22 cifras, 2⁶ = 64, 641 × 6 700 417 = 2³² + 1, los cinco primos de Fermat).
  0 diferencias. Los ejemplos verbales (qué es proposición, traducciones) se leyeron uno por uno: sin errores.
- `ver.py`: 200 semillas de «Ahora tú» y de «Así se resuelve» por idea (2400 casos). Rehace los valores de cada terna
  leyendo la situación en palabras, las soluciones únicas de «se sabe que … es F/V» (y que cada distractor no la
  cumple, con el valor que dice su `siFuera`), filas, clases, «¿cuáles son tautologías?», equivalencias (y que ningún
  distractor sea equivalente), contraejemplos y valores de ∀/∃ en un conjunto. 0 diferencias en los tipos que se leen;
  los verbales (reconocer, contar, simbolizar, traducir, negar con palabras) se revisaron a mano en muestras.
- `ops.py`: qué conectivos aparecen en cada caso y cuáles definen sus Datos (de ahí M4).
- Letras de la correcta en nivel 3: C A E B D · B D A E C · E C B D A · A E D C B · D B C A E · C E A B D (6 de cada).

## Hallazgos

### Altas
Ninguna: ninguna respuesta es falsa y ningún ejercicio queda sin poder resolverse.

### Medias

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| M1 | 13 (Datos sin el paso) | cuantificadores, ejemplos 8 y 12; motor `negarCuant` (mitad de «Ahora tú» y «Así se resuelve» del tipo 1) | Los Datos decían «La negación de «x + 2 > 7» es «x + 2 ≤ 7»»: en el ejemplo 12 (nivel 3) eso descarta solo las alternativas C y D, que salen de usar «<»; con D_NEGQ al lado, la respuesta queda armada | Un hecho de los números en vez del paso: «Dos números cumplen una sola de estas: el primero es menor, igual o mayor que el segundo» |
| M2 | 13, `datos-respuesta` | de-morgan, ejemplo 3 | Pregunta «¿A qué equivale ~(p ∨ q)?» y los Datos dicen «~(p ∨ q) ≡ ~p ∧ ~q» (el validador no lo vio: la línea trae dos leyes separadas por «·») | Preguntar ~(q ∨ r): la ley se aplica, no se copia |
| M3 | `glosario-predice` (Predice de una cifra, que el validador no mira) | glosario de las ideas 3, 4 y 6 | «tabla de verdad»: «Con p, q y r tiene 8 filas» (Predice 4: 8 cajas); «recíproca»: «Con p = F y q = V: p → q es V» (Predice 3: F → V); «contraejemplo»: «Una caja sin etiqueta, para «todas tienen etiqueta»» (Predice 6) | Otros casos: 2 filas con p sola; p = V, q = F; el 15 y el 2 |
| M4 | 13 (Datos completos) | motor, tipos `clasificar`, `cuales` y `equivalente` | Los Datos iban fijos (∧, ∨, → o ≡, →, ~): en 12 de 67 «cuales» aparecen Δ y ↔ sin definir, en 29 de 67 «clasificar» falta ~, y en «equivalente» faltan ∧, ∨, Δ y ↔ (p Δ q ≡ ~(p ↔ q) sin definir ninguno de los dos) | Los Datos definen cada conectivo que aparece en el enunciado o en una alternativa (Δ y ↔ en una línea si no caben seis) |
| M5 | Lección 3 (nada antes de presentarlo) | condicional, regla; de-morgan, regla | La regla de la idea 3 dice «q, si p» y «q, ya que p»; la de la idea 5, «el condicional equivale a «no p, o q»» y «para simplificar…». Ninguna de las dos cosas estaba en Lee ni en Mira | Un paso más de Mira en cada idea |
| M6 | Lección 19 («sin repetir hechos de otras unidades») | proposicion, «En el mundo» | La conjetura de Collatz (Barina) ya es el «En el mundo» de `razonamiento-matematico.diagramas-de-flujo` (misma etapa) | Otro hecho con valor de verdad desconocido: los números perfectos impares (Ochem y Rao 2012: si existe uno, pasa de 10¹⁵⁰⁰) |
| M7 | Letras de alternativas (decisión de Gerson, `docs/etapa3/decisiones.md`) | conectivos, ejemplo 13 (visto en la captura) | Las cajas se llaman A, B, C, D y las alternativas van de A a E: «**D** lleva el «no» a la etiqueta» y «olvida la caja D» en la misma línea; «Respuesta: A, A, C y D» | Cajas 1, 2, 3 y 4 |

### Bajas

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| B1 | Notación que cambia | motor `negarCuant` (verbal), paso de cuentas | «~[∃x: P(x)] ≡ ∀x: ~P(x)», sin «∈ A», cuando toda la unidad escribe ∀x ∈ A | Con «∈ A» |
| B2 | Prosa robótica | solución de «Ahora tú» de `negar` y `negarCuant` | La regla y el paso de cuentas se juntan y dicen dos veces lo mismo: «…se niega cada parte y el conectivo cambia a «y». Se niega cada parte y se cambia el conectivo.» | El paso de cuentas dice «En símbolos:» |
| B3 | Variedad | motor `deducir` (conectivos, «Ahora tú»): 3 casos en 67 semillas; `equivalente`: 6 fórmulas base | El alumno ve el mismo caso seguido | Más fórmulas de tres letras; queda anotado (cambia el tipo) |
| B4 | Códigos de error | motor `simplificar` y `traducir` | `L-ANT` para «cambiaste la flecha por un «y»», `L-CONV` para un «o» con el consecuente negado; `LP-COND-Y` para ∧ y para ∨ | Afinar los códigos cuando se mida (no cambia lo que ve el alumno) |
| B5 | Lee el número romano y el valor | proposicion, tipo `contar` | «El enunciado V no afirma nada que sea V o F»: el V numeral y el V valor en la misma frase | Decir «el quinto enunciado» cuando el numeral es V |
| B6 | Distractores flojos | tautologia ej. 15 (D: 4, E: 1), cuantificadores ej. 14 (E: 0) | «da V a la mitad», «no acepta ninguna»: no salen de un error descrito | Hipótesis; se dejan |
| B7 | Glosario que da un ejemplo | tautologia, glosario «tautología»: «(p ∧ q) → p» | Es la respuesta del ejemplo 6 de la idea 4 (no de la Predice) | Se deja |
| B9 | Lectura del juego | tautologia, juego | «Pasa 1 de las 4 cajas (etiqueta, sello)»: el paréntesis no dice qué es (está para que la leyenda se vea) | Se probó «…, por etiqueta y sello» y se leía como causa; se deja como está |
| B8 | Mira 3 de la idea 3 | ecuación «F → V = V · V → F = F» | Las dos cuentas son de la caja C, pero una es p → q y la otra q → p sin decirlo | Se deja; el texto lo dice |

### Contradicciones con la unidad hermana (algebra.logica-y-conjuntos, no se tocó)
- Conjuntos: Álgebra escribe {1, 3, 5} con comas; Aritmética, {2; 4; 6; 8} con punto y coma (el uso peruano, por la coma
  decimal). Decisión para Gerson: una sola en los dos cursos.
- La propiedad: Álgebra escribe p(x) en minúscula («∀x ∈ A: p(x)»); Aritmética, P(x) en mayúscula. Con p ya usada para
  una proposición, la mayúscula evita una letra con dos sentidos; Álgebra debería cambiar.
- Colores: en Álgebra el conjunto A va naranja (como p); en Aritmética, A va en tinta. Cursos distintos; se anota.
- Δ (disyunción exclusiva) solo está en Aritmética. Las definiciones de proposición, condicional, recíproca,
  contrarrecíproca, tautología, equivalencia, cuantificador y contraejemplo coinciden en lo que dicen.

## Lo que está bien y hay que copiar al molde
- `val()` de la unidad y un analizador aparte en la prueba: ningún valor de verdad se escribe a mano.
- Los `siFuera` de «se sabe que…» dicen con qué valores la fórmula da otra cosa, y es verdad en las 200 semillas.
- El juego de cada idea reserva lo de la Predice (ninguna caja con las dos cosas en la idea 2; todas con etiqueta en la 3).
- Letras de nivel 3 repartidas 6 y 6; «En el mundo» con fuente en el comentario y cautela en Wason.

## Reglas que faltan en el contrato o el validador
| Regla | Qué pediría | ¿Automática? |
| --- | --- | --- |
| `datos-respuesta` por tramos | Partir la línea de Datos en «·» y mirar cada «A ≡ B» contra lo que se pregunta (M2 se escapó por eso) | Sí |
| `glosario-predice` de una cifra | Mirar también respuestas de una cifra con el contexto («8 filas», «p → q es V» con los valores de la Predice) | En parte: con la frase, no con el número solo |
| `datos-conectivos` (lógica) | Cada signo de conectivo que aparece en enunciado o alternativas tiene su definición en Datos | Sí, para las unidades de lógica |
| `regla-presentada` | Lo que la regla nombra entre comillas o en su ecuación aparece antes en Lee o Mira | En parte (frases entre comillas y ecuaciones) |
| `mundo-repetido` | El hecho de «En el mundo» no se repite en otra unidad (palabra clave del hecho y de la fuente) | Sí, con una lista de nombres propios por unidad |

## Correcciones (10 dic)

Cada corrección con su prueba en `contenido/teoria/aritmetica/logica-proposicional.test.js` (bloque «auditoría», 9
pruebas nuevas). Las 9 fallan con la versión de la rama antes de corregir (comprobado con copias de `HEAD` en el
scratchpad) y pasan ahora. Validador con `calidad: 2` simulada, 200 semillas: 0.

| Hallazgo | Qué se hizo |
| --- | --- |
| M1 | Ejemplos 8 y 12 de cuantificadores y `negarCuant` del motor: la línea «la negación de … es …» cambió por `D_TRICO`, «Dos números cumplen una sola de estas: el primero es menor, igual o mayor que el segundo». Las respuestas no cambian. |
| M2 | Ejemplo 3 de de-morgan pregunta ~(q ∨ r) → ~q ∧ ~r, con la ley de los Datos aplicada a otras letras; la comprobación al cargar se rehizo con q y r. |
| M3 | Glosario: «tabla de verdad» da 2 filas con p sola y 4 con p y q; «recíproca», p = V y q = F (p → q es F, q → p es V); «contraejemplo», el 15 para «todo impar es primo» y el 2 para «todo primo es impar». |
| M4 | Motor: `datosDeTabla` arma los Datos de `clasificar`, `cuales` y `equivalente` con la definición de cada conectivo que aparece en el enunciado, la versión de «Así se resuelve» o una alternativa; con Δ y ↔ a la vez, y si no caben seis líneas, las dos van en una. `papel.json` regenerado con `herramientas/papel-generador.js` (cambió un paso). `casos.json` no cambia: las respuestas son las mismas. |
| M5 | Mira de la idea 3: un paso nuevo, «El antecedente es lo que va después de «si» o de «ya que», aunque la frase lo diga al final: «tiene sello, si tiene etiqueta» es el mismo cartel». Mira de la idea 5: un paso nuevo con las columnas de p → q y de ~p ∨ q (V, F, V, V las dos) y «una parte de una fórmula se puede cambiar por otra equivalente». |
| M6 | «En el mundo» de la idea 1: los números perfectos impares (6 y 28 son perfectos; si existe uno impar, tiene más de 1500 cifras: Ochem y Rao, Mathematics of Computation 81, 2012). El distractor de L-MUE pasa a «proposición falsa: nadie ha hallado ninguno». Hecho de memoria con cita exacta, no releído en la web: va con cautela («se sabe que, si existe…»). |
| M7 | Ejemplo 13 de conectivos: cajas 1, 2, 3 y 4; alternativas «1, 3 y 4», «1 y 3», «Solo la 3», «2 y 4», «3 y 4»; respuesta «A, cajas 1, 3 y 4». Prueba nueva: ningún ejemplo con alternativas A–E nombra cajas con letras. |
| B1, B2 | `negarCuant` escribe ~[∃x ∈ A: P(x)] ≡ ∀x ∈ A: ~P(x); el paso de cuentas de `negar` y `negarCuant` dice «En símbolos:» y ya no repite la regla. |
| B5 | `contar`: «no afirma nada que sea verdadero o falso» (antes «… que sea V o F» junto al enunciado V). |
| B3, B4, B6, B7, B8, B9 | Quedan anotados (variedad de `deducir`, códigos de error del motor, dos distractores flojos, un ejemplo del glosario, la ecuación de Mira 3). |

**Decidido por la sesión, Gerson revisa después:** el hecho nuevo de «En el mundo» de la idea 1; la línea de Datos de
la tricotomía; juntar Δ y ↔ en una línea de Datos cuando no caben. Las contradicciones con Álgebra (comas o punto y coma
en los conjuntos, P(x) o p(x)) quedan para Gerson: no se tocó la unidad hermana.
