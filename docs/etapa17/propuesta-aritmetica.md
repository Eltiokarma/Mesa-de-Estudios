# Propuesta de ideas: «Lógica proposicional» (`aritmetica.logica-proposicional`)

Etapa 17 · criterio delegado (`docs/metodo/unidad/etapa-delegada.md`) · 10 dic 2026 · **documento incompleto: la sesión se
detuvo por falta de créditos. Lo que sigue es el guion decidido y el estado al parar.** No hay conflicto crítico.

## Ideas (seis; hilo: una frase se revisa contra el caso, una caja de la agencia de encomiendas con etiqueta, sello y cinta)

1. `proposicion` «Qué es una proposición» (nueva) · la caja y su nota · misión: dejar una nota que afirme algo que no se cumple · Predice: la caja dentro de una funda (¿la nota sigue siendo V o F?).
2. `conectivos` «Los conectivos “y” y “o”» · dos ventanillas con cartel · misión: la caja que no pasa por el «o» · Predice: la caja con las dos cosas frente al «o».
3. `condicional` «El condicional» · cartel «si tiene etiqueta, entonces tiene sello» · misión: que solo B incumpla · Predice: caja sin etiqueta y con sello.
4. `tautologia` «Tablas de verdad» · las cuatro cajas posibles · misión: un cartel que no deja pasar ninguna · Predice: cuántas cajas con tres cosas (8).
5. `de-morgan` «Equivalencias y leyes lógicas» · la nota «no es cierto que…» y dos propuestas · Predice: caja con etiqueta y sin sello.
6. `cuantificadores` «Todos y alguno» (sin escribir) · estante de cajas · misión: hacer falsa «alguna caja tiene etiqueta» · Predice: la negación de «todas las cajas tienen etiqueta».

Notación: p, q, r, s; V, F; ~ ∧ ∨ Δ → ↔ ≡ ∀ ∃. Colores: p y etiqueta naranja, q y sello turquesa, lo pedido violeta, lo demás tinta (sin verde ni carmín).
Práctica: `plantillas/logica-practica/` (motor compartido con la teoría), tres tipos por idea: reconocer, negacion, contar · terna, deducir, simbolizar · cumple, traducir, falso · filas, clasificar, cuales · negar, equivalente, simplificar · contraejemplo, negar-cuant, valores.
«En el mundo» (comprobado en la web el 10 dic): 1 Collatz hasta 2⁷¹ (Barina, J. Supercomputing 2025) · 2 Shannon 1938, interruptores (de memoria, sin releer la fuente) · 3 las cuatro cartas de Wason (1966/1968; «menos de 1 de cada 10», según resúmenes) · 4 braille, 6 puntos y 64 combinaciones (Duxbury; KDLA) · 5 flash NAND, Masuoka 1987 (Kioxia; IEEE Spectrum) · 6 previsto: números de Fermat y Euler 1732 (641 × 6 700 417), sin verificar.

## Decisiones tomadas (Gerson revisa después)

1. Seis ideas: entra `proposicion`; se conservan los cinco ids de antes con otra Predice. Descartada la idea de inferencias de la investigación (no está en los temas del catálogo); cuantificadores se queda (sí está).
2. Disyunción exclusiva con «Δ» (uso de academia y San Marcos), no «⊻».
3. Objeto: caja de encomienda (pieza nueva `arit-encomienda`, dibujo de prueba). «Registro» de la investigación pasó a «sello», que se ve en la caja.
4. Sin laboratorio propio; la escena vieja `logica` iría a «Más mesas del tema» con `"rehacer"` (no se tocó: la comparte Álgebra).
5. Los errores que la investigación da por documentados van como `parcial` (investigación por verificar).
6. Collatz, braille y NAND reemplazan a Goldbach, IPv4 y los cisnes negros, que ya están en otras unidades.
7. Glosario (retoma, 10 dic): «antecedente», «consecuente» y «contraejemplo» van con `local: true`. En Razones y proporciones
   los dos primeros son los términos de una razón (otro significado); «contraejemplo» dice lo mismo en MCD y MCM, pero allá
   se define para cualquier regla y aquí para un «para todo»: así no se toca otra unidad. Descartado: borrar la definición
   de MCD y MCM para que el lector marque la de aquí.
8. Práctica `logica-practica`: dentro de una fórmula, los espacios de un paréntesis y el que sigue a un conectivo no se
   parten (para el celular); se quitó el distractor «Todos los alumnos trajeron su cuaderno» («habla de otra cosa»), que
   no sale de un error real; los pasos de «reconocer» y «traducir» ya no hablan de I, II, III en «Ahora tú» ni de
   «condicional» ante un «si y solo si»; en «contar», la prosa dice «el enunciado V» para no confundir el numeral con V.
9. «En el mundo»: Wason pasa a «solo cerca de una de cada diez personas» (cautela: la cifra sale de resúmenes); Fermat y
   Euler (641 × 6 700 417, comprobado al cargar) se dejan como hecho de manual sin haber abierto E26.
10. Prueba del curso: `lp-01` (filas falsas de (p ∨ q) → r) y `lp-02` (contraejemplos de «si x es impar, x es primo» en un
    tramo) a la reserva, con verificador propio; la forma ya tiene diez pares. Ari-25 y ari-26 (escena vieja) siguen igual.
11. El ícono de la unidad (dos interruptores) se queda: no muestra ninguna respuesta; dibujar la caja queda para Gerson.
12. `plantillas/logica` (compartida con Álgebra): `"rehacer": ["aritmetica.logica-proposicional"]` y `unidades` con las dos
    unidades en sus diez problemas de papel.

## Estado al parar (WIP)

**Retoma del 10 dic, ~21:00 UTC (fase 3 a 4).** La unidad instalada (0.3.0, seis ideas) es la versión de trabajo; las
partes de `docs/etapa17/wip-aritmetica/` quedaron viejas (la idea 6 y los arreglos están solo en el archivo instalado).
- Hecho: ideas 3 a 6 revisadas (texto, 60 ejemplos recalculados a mano, validador con `calidad: 2` simulada en 0 con 200
  semillas); glosario con `local: true` en antecedente, consecuente y contraejemplo; motor de `logica-practica` arreglado
  (pasos de `reconocer` y `traducir` según el banco, `contar` con «el enunciado V», sin el distractor «habla de otra
  cosa»); `casos.json` y `papel.json` regenerados y verificados aparte (3600 problemas, 0 fallas); `"rehacer"` y
  `unidades` en `plantillas/logica`; bloque LP en `nucleo/avance.js` con su prueba; `lp-01`, `lp-02` en la reserva.
- Cierre del constructor (10 dic, ~23:00 UTC): `logica-proposicional.test.js` nuevo (18 pruebas, evaluador propio);
  `ecuaciones-ancho` sin hallazgos en mira, regla, resuelve y ejemplos; capturas de los ocho momentos de las seis ideas
  miradas; `teoria.test.js`, avance, pruebas del curso, práctica, escena vieja y pieza en verde. Listo para el cierre
  (lector en frío y auditor). No se marcó `calidad: 2`; el validador simulado da 0 en 200 semillas.

## Decisiones para Gerson (auditoría del cierre, 10 dic; `rutinas/auditoria/aritmetica.logica-proposicional.md`)

1. «En el mundo» de la idea 1: Collatz ya era el de Diagramas de flujo (Razonamiento matemático). Va en su lugar «existe
   un número perfecto impar» (Ochem y Rao, Mathematics of Computation 81, 2012: si existe, pasa de 10¹⁵⁰⁰).
2. Datos de la negación con cuantificador: en vez de «la negación de “x > 7” es “x ≤ 7”» (el paso hecho), el hecho
   «dos números cumplen una sola de estas: el primero es menor, igual o mayor que el segundo».
3. Datos de las tablas: cada conectivo que aparece se define; con Δ y ↔ a la vez, en una sola línea si no caben seis.
4. Pendiente con Álgebra (Lógica y conjuntos, no se tocó): conjuntos con punto y coma aquí y con comas allá; P(x) aquí
   y p(x) allá. Se recomienda punto y coma (coma decimal) y P(x) mayúscula (p ya es una proposición).
