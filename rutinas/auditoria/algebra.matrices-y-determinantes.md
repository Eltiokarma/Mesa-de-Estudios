# Auditoría de contenido: «Matrices y determinantes» (algebra.matrices-y-determinantes)

3 dic 2026. Auditor externo (cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la
unidad. Revisé cada punto de `docs/metodo/unidad/lecciones-e10-e11.md` en las seis ideas. Decisiones:
`docs/etapa14/propuesta-algebra.md` (§10). Lo que vio el lector en frío está en
`rutinas/frio/algebra.matrices-y-determinantes.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/algebra/matrices-y-determinantes.js` (sin `calidad: 2`, sin commit): las 6 ideas con sus
  momentos y la Mira paso por paso, los 90 ejemplos, «Ahora tú» y «Así se resuelve» en 200 semillas por idea, el
  glosario y las cuatro mesas.
- La pieza `nucleo/kit/piezas/alg-matriz.js` y su prueba.
- La práctica `plantillas/matrices-practica/` (21 tipos, `casos.json`, `papel.json`) y los ítems `md-01` y `md-02`.
- La app a 390 px (`--entera --lector`, 139 capturas, y 37 capturas finales de lo cambiado), servidor propio en el
  puerto 4602. `ecuaciones-ancho.js`: todo cabe.
- La coherencia con «Sistemas de ecuaciones» (calidad 2): Δ, F1 a F3, Rouché.

**Cuentas.** Rehechas con scripts propios en `/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e14/algebra-cierre/`, sin el código de la unidad y sin `_v`: `rehace.js` lee las matrices y los
números **del texto que ve el alumno** (también la forma «de filas [..], [..] y [..]»), resuelve aparte (determinante por
cofactores, rango por eliminación, inversa por fórmula, Rouché por Δ y Δx) y compara.
- **Teoría:** 2 400 preguntas («Ahora tú» y «Así se resuelve», 200 semillas × 6 ideas, los 24 tipos): 2 400 cuadran,
  0 fallas, y ningún distractor a menos del 2 % de la correcta. Las 6 Predice con todos sus distractores
  (MT10, MT11, TAL-REGLA; MT2, MT1, TAL-AB-REVES = (AB)ᵀ; 12, 14, 24; MT7 = [2, 0; 0, 2], MT23 = 5/3, MT13 = 7; 3, 1, 0).
  Las misiones (a₂₁; transponer la triangular; AB de 2 × 1; det 0 sin columnas nulas; M = [1, −1; −1, 2] para
  A = [2, 1; 1, 1]; rango 3). Los 30 ejemplos de nivel 3 con cada distractor rehecho: una sola alternativa vale en cada
  uno. Las Mira: el rectángulo 24 − 4 − 6 − 4 = 10, det(2A) = 40, Sarrus 13, A·A⁻¹ = I, X = [1; −1], rango 2 con
  bajan 16 y suben 16.
- **En el mundo:** 250 + 20 → 255 (uno); 36 − 6 = 30 → 15; 0,2·20 + 0,4·5 = 6; (30·20 − 10·5)/2 = 275 y
  (20·15 − 8·5)/2 = 130; det [2, 4; 3, 6] = 0; [1, 1, 1] = [1, 0, 0] + [0, 1, 1].
- **Práctica:** 450 problemas leídos del texto (30 por tipo, 15 tipos) y uno a mano de cada uno de los 21 tipos:
  0 fallas. Los 8 del papel, a mano: bien. `md-01` (40, 10, 20, 2 560; −54, −18, −6, −39 366) y `md-02` (11, 13, 6, −5).
- **Validador** con `calidad: 2` simulada y 200 semillas: sin problemas (antes y después).

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

Ninguna. Todas las cuentas están bien.

### Media

| # | Punto | Dónde | Evidencia | Corrección propuesta |
| --- | --- | --- | --- | --- |
| M1 | Contrato 4 (sin falsedades); pedido 2 | idea 4: `aprendizaje`, regla, Mira paso 5; «En el mundo» 4 | «ad − bc es el área con signo», «es el área del paralelogramo…, con signo». Un área no es negativa: el alumno puede responder «área −10». El agrimensor: «la mitad de la suma es el área» (sin el valor absoluto). Los ejemplos sí lo decían («sin el signo»). | «Su valor absoluto es el área»; en Mira, «el área es su valor sin el signo, su valor absoluto: 10»; el agrimensor, «sin su signo». |
| M2 | Lección 3 (nada sin presentar) | idea 4, Mira último paso | Sarrus se nombraba («los productos que bajan menos los que suben») con «det = 13 − 0 = 13»: no se dice cuáles son los seis productos. La regla, los ejemplos y «Ahora tú» lo dan por sabido. | Dos pasos: los tres que bajan (a₁₁a₂₂a₃₃, a₁₂a₂₃a₃₁, a₁₃a₂₁a₃₂) y los tres que suben, con sus cuentas. |
| M3 | Lección 3; pedido 1 (Rouché) | idea 6, Mira último paso y regla | La regla dice «un sistema tiene solución si su matriz y su matriz ampliada tienen el mismo rango», pero la Mira no compara rangos: solo «[1, 2, 3; 2, 4, 7] → [0, 0, 1]», que además hace creer que la escalonada entera es [0, 0, 1]. El sistema iba en una línea con «;», como las filas. | Dos pasos: el sistema renglón por renglón, la matriz y la ampliada; después rango 1 contra rango 2, con «0 = 1», como el «0 = c» de «Sistemas». |
| M4 | Lección 4 (doble sentido) | idea 3, Lee 1 y 2 (y la figura); ejemplo 7 | «El colegio A … el B» y en la tarjeta siguiente «el pedido es la matriz A … los precios, la columna B»: el colegio B es una fila de A. El ejemplo 7 usaba colegios C y D, con respuesta «C: S/ 38; D: S/ 44». | Colegios con nombre: San Juan y Santa Rosa; Grau y Bolognesi. También el valor por defecto de la pieza. |
| M5 | Lecciones 4 y 3 | idea 6, Juega y mesa 4 | Controles «x (veces F1)» e «y (veces F2)»: x e y son las incógnitas de la tabla de letras. «Un ajuste al final» no dice a qué número se suma. | «veces F1», «veces F2», «ajuste del último número»; la consigna lo dice. |

### Menor

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| m1 | Lección 11 (un color por variable) | idea 1, Predice y Mira; idea 2, Predice | La matriz pedida se llamaba «A» en violeta, y en la misma Mira «A = [3, 4, 5; …]» iba en naranja (A es el anaquel). En la idea 2, un bloque «A» en tinta. | El bloque pedido se rotula «aᵢⱼ = 2i + j» (violeta) y la ecuación final dice «la matriz: […]»; el A de la idea 2, naranja. |
| m2 | Lección 4 | ejemplo 14 de la idea 2 | «[1, a, 4; 2, 5, b; c, 7, 9]» con «a = a₂₁ = 2»: la incógnita a y el elemento aᵢⱼ con la misma letra. | x, y, z. |
| m3 | Redacción | «Ahora tú»/«Así se resuelve», tipos sumaT y elementoProd | «Si A, de filas [..], [..] y [..], ¿cuánto vale…?»: la frase no tiene verbo. | «Si A tiene filas …, ¿…?» (función `tiene`). |
| m4 | Claridad | dato `identidad` | «I = [1, 0; 0, 1] (de 3 × 3: con 1 en la diagonal y 0 en lo demás)». | «La identidad I tiene 1 en la diagonal y 0 en lo demás: en 2 × 2, I = [1, 0; 0, 1]». |
| m5 | Matemática | reglas 5 y 6, `aprendizaje` | «existe solo si det A ≠ 0» y «rango n solo si det A ≠ 0» dicen media equivalencia; los ejemplos dicen «si y solo si». | «si y solo si» en todas. |
| m6 | Lección 1 | idea 1, regla | «Con m = n, es una matriz cuadrada» se partía en «m / = n». | «Si m y n son iguales, …». |
| m7 | Notación | ejemplos 9, 13 y 15 de la idea 6 y el tipo rouche | Los sistemas van con «;» entre ecuaciones («x + y = 2; 2x + 2y = 5»), el mismo signo que separa filas. | **No se cambió:** es la notación de «Sistemas de ecuaciones» (calidad 2) y un sistema se distingue por sus «=». Gerson decide si se cambia en las dos. |

**Coherencia con «Sistemas de ecuaciones».** Δ = a₁b₂ − a₂b₁ allá y det [a, b; c, d] = ad − bc aquí son la misma
aspa; la idea 4 lo dice en Lee. F1, F2 y F3 se usan igual (F2 − 2F1). Allá se clasifica con Δ y con «0 = 0» o «0 = c»;
aquí el rango entra sin contradecirlo: la Mira nueva lee el «0 = 1» de la ampliada como rango 2. No se repite ningún
ejemplo de la unidad de sistemas (busqué sus sistemas y matrices). No se repite ningún «En el mundo» del repo.

**Notación en línea.** [1, 4, 0; 2, 5, 3] se lee sin ambigüedad (el lector en frío no se equivocó en ninguna), pero el
«;» solo se explicaba en la tarjeta 2 de Lee, que el alumno puede saltar, y no se decía qué separa la coma. Se explica
ahora en Lee (comas dentro de una fila, «;» entre filas, y la forma «de filas [..] y [..]» de las matrices grandes) y en
los Datos de la Predice de la idea 1, que es donde aparece la primera matriz en una línea. Las columnas, (4; 1), y los
pares de «Sistemas» usan el mismo «;» con el mismo sentido (separa renglones).

## Lo que está bien y hay que copiar al molde

- La prueba propia rehace «Ahora tú» y «Así se resuelve» en 400 semillas por otro camino (determinante por
  permutaciones, rango con fracciones exactas) y el valor de cada distractor con error del motor.
- `larga()` y `filas()`: una 3 × 3 no se escribe en un renglón del celular; se da por filas, que bajan de renglón.
- La Predice de la inversa se comprueba con la idea anterior (fila por columna), y el juego busca la inversa de otra A,
  sin receta: la regla 3 se cumple sin adelantar.
- Los distractores salen de errores con su valor exacto en todas las ideas, y la forma no delata la correcta
  (`sinForma`: si la correcta lleva fracciones, otra también).

## Reglas nuevas para el validador

| Regla | Qué pediría | ¿Automática? |
| --- | --- | --- |
| `regla-sin-presentar` | Una palabra o fórmula que la regla nombra por primera vez («Sarrus», «matriz ampliada») aparece antes en Lee, Juega o Mira con su contenido, no solo con su nombre. | En parte: se puede buscar el término en lo anterior; ver que está explicado, a mano. |
| `letra-nombre` | Un nombre propio de una sola mayúscula («el colegio A») no coincide con una letra de la tabla de letras de la unidad. | Sí: `/\b(colegio|equipo|tienda|grupo) [A-Z]\b/` contra `def.letras`. |
| `control-letra` | La etiqueta de un control del juego no empieza por una letra de la tabla de letras con otro significado («x (veces F1)»). | Sí, contra `def.letras`. |
| `area-signo` | Si una unidad dice «área» junto a «determinante» o «con signo», dice también «valor absoluto» o «sin el signo». | Solo como aviso. |

## Correcciones (3 dic)

Todo lo medio y lo menor, salvo m7 (decisión de Gerson). Cada corrección tiene su prueba en
`contenido/teoria/algebra/matrices-y-determinantes.test.js` (bloque «Correcciones del cierre»), y las 7 pruebas nuevas
fallan con la versión anterior de la unidad (probado copiando la versión de antes y corriendo la prueba).

- **M1:** `aprendizaje`, regla («Su valor absoluto es el área…; el signo cambia si se intercambian»), Mira paso 4 («El
  área es su valor sin el signo, su valor absoluto: 10») y el agrimensor («la mitad de la suma, sin su signo, es el
  área»). Prueba «área: …valor absoluto…».
- **M2:** la Mira de la idea 4 tiene dos pasos de Sarrus con los productos por nombre y con sus cuentas
  (1·1·1 + 2·3·2 + 0·0·0 = 13; 0·1·2 + 1·3·0 + 2·0·1 = 0). Para no pasar del tope de 7 pasos se juntaron los dos pasos
  de lo que sobra del rectángulo. Prueba «Sarrus».
- **M3:** la Mira de la idea 6 termina con el sistema renglón por renglón, la matriz y la ampliada, y los dos rangos
  (1 y 2, «0 = 1»). Prueba «rango y sistemas».
- **M4:** colegios San Juan y Santa Rosa (Lee y figura), Grau y Bolognesi (ejemplo 7); el valor por defecto de la pieza
  `pedido` también. Prueba «letras».
- **M5:** controles y consigna del juego 6 y de la mesa 4; el Lee de «Qué mirar al jugar» dice que la matriz va en
  cientos de gramos. Prueba «letras».
- **m1 a m6:** como en la tabla. Pruebas «colores» y «redacción».
- **Topes del validador:** al corregir, la regla 4, dos `aprendizaje` y dos consignas pasaban de su tope de palabras; se
  acortaron. El validador con `calidad: 2` simulada y 200 semillas: sin problemas.
- **Cuentas que cambiaron:** ninguna respuesta cambió. Los textos nuevos con números se rehicieron (Sarrus 13 y 0;
  rango 1 y 2 de [1, 2; 2, 4] y [1, 2, 3; 2, 4, 7]; A² = [1, 4; 0, 1] con sus cuatro cuentas; 4 · det(A⁻¹) = 1).
  `rehace.js` volvió a dar 2 400 de 2 400 y la práctica 450 de 450.
- **Pendiente:** m7 (Gerson); el dibujo de las diagonales de Sarrus en las tarjetas (objeto nuevo de `alg-matriz`; hoy
  la Mira las nombra y las cuentas las listan), ver `rutinas/frio/`.
