# Lector en frío: `razonamiento-matematico.trazos-y-perimetros` (23 dic 2026)

**Ojo, límite de esta ronda:** la sesión auditora no tenía cómo lanzar un subagente lector. La lectura la hizo el mismo
auditor **antes de abrir el código**, solo con las capturas `--entera --lector` a 390 px (momentos de las seis ideas y 18
tarjetas de ejemplos, tres por idea, con nombres que no dicen la idea). No es un lector independiente: falta esa ronda.

Capturas en el scratchpad de la sesión (`e18out/razonamiento-matematico.trazos-y-perimetros/lector/`, 137 archivos, sin
pantallas de error). Todas las cuentas vistas se rehicieron a mano: correctas y con una sola respuesta.

## Lo que se entendió sin ayuda

- Idea 1 (vértices impares): la reja, el cruce sin soldar «como un puente» y el juego llevan solos a la regla de 0 o 2.
- Idea 2 (repetir lo menos posible): el juego muestra 34 cm con final libre y el Predice pide volver al inicio: 40 cm.
- Idea 3 (inicio y final obligados): la T de alambre se resuelve con lo visto; 16 cm.
- Idea 4 (lado común): las tarjetas en fila y el bloque de 2 × 2; 40 cm.
- Idea 5 (deslizar lados): el juego deja claro que las gradas no cambian el cerco; el entrante es lo nuevo; 36 m.
- Idea 6 (arcos): el juego muestra que los arcos chicos suman siempre lo mismo; 12π cm.
- Las 18 tarjetas de ejemplos: enunciado, figura y resuelto bastan; las 18 respuestas salen.

## Lo que me trabó

| # | Dónde | Qué pasó | Qué se hizo |
|---|---|---|---|
| 1 | Ideas 2 y 3: Datos de «Así se resuelve», «Ahora tú» y ejemplos; Predice de la idea 2 | «T = L + R» y «L = 30 cm»: no se dice qué es L; la regla tampoco. | Corregido (auditoría, M2). |
| 2 | Idea 4, Datos | «P = suma de las piezas − 2 · c»: c sin definir. | Corregido (M3). |
| 3 | Idea 5, Datos | «P = 2 · (a + b) + 2 · h» también en escaleras sin entrante; a, b y h sin definir. | Corregido (M3): el dato nombra las letras. |
| 4 | «En el mundo» (cuatro ideas) | «Por cotejar.» al final de la fuente: ¿es para mí? | Corregido (M5). |
| 5 | Idea 2, «Ahora tú» | «una barra que lo parten en 2 paños». | Corregido (m1). |
| 6 | Tarjetas de la idea 3 | «39 cm repite solo el palo vertical» y «17 cm repite solo la rama más corta»: hice la cuenta y no da. | Corregido (M4). |
| 7 | Tarjeta del medio círculo (idea 6) | «5π + 30 cm suma también los diámetros»: no se entiende qué diámetros. | Corregido (M4). |
| 8 | Huerta (idea 5) | Un punto suelto en el lado de arriba de la figura. | Sin corregir (m6). |
| 9 | Juega de las ideas 1 y 5 | Hueco grande en blanco entre la figura y los botones. | Sin corregir (m7). |
| 10 | Idea 4, «Así se resuelve» y «Ahora tú» | Las figuras de piezas salen chicas y sin medidas; hay que volver al enunciado. | Sin corregir. |
| 11 | Tarjetas «Resuelto» | El texto llega muy pegado al borde derecho. | Sin corregir (cáscara). |

Una duda que resultó no ser falla: en las capturas, el Predice, «Así se resuelve» y «Ahora tú» de la idea 6 salían los
tres con 12 cm. Con 200 semillas el generador da 29 respuestas distintas; fue coincidencia de las capturas.

## Correcciones de la ronda 1

Las filas 1 a 7 quedaron corregidas en los commits de la auditoría del 23 dic. Después se volvieron a capturar los
momentos en claro y oscuro, a 390 y 1366 px, y se comprobó que los datos nuevos caben y se leen.

## Segunda ronda de correcciones (23 dic)

Filas 8 (punto suelto de la huerta) y 10 (figuras de la idea 4 sin medidas): corregidas. «En el mundo» de las ideas 1 y 3
salió (sin fuente leída); los de las ideas 2 y 5 se reescribieron con fuente leída. Capturas nuevas para el lector
independiente: `e18out/razonamiento-matematico.trazos-y-perimetros/lector2/` (135 archivos, 18 tarjetas en `lector2/lector/`).

## Falta

Una ronda con un lector en frío independiente (subagente nuevo, `docs/metodo/unidad/lector-delegado.md`) sobre capturas
nuevas. Sin esa ronda el filtro del lector no está cumplido.
