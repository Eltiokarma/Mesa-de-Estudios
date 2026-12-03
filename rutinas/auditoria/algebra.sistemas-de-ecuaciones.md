# Auditoría de contenido: «Sistemas de ecuaciones» (algebra.sistemas-de-ecuaciones)

3 dic 2026. Auditor externo (cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la
unidad. Revisé cada punto de `docs/metodo/unidad/lecciones-e10-e11.md` en las seis ideas. Decisiones:
`docs/etapa13/propuesta-algebra.md` (sección «Cierre»). Lo que vio el lector en frío está en
`rutinas/frio/algebra.sistemas-de-ecuaciones.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/algebra/sistemas-de-ecuaciones.js` (sin `calidad: 2`, sin commit): las 6 ideas con sus
  momentos, los 90 ejemplos, «Ahora tú» y «Así se resuelve» en 200 semillas por idea, el glosario.
- La pieza `nucleo/kit/piezas/alg-sistema.js` (sin commit).
- La práctica `plantillas/sistemas-practica/` (24 tipos, `casos.json`, `papel.json`): 3 problemas por tipo y los 8
  del papel, rehechos a mano.
- La app a 390 px (`--entera --lector`, 139 capturas, y 22 capturas finales de lo cambiado y de las ideas 3, 4 y 6),
  servidor propio en el puerto 4584. `ecuaciones-ancho.js`: todo cabe.

**Cuentas.** Rehechas con scripts propios en `/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e13/algebra-cierre/`, sin el código de la unidad: `volcar.js` saca el texto que ve el
alumno y `cuentas/semillas.js` lo lee, resuelve aparte y compara.
- **Teoría:** 2 400 preguntas («Ahora tú» y «Así se resuelve», 200 semillas × 6 ideas): 2 400 cuadran, 0 raras. Las 6
  Predice con sus distractores; las misiones ((6; 4), multiplicadores 3 y 2, pedido B (1; 4), a = 2, F2 − F3, x = 7); los
  30 ejemplos de nivel 3, una sola alternativa vale en cada uno.
- **En el mundo:** Cramer m = 2, n = 3; la diagonal del tomógrafo; Nueve capítulos 37/4, 17/4, 11/4 (y 5y + z = 24);
  doble pesada √(400·441) = 420 y √(250·360) = 300; la DXA en enteros (2·3 − 3·2 = 0, 2·2 − 3·1 = 1).
- **Práctica:** 72 problemas (3 por tipo) y los 8 del papel: 0 fallas. El caso de `casos.json` que cambió (abajo) se
  rehízo: 2x + 2y = 2; 5x + 4y = 6 da y = −1.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Cómo quedó |
|---|---|---|---|---|
| A1 | 8, 14 | Idea 1, leer el cruce (`casoLeerGrafica`) | Salían rectas que se cortan a 2,7°: el cruce no se distingue de sus vecinos en la cuadrícula. | Solo rectas a 25° o más, cruce entero en la cuadrícula, dentro de la ventana y sin marcar. Prueba en 200 semillas. |
| A2 | 5 | Idea 5, «Vale si» de la regla | «Una fila 0 = 0 deja infinitas ternas»: falso si otra fila da 0 = c. | «Si sale 0 = c con c ≠ 0, ninguna; si no, y sale 0 = 0, infinitas». Dato nuevo `escalera3` en los ejemplos que lo usan. |
| A3 | 8 | Idea 3, Juega | Con el pedido B en 3 kg de mango la papaya salía a precio negativo. | El control de mango del pedido B llega hasta 2; la misión (1; 4) sigue alcanzable. |
| A4 | 19 | En el mundo, ideas 2, 4, 6 y 1 | DXA citada a «Ebbs» (es Jebb, 1997); tomógrafo sin Cormack en el Nobel; doble pesada atribuida a NIST sin fuente; el oxímetro «resuelve» ecuaciones. | Jebb, Br. J. Nutr. 77:151-163; Nobel 1979 compartido con Cormack; NIST fuera; el oxímetro traduce sus lecturas con una tabla de calibración. |

### Media

| # | Punto | Dónde | Evidencia | Cómo quedó |
|---|---|---|---|---|
| M1 | 3, 7 | Idea 5, regla | El texto decía «con la primera se quita x» y la tabla hacía F2 − F3. | Filas F1, F2, F3 en toda la idea; texto «hasta formar una escalera»; prueba sin Δ en Gauss. |
| M2 | 3 | Idea 3, Juega y regla | Δ y el aspa aparecían sin cuenta; Δx en la regla sin números. | La lectura muestra el aspa con números; la regla calcula Δx = 50 y Δy = 40. |
| M3 | 10 | Ideas 4, 5 y 6 | Rótulos tachados por rectas (Rouché), «(7; 3)» cruzado por la curva, rótulo sobre la tabla (Mira de Gauss), raya suelta del cuaderno. | Rótulos movidos; prueba que lee el SVG y exige rótulos sin trazos encima; cuaderno con 5 renglones. |
| M4 | 12 | Idea 5 (teoría y práctica), dato `escalonar` | «Se halla primero la letra de la última fila y se sube» es el método. | «Una letra ya hallada se puede reemplazar por su valor en las otras ecuaciones». |
| M5 | 9 | Idea 1, Lee | El sándwich no se reconocía. | Pan con tapa en arco, lechuga y relleno; sigue marcado de prueba. |
| M6 | 3 | Ideas 2 y 6, Lee y Predice | La fila 2 cambiaba sin aviso; x + y = 10 no salía del texto. | Predice dice que es otro sistema; Lee de la idea 6 da el medio perímetro y x + y = 10. |

### Menor

- Ejemplo 14 de la idea 6: «y = ⏎ x²» partido a 390 px. Corregido con espacios duros.
- Práctica `multiplicar-ambas`: con |b₁| = |b₂| bastaba restar. Ya no sale; el caso de `casos.json` se rehízo.
- Ejemplos con x e y sin color (3, 5, 7, 13, 14 de la idea 6): coloreados. En los enunciados generados de «Ahora tú»
  de la idea 6 y en la práctica, x e y van en tinta, como en las otras prácticas del curso (anotado).
- Las 18 tarjetas del lector no tienen dibujo; el método no lo pide (decisión en la propuesta).

## Reglas nuevas para el validador

| Regla | Qué mira | Dónde vive hoy |
|---|---|---|
| Cruce legible | Cruce entero, en la cuadrícula, ángulo ≥ 25°, sin marcar | prueba de la unidad |
| Rótulos sin trazo | Ningún rótulo de `ejes` con una línea encima | prueba de la unidad (generalizable a la pieza `ejes`) |
| «Vale si» de clasificación | Una fila 0 = 0 no se afirma como infinitas sin descartar 0 = c | a mano |

## Correcciones (3 dic)

Todas las altas y medias quedaron corregidas (tabla de arriba). Pruebas: la de la unidad, la de `alg-sistema` y la de
la práctica, 63 de 63 en verde; validador con 200 semillas, sin problemas; `ecuaciones-ancho.js`, todo cabe.
