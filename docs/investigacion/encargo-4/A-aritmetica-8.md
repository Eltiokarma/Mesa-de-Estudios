# Encargo 4 · Bloque A · Aritmética, parte 8: lógica proposicional y conjuntos

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [`3745e17a047d6e9ede6afee4024f2eddd58abc36`](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-aritmetica-8.md`.
- **Cobertura:** 2 unidades, 10 ideas y 60 instancias generadas: semillas 0, 1 y 2 de cada `resuelve` y `ahoraTu`. No hay bancos adicionales de ejemplos fijos.
- **Resultado:** **7 fichas CORREGIR: 0 graves, 5 medias y 2 leves.** Las claves de las instancias revisadas son correctas; los hallazgos afectan una condición y la pertinencia de las explicaciones.
- **Acumulado de cobertura, partes 1–8:** 16 de 19 unidades, 85 ideas, 630 ejemplos fijos y 510 instancias de la muestra mínima, más la comprobación adicional de la semilla 23 de la parte 5. Faltan estadística, análisis combinatorio y probabilidades.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Qué corregir |
|---|---|---|---|
| A-ARI-049 | **media** | `conjuntos` · `cartesiano` | La no conmutatividad enunciada necesita ambos conjuntos no vacíos |
| A-ARI-050 | **media** | `logica-proposicional` · `cuantificadores` | Justificar un existencial verdadero con un testigo que sí cumple |
| A-ARI-051 | **media** | `conjuntos` · `pertenencia` | La pregunta sobre {0} recibe una explicación sobre {∅} |
| A-ARI-052 | **media** | `conjuntos` · `pertenencia` | Incluir un extremo que no es múltiplo no explica sumar un elemento |
| A-ARI-053 | **media** | `conjuntos` · `conteo` | No trasladar el feedback de la unión al conteo de «solo A» |
| A-ARI-054 | **leve** | `conjuntos` · `potencia` | En n = 4, explicar que 16 incluye al conjunto completo |
| A-ARI-055 | **leve** | `logica-proposicional` · `de-morgan` | Dos fórmulas no equivalentes pueden no coincidir en ninguna fila |

## Alcance y fuente de contraste

Se revisaron `lee`, `predice`, `mira`, `regla` y todos los textos de las instancias indicadas, incluidas alternativas, pasos y retroalimentación. Se reconstruyeron las tablas de verdad en el orden VV, VF, FV, FF; se enumeraron conjuntos, productos y subconjuntos y se recalcularon las zonas de Venn. Se verificaron con cálculo independiente las tablas y los contraejemplos usados en las fichas.

La referencia de definiciones es Richard Hammack, *Book of Proof*, tercera edición, 2018, revisión 3.4 anunciada por el autor en febrero de 2025: [página del autor e índice](https://richardhammack.github.io/BookOfProof/) y [PDF](https://richardhammack.github.io/BookOfProof/Main.pdf). Los números de página citados abajo son los **impresos**, no los del visor. Los casos numéricos y las tablas de diagnóstico corresponden al código auditado o a comprobaciones propias, no a ejercicios copiados del libro.

No se revisaron `mundo`, el glosario como bloque separado ni la representación visual de los juegos.

## Fichas

### A-ARI-049 · aritmetica.conjuntos · idea cartesiano · regla.condicion

- **Ubicación:** [conjuntos.js, L610](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/conjuntos.js#L610).
- **Lo que dice el texto:** «Si A ≠ B, A × B ≠ B × A.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Si A y B son no vacíos y distintos, A × B y B × A son distintos. Si alguno es vacío, ambos productos son vacíos.»
- **Fuente:** Hammack, *Book of Proof*, 3.ª ed., §1.2, pp. 8–11, definición del producto cartesiano: [PDF, página impresa 8](https://richardhammack.github.io/BookOfProof/Main.pdf#page=20). La excepción se deduce directamente de la definición.
- **Nota:** Contraejemplo propio: A = ∅ y B = {1}. Son distintos, pero ∅ × {1} = {1} × ∅ = ∅. Basta añadir la condición; no hay que cambiar los ejemplos con ambos conjuntos no vacíos. La frase previa sobre igualdad de pares ordenados es correcta.

### A-ARI-050 · aritmetica.logica-proposicional · idea cuantificadores · ahoraTu.solucion

- **Ubicación:** [logica-proposicional.js, L613](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/logica-proposicional.js#L613), semilla 0.
- **Lo que dice el texto:** Pregunta si en {1, 2, …, 9} «existe x tal que x < 6» y justifica la clave Verdadera con «x = 6 no cumple x < 6.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Es verdadera: x = 1 pertenece al dominio y cumple 1 < 6. Basta un valor que cumpla.» La justificación debe distinguir el cuantificador y su negación.
- **Fuente:** Hammack, *Book of Proof*, 3.ª ed., §§2.7 y 2.10, pp. 53–55 y 59–62: [cuantificadores](https://richardhammack.github.io/BookOfProof/Main.pdf#page=65). Un existencial verdadero se establece con un testigo; un universal falso, con un contraejemplo.
- **Nota:** La lista «cumplen: {1, 2, 3, 4, 5}» sí respalda la respuesta, pero la frase principal escoge un contraejemplo irrelevante. En la semilla 1 conviene cerrar la justificación: todos los valores 1 a 6 cumplen x² ≥ x, por tanto es falsa la afirmación «no es cierto que para todo…». Mostrar un solo caso que cumple no sustituye la comprobación universal.

### A-ARI-051 · aritmetica.conjuntos · idea pertenencia · ahoraTu.siFuera

- **Ubicación:** [conjuntos.js, L190](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/conjuntos.js#L190), semilla 1.
- **Lo que dice el texto:** A «¿Cuántos elementos tiene {0}?», quien elige cero recibe «Un conjunto que contiene a ∅ ya tiene un elemento: el ∅.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «{0} contiene un elemento: el número cero. Que ese número sea cero no vuelve vacío al conjunto.» Reservar la explicación sobre ∅ para una pregunta sobre {∅}.
- **Fuente:** Hammack, *Book of Proof*, 3.ª ed., §1.1, pp. 3–4, cardinalidad y conjunto vacío: [PDF](https://richardhammack.github.io/BookOfProof/Main.pdf#page=15).
- **Nota:** La clave 1 es correcta. El problema es cambiar el objeto escrito en el enunciado. Se evalúa con la convención escolar de esta unidad, que presenta los números como elementos numéricos; no se está introduciendo la construcción de los naturales mediante conjuntos de la teoría axiomática.

### A-ARI-052 · aritmetica.conjuntos · idea pertenencia · ahoraTu.siFuera

- **Ubicación:** [conjuntos.js, L179](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/conjuntos.js#L179), semilla 0.
- **Lo que dice el texto:** Para {x ∈ ℕ : 5 ≤ x < 13, x múltiplo de 3}, la opción 4 recibe «x < 13 deja fuera al 13.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Cumplen 6, 9 y 12: son tres. El 13 tampoco cumple ser múltiplo de 3, aunque se permitiera el extremo.» Si el distractor se quiere atribuir a incluir indebidamente el extremo superior, ese extremo debe satisfacer las demás condiciones.
- **Fuente:** Hammack, *Book of Proof*, 3.ª ed., §1.1, pp. 3–7, conjuntos definidos por propiedad: [PDF](https://richardhammack.github.io/BookOfProof/Main.pdf#page=15). Enumeración independiente del conjunto generado.
- **Nota:** Cambiar < por ≤ en este caso **no** cambia el conjunto. Por eso el valor 4 no representa el error que se le atribuye. La clave 3 permanece correcta. Es un problema en la correspondencia entre distractor y explicación, no en el conteo final.

### A-ARI-053 · aritmetica.conjuntos · idea conteo · ahoraTu.siFuera

- **Ubicación:** [conjuntos.js, L435–436](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/conjuntos.js#L435), semilla 1.
- **Lo que dice el texto:** Con n(A) = 15, n(B) = 17 y n(A ∩ B) = 5, se pregunta «solo A». La opción 15 dice «Eso cuenta dos veces a los 5 de la intersección»; la opción 5 añade «se repetían una vez».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** Para la opción 15: «Contaste todo A, incluidos los 5 que también están en B. Solo A tiene 15 − 5 = 10.» Para la opción 5: «Restaste la intersección dos veces. Para obtener solo A basta quitarla una vez de los 15.»
- **Fuente:** Hammack, *Book of Proof*, 3.ª ed., §§1.5 y 1.7, pp. 18–24, diferencia y regiones de Venn: [PDF](https://richardhammack.github.io/BookOfProof/Main.pdf#page=30). Recálculo propio del caso.
- **Nota:** En el número n(A) la intersección está contada una sola vez, no dos. El doble conteo ocurre en n(A) + n(B), que es otro cálculo. La clave 10 está bien; el feedback debe corresponder a la región que se pidió.

### A-ARI-054 · aritmetica.conjuntos · idea potencia · ahoraTu.siFuera

- **Ubicación:** [conjuntos.js, L536](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/conjuntos.js#L536), semilla 1.
- **Lo que dice el texto:** Para 4 elementos y subconjuntos propios, la opción 16 recibe «4² no cuenta subconjuntos.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «Hay 2⁴ = 16 subconjuntos en total, pero uno es A mismo. Los propios son 16 − 1 = 15.» Puede añadirse que n² no es una fórmula general para contar subconjuntos.
- **Fuente:** Hammack, *Book of Proof*, 3.ª ed., §§1.3–1.4, pp. 12–17: [subconjuntos y conjunto potencia](https://richardhammack.github.io/BookOfProof/Main.pdf#page=24).
- **Nota:** En n = 4 coinciden numéricamente 4² y 2⁴. El alumno que eligió 16 pudo haber aplicado correctamente 2⁴ y olvidado excluir A. No debe atribuirse necesariamente a elevar al cuadrado. La clave 15 y la definición explícita de propio como distinto de A son correctas.

### A-ARI-055 · aritmetica.logica-proposicional · idea de-morgan · ahoraTu.siFuera

- **Ubicación:** [logica-proposicional.js, L491](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/aritmetica/logica-proposicional.js#L491), semilla 1, opción p ∨ q frente a ~(p ∨ q).
- **Lo que dice el texto:** «Coinciden en algunas filas, pero en p = V, q = V difieren.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «No son equivalentes: con p = V y q = V, p ∨ q es V y su negación es F.» Suprimir la afirmación genérica de que coinciden en alguna fila, o calcular si realmente ocurre.
- **Fuente:** Hammack, *Book of Proof*, 3.ª ed., §§2.2 y 2.6, negación y equivalencia: [PDF, p. 50](https://richardhammack.github.io/BookOfProof/Main.pdf#page=62).
- **Nota:** Cálculo propio: p ∨ q tiene columna V,V,V,F; ~(p ∨ q), F,F,F,V. **No coinciden en ninguna fila.** El contraejemplo que ya muestra la app es válido y basta para rechazar la opción; lo que sobra es la introducción no comprobada.

## Registro de recálculo

R = `resuelve`; T = `ahoraTu`. Cada celda enumera las semillas **0 / 1 / 2**.

| Unidad · idea | R: 0 / 1 / 2 | T: 0 / 1 / 2 |
|---|---|---|
| lógica · conectivos | F / F / V | V / V / la oración declarativa sobre el agua |
| lógica · condicional | V / V / V | V / V / V |
| lógica · tautologia | contradicción / contingencia / contingencia | contingencia / contradicción / contingencia |
| lógica · de-morgan | ~q → ~p / ~q → ~p / ~p ∨ q | p → ~q / ~p ∧ ~q / ~q → ~p |
| lógica · cuantificadores | V / V / V | V / F / F |
| conjuntos · pertenencia | 5 / {2,3} ⊂ A / 2 | 3 / 1 / {5,2} ⊂ A |
| conjuntos · operaciones | {2,5} / {3,5,6} / {3,4,5,7,8} | {2,3,6,7,8} / {6,7} / {2,3,4,5} |
| conjuntos · conteo | 23 / 5 / 9 | 25 / 10 / 2 |
| conjuntos · potencia | 16 / 63 / 128 | 128 / 15 / 128 |
| conjuntos · cartesiano | 9 / 8 / (3,2) | 18 / 16 / (3,1) |

También se comprobaron las tablas completas de los ejemplos de clasificación: ~(p → q) ∧ q = FFFF; (p ∧ q) ∨ ~q = VVFV; ~p ∨ q = VFVV. La contrarrecíproca comparte la última columna. Las uniones, diferencias y complementos se verificaron sobre los universos expresamente dados.

**Sin hallazgos:** Unidad `logica-proposicional`: ideas `conectivos`, `condicional` y `tautologia`, sin observaciones. Unidad `conjuntos`: idea `operaciones`, sin observaciones.

## Criterios y límites

- La oración «El agua hierve a 50 °C a nivel del mar» aparece como ejemplo de **proposición**, no de hecho verdadero. Ser falsa no le quita ese carácter; no se denuncia como error de física.
- La unidad define ⊂ mediante inclusión de todos los elementos y diferencia expresamente los subconjuntos propios. No se impone otra notación ni se cambia 2ⁿ − 1 por 2ⁿ − 2: este último número correspondería a excluir también el vacío cuando A es no vacío.
- El ejemplo de comprensión {x : x es par y x < 10} se lee junto con la tarjeta que fija U = {1,…,9}; no se interpreta como todos los enteros negativos y positivos.
- Se observó un patrón de retroalimentación compartida que no siempre se adapta a la variante. Los casos de las fichas son reproducibles con las semillas mínimas; no se afirma haber revisado todas las semillas posibles.
