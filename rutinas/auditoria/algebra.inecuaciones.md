# Auditoría de contenido: «Inecuaciones» (algebra.inecuaciones)

1 dic 2026. Auditor externo (cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`; encargo de
`docs/metodo/unidad/5-auditor.md`), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara:
`docs/molde-unidad.md` §10. Reglas automáticas: `docs/metodo/unidad/reglas-validador.md`. Decisiones:
`docs/etapa11/propuesta-algebra.md` (§10 y «Cambios»). Lector en frío: `rutinas/frio/algebra.inecuaciones.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/algebra/inecuaciones.js` (sin `calidad: 2`, sin commit): las 5 ideas con sus momentos,
  «En el mundo» y los 75 ejemplos; «Ahora tú» y «Así se resuelve» en 200 semillas por idea; la prueba propia.
- Las piezas: `alg-limites` (nueva) y las opciones `enunciado` y `variableAlFinal` de `recta` (compartida).
- La práctica `plantillas/inecuaciones-practica/` (20 tipos, 4 por idea, `casos.json` y `papel.json`) y los problemas de
  esta unidad en los papeles de `grafica-perillas` (p5, p6, p9) e `inecuaciones-planteo` (p1 a p5 y p10).
- La prueba del curso: `in-01` e `in-02` y su verificador en `catalogo/pruebas/verificar.js`; el bloque `estudiadaIN`
  de `nucleo/avance.js` y su prueba.
- La app a 390 px con `--entera` (momentos y ejemplos), servidor propio en el puerto 4541.

**Validador.** `Teoria.problemas` con `calidad: 2` simulada, 200 semillas: sin hallazgos (antes y después de corregir).
`herramientas/papel-reglas.js`: sin hallazgos de esta unidad. `papel-generador.js --revisar`: al día.

**`recta` compartida.** Las dos opciones son aditivas: comparé la salida de la pieza de `HEAD` con la de ahora en todas
las figuras de las 34 unidades que usan `recta` (4079 dibujos, 4 semillas por unidad): solo cambian los 450 de
Inecuaciones. `recta.test.js` en verde.

**Cuentas.** Rehechas con scripts propios en
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e11/algebra-cierre/`, sin el
código de la unidad ni el `_v` de sus casos:
- `exporta.js` solo saca a JSON lo que ve el alumno; `verifica.py` lee el enunciado con el analizador de sympy y resuelve
  cada caso por su lado: `solveset` en los reales para toda inecuación (simple, doble, de sistema, producto o fracción),
  intersección para los sistemas, conteo de enteros, el mínimo de x² + bx + k por completar cuadrados para los k, y los
  planteos (juegos, sueldo con comisión, número escondido) probando enteros. Cada alternativa escrita (intervalo, unión,
  {…}, ∅, ℝ, número) se lee de su texto y se compara como conjunto. **2000 casos** (1000 de «Ahora tú» con cada opción,
  1000 de «Así se resuelve»): una sola opción cumple y es la marcada en los 1000; las 1000 respuestas cuadran. Después de
  corregir, otra vez: 2000 de 2000.
- Los 75 ejemplos, uno por uno (`ejemplos.js` los vuelca a texto): la respuesta y el valor de cada alternativa con el
  error que su explicación le atribuye. Todas las respuestas cuadran. Tres explicaciones no (M2, M6, B3).
- Las cinco Predice con sus distractores, las cinco preguntas de «En el mundo» (15/6,5; 13/6,5 = 2; la franja de 0,4 a
  0,8; Δ = 144 − 160; N(N − 20)(100 − N); (R₀ − 1)/R₀ ≤ 0,75 ⇔ 0 < R₀ ≤ 4; 11/12 ≈ 92 % y 17/18 ≈ 94 %), los 8 problemas
  del papel de la práctica, los 9 de esta unidad en los papeles viejos (p10 de planteo: [10; 20] y ⟨2; 7⟩, 17 km a 17 km/h,
  1 h) y `in-01` (5 y 6, con 6/4 y 7/5 de los errores) e `in-02` (26 y 10, con 25, 51, 101 y 9, 19, 37).

**Hechos de «En el mundo», contra fuente primaria (búsqueda del 1 dic).**
1. Nivel de congelación: la atmósfera tipo de la OACI parte de 15 °C y baja 6,5 K por km en la troposfera (OACI Doc 7488,
   ISO 2533). El glosario del NWS define *freezing level* como la altura donde el aire baja de 0 °C (la AMS: la menor
   altura con 0 °C). Bien. **Exagerado**: «se forma hielo en las alas» desde ahí; se forma si el avión cruza nubes (M5).
2. Zona habitable: Kasting, Whitmire y Reynolds (1993), *Icarus* 101, resumen: «conservative estimates for these distances
   in our own Solar System are 0.95 and 1.37 AU». Bien (la zona continuamente habitable por 4600 millones de años es más
   angosta, 0,95 a 1,15; el texto no la nombra). Venus 0,72 y Marte 1,52, bien.
3. Cardano, *Ars Magna* (1545), cap. 37: partir 10 en dos partes de producto 40, 5 ± √−15, «tan sutil como inútil» y
   «sofística». Bien (MacTutor y el artículo de Wikipedia sobre el libro; el texto latino no se pudo abrir desde aquí).
4. Efecto Allee: Courchamp, Clutton-Brock y Grenfell (1999), *TREE* 14(10): 405–410, define el efecto. El modelo
   N(N − A)(K − N) es el cúbico de manual del efecto Allee fuerte (equilibrios 0 y K estables, A inestable); el texto lo
   llama «un modelo simple», sin atribuírselo al artículo. Bien.
5. Sarampión: **falla** (A1). Y no pone muertes en primer plano (habla de contagios y del umbral).

No se pudo abrir desde esta sesión (el proxy no deja salir): who.int, pubmed.ncbi.nlm.nih.gov y la copia del PDF de
Courchamp. Lo de la OMS se verificó por el resumen del buscador de su nota «Sarampión» y de su página de inmunización.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| A1 | 10, 13 (dato del mundo) | Idea 5, «En el mundo» | «contagia en promedio a entre 12 y 18 personas», con fuente Guerra y otros (2017). Esa revisión sistemática dice lo contrario: que el 12 a 18 es la cifra que se suele citar y que las 58 estimaciones de 18 estudios varían mucho más. El «cerca del 95 %» no tenía fuente. | «Se suele citar de 12 a 18, aunque los estudios dan cifras más dispersas»; el 95 % con dos dosis, de la OMS; la fuente nombra OMS, Guerra (2017) para R₀ y Anderson y May (1991) para 1 − 1/R₀. |
| A2 | 1, 9 (enseña lo contrario) | Idea 5, figuras de Predice y de «Ahora tú» (lector en frío) | El cero del denominador se dibujaba como punto lleno: «un borde con círculo lleno entra» (Lee, idea 1). | Hueco siempre; Predice sin círculos (ver el informe del lector). |

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| M1 | 3, §0.4 (una letra, un significado) | Datos de 42 de los 75 ejemplos y de casi todo «Ahora tú»; en la idea 3, en el mismo recuadro | «⟨a; b⟩ deja fuera los bordes…» junto a «Con a > 0 … ax² + bx + c»: a y b son bordes y coeficientes a la vez (tabla de letras: coeficientes). También en la práctica. | El dato de intervalos sin letras: «Un borde con ⟨ o ⟩ queda fuera del intervalo; con [ o ], entra». |
| M2 | 13 (distractor de un error real) | Ejemplo 1.13 «El menor entero», alternativa C | «La C no divide entre 2», y vale 11: sin dividir, 2x > 11 se lee x > 11 y el menor entero es 12. | C = 12, «toma x > 11 y da 12». |
| M3 | 13 (lo que usa el resuelto está en Datos) | Ejemplo 3.10 «La pelota rápida» | El resuelto pasa todo a un lado y divide entre −5 invirtiendo; Datos no traían ni sumar a los dos lados ni invertir. | Agregar los dos datos. |
| M4 | 4h y encargo (una ecuación por línea) | Pasos de los ejemplos 1.8, 2.7, 2.11, 2.12, 2.13, 2.14, 2.15, 3.3, 3.9, 4.8, 4.11, 5.9 y la solución de dos tipos de «Ahora tú» (k positivo, juegos y número escondido) | Inecuaciones encadenadas dentro de la prosa: «La primera da 2x > 2, o sea x > 1. La segunda da 3x < 18, o sea x < 6.» | La cadena va al campo `ecuacion`, una condición por renglón (con el separador que la app parte); el texto dice qué se hace. |
| M5 | 10 (creíble) | Idea 1, «En el mundo» | «desde donde el aire está bajo 0 °C y se forma hielo en las alas»: el hielo se forma si el avión cruza nubes o lluvia a esas temperaturas, no siempre. | «más arriba, en las nubes, puede formarse hielo en las alas». |
| M6 | 13, 7 | Ejemplo 2.13 «Basta cumplir una», alternativa D | «⟨−∞; 5⟩ ∪ [2; +∞⟩»: dos intervalos que se pisan; ese conjunto es ℝ y así no se escribe. | D = ℝ: «x < 5, que junto con x ≥ 2 cubre toda la recta». |
| M7 | 5 (notación) | Idea 1, lectura del juego | Con x negativo: «2 · −1,5 + 3 = 0», sin paréntesis. | «2 · (−1,5) + 3 = 0». |
| M8 | 9, regla 3 (jugar sin aprender lo falso) | Idea 5, lectura del juego con p = q | «arriba y abajo iguales, la fracción vale 1», en la idea que enseña que donde el denominador vale 0 la fracción no existe. | «vale 1, salvo en x = p, donde no existe», con el punto hueco. |

### Baja (estilo)

| # | Dónde | Evidencia | Corrección |
|---|---|---|---|
| B1 | Idea 3, «En el mundo» | «Δ = 100 − 160 < 0» dentro de la prosa; «su producto nunca llega a 40» sin decir «con números reales» (Cardano sí multiplicó 5 + √−15 por 5 − √−15 y le dio 40). | Δ = 100 − 160 = −60 en su línea; «con números reales, x(10 − x) es siempre menor que 40». |
| B2 | Comentarios de las ideas 1, 2, 3 y 5 | TAL-REDONDEA y TAL-AISLADA citan «San Marcos, trampa anotada»: se puede leer como evidencia del error. En las ideas 1, 3 y 5 el comentario no repetía que los TAL-* son hipótesis (sí la cabecera). | «hipótesis; San Marcos la usa como trampa: no es evidencia del error»; «los TAL-*, hipótesis de diseño» en cada comentario. |
| B3 | Ejemplo 3.12, alternativa D | «36 + 4k < 0» da k < −9, que no tiene menor entero; −10 es el que queda junto al borde. | Decirlo. |

### Pedidos puntuales del encargo

1. **«En el mundo»**: arriba. Corregidos A1 y M5; el del sarampión no pone muertes en primer plano y su cifra del 95 %
   lleva ahora la OMS.
2. **TAL-* y E-DOS**: los 33 códigos TAL-* figuran como hipótesis de diseño en la cabecera, en cada comentario de idea
   (B2), en la práctica (`generador.js`: «los TAL-* son hipótesis de diseño») y en la propuesta. **E-DOS** solo aparece en la
   investigación de ChatGPT (`docs/investigacion/etapa11/algebra.inecuaciones.md`, con la etiqueta DOCUMENTADO de esa
   investigación, sin verificar); la unidad no lo usa: su error es TAL-UNA-CONDICION, «hipótesis de diseño (ChatGPT cita a
   Moreno, Socas y Hernández 2017, sin verificar)». Bien.
3. **Notación de intervalos**: ⟨a; b⟩ y [a; b] con «;» en toda la unidad, la práctica, `in-01`/`in-02` y los papeles; la
   prueba propia lo comprueba («nunca (a, b)»). Igual que Funciones y Ecuaciones de primer y segundo grado.
4. **Ecuaciones en su línea**: M4 y B1.
5. **Juegos antes de Predice**: idea 1, coeficiente positivo (Predice: dividir entre −2); idea 2, la parte común de dos
   condiciones (Predice: contar enteros con un borde que entra y otro que no); idea 3, la pelota, que está sobre la marca
   entre dos instantes, con a < 0 (Predice: x² < 9, con a > 0 y la raíz negativa); idea 4, el producto de tres factores
   simples, que alternan (Predice: el factor al cuadrado, que no alterna); idea 5, el signo de los tramos de (x − p)/(x − q)
   (Predice: qué borde entra). Ninguno enseña la regla antes. Con la corrección del lector, el cero de abajo del juego 5 va
   hueco (es lo honesto con Lee de la idea 1) y por eso el juego deja ver que q no entra; la Predice sigue preguntando lo
   demás (los tramos, el 1 que entra con ≥ y la unión). Decidido por la sesión, Gerson revisa después.
6. **Capturas**: nuevas, después de corregir, en `e11/algebra-cierre/despues/` (la de «En el mundo» de la idea 1 incluida).

## Lo que está bien y hay que copiar al molde

- La prueba propia rehace «Ahora tú» con un lector de conjuntos propio (intervalos, uniones, ∅, ℝ) en 400 semillas; mi
  verificación con sympy por otro camino dio lo mismo en 2000 casos.
- Los niveles suben de verdad: nivel 1 de un paso, nivel 2 con todo a un lado o dos condiciones, nivel 3 con planteo,
  enteros, parámetro k o un factor al revés, como en San Marcos.
- Las cuatro Predice viejas conservan pregunta, correcta e ids, y el avance (`estudiadaIN`) cuida a quien las terminó.
- «En el mundo» con preguntas que usan la regla de su idea con otros números (Puno a 13 °C, la franja de 0,4 a 0,8, el 12
  en dos partes, A = 20 y K = 100, el 75 %).
- La opción aditiva de una pieza compartida comprobada contra `HEAD` en todas las unidades que la usan.

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
|---|---|
| **Un cero del denominador nunca se dibuja lleno** (ni un borde que no entra), y la figura de una Predice no muestra con círculos lo que la Predice pregunta. | Semi: la primera, por unidad (la prueba propia); la segunda, el auditor. |
| **Una letra de un dato genérico no choca con la tabla de letras** («⟨a; b⟩» junto a «ax² + bx + c»). | Sí: si una letra de un recuadro está en `letras` con otro significado y el recuadro la usa como borde o nombre suelto, falla. |
| **Ningún paso de un resuelto lleva dos relaciones encadenadas en su texto** («da 2x > 2, o sea x > 1»). | Sí, en general: dos o más < > ≤ ≥ = con números o x en el `texto` de un paso, salvo las explicaciones de alternativas. |
| **Una alternativa escrita como unión no tiene trozos que se pisan** (⟨−∞; 5⟩ ∪ [2; +∞⟩). | Sí: leer la unión y exigir trozos disjuntos y ordenados. |
| **Una manija de arrastre no tapa un punto cuyo color dice algo.** | Sí: comparar `donde` con los puntos de la figura en la misma posición. |
| **Un dato del mundo con cifra se comprueba en la fuente que se cita, no en la que la repite** (A1). | No: el auditor. |

## Correcciones (1 dic)

Paso 3 del cierre (`docs/metodo/unidad/6-correcciones.md`). Pruebas nuevas al final de
`contenido/teoria/algebra/inecuaciones.test.js` (seis, «Lector en frío y auditoría») y en
`nucleo/kit/piezas/alg-limites.test.js` («reconocibles»). Miran los textos y las figuras de la versión anterior.

| # | Qué se hizo |
|---|---|
| A1 | Párrafos y fuente de «En el mundo» de la idea 5 como se propuso; la pregunta dice «R₀, que no puede ser negativo» (antes «valores positivos», que dejaba fuera el 0 desde la pregunta y vaciaba el distractor del 0). Prueba: la fuente nombra la OMS y no queda «12 y 18 personas». |
| A2 | `rectaSignos`: el cero del denominador va siempre hueco; los ceros de arriba, huecos con desigualdad estricta; Predice sin círculos. Prueba en 200 semillas y en todas las figuras fijas. |
| M1 | Dato de intervalos sin letras, en la teoría y en la práctica (`papel.json` regenerado). Prueba: ningún Datos dice «⟨a; b⟩». |
| M2 | C = 12. Prueba. |
| M3 | Datos de 3.10 con sumar e invertir. Prueba. |
| M4 | Las 12 cadenas de los ejemplos y las 4 de «Ahora tú» pasan a `ecuacion`, una condición por renglón. Además, «En el mundo» de la idea 1 va en tres líneas (15 − 6,5h < 0 · −6,5h < −15 · h > 15/6,5 ≈ 2,3). |
| M5 | Corregido. Prueba. |
| M6 | D = ℝ, explicada. |
| M7 | Paréntesis. Prueba. |
| M8 | Corregido, con el punto hueco «p = q». Prueba (q siempre hueco en el juego). |
| B1, B2, B3 | Corregidos. |
| Datos de invertir | «… < pasa a >, y ≤ pasa a ≥ (y al revés)» (lo pidió el lector; prueba). |
| Lector en frío | Todo lo de la ronda 1: `rutinas/frio/algebra.inecuaciones.md`, «Correcciones de la ronda 1». |

Después de corregir: validador con `calidad: 2` simulada en 200 semillas sin hallazgos; cuentas rehechas otra vez (2000
de 2000); prueba propia (17, con una que mira las manijas de los juegos 1, 2 y 5), `alg-limites` (4), `inecuaciones-practica` (32), `recta`, el bloque de `avance` y
`catalogo/pruebas/pruebas.test.js` en verde; `npm run catalogo`.

**Queda para Gerson** (decidido por la sesión): la Predice de la idea 5 sin círculos; el cero de abajo hueco también en
el juego de la idea 5 (deja ver que no entra antes de la Predice, que pregunta además los tramos y el borde que sí
entra); el «o» fuera de la regla de la idea 2; los tres objetos redibujados (siguen marcados como dibujo de prueba).
