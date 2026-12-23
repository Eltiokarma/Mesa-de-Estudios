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

## Lector en frío independiente (23 dic)

Un subagente nuevo leyó solo las capturas de `lector2/` (momentos de las seis ideas y 18 tarjetas). Rehízo todas las
cuentas: todas dan. Ningún dibujo contradice de fondo su enunciado y nada regala entera una Predice. Lo que encontró y
qué se hizo:

| Dónde | Qué vio | Qué se hizo |
|---|---|---|
| Tarjeta 06 (estrella de cuatro ramas) | La varilla de 1 cm se ve más larga que la de 2 cm. | Corregido: las estrellas van a una sola escala. |
| Idea 4, «Así se resuelve» | Dice «en fila» y dibuja una columna. | Corregido: «en columna, una sobre otra». |
| Idea 3, «Así se resuelve» | La hormiga está sobre la varilla, no en F. | Corregido: va pegada a su vértice, fuera de las varillas. |
| Idea 6, Juega y Predice | El juego ya escribe que los de abajo suman 6π y Faro pregunta eso. | Corregido: la Predice usa un listón de 16 cm con cuatro arcos abajo; el juego (12 cm) no la arma ni escribe 8π ni 16π; la pista es «Mira el diámetro de cada arco». |
| Idea 3, Predice | La pista casi señala la varilla que se repite. | Corregido: «Cuenta primero las varillas de cada vértice». |
| Reglas de las ideas 2 a 6 | Párrafo denso y T sin nombrar; trabalenguas y dibujo sin extremo par; c, a, b, h y D sin explicar; P con dos usos; la región semicircular sin aviso. | Corregido: textos rehechos (60 palabras o menos), letras en los dibujos de las ideas 5 y 6, dibujo de la idea 3 con extremos pares. |
| Idea 4, Juega | El 4 va en rojo en la fórmula y en verde en el dibujo. | Corregido: las medidas van en tinta; el color queda para el lado común y el borde. |
| Idea 4, «Ahora tú» | Dibujo muy chico, «1 cm» casi ilegible. | Corregido: figura más ancha, sin blanco de sobra, y el lado más corto de una pieza mide 14 px o más. |
| Idea 5, «Ahora tú» | Los Datos traen h y no hay hueco. | Corregido: la fórmula con h solo si hay entrante. |
| Idea 5, Predice | La marca «2 m» cae dentro del terreno. | Corregido: va dentro del hueco, con el número pasando su punta. |
| Idea 1, Predice y tarjeta 03 | Un marco gris que sobresale y parece otra varilla. | Corregido: esas dos rejas van sin pared. |
| Idea 2, Lee, Predice y Mira | Los «3 cm» quedan tachados por el borde de la hoja. | Corregido: la hoja deja adentro las medidas. |
| Idea 3, «Ahora tú» | Salta mucho de dificultad. | Corregido: el primer caso es una estrella, como la T de la Predice. |
| Tarjetas 04, 06 y 08 | No dice por qué se repite eso. | Corregido: el resuelto dice si quedan dos impares libres o si se unen todos. |
| Tarjetas 11 y 12 | No dice que cada contacto mide 1 cm; lo corrido no está en el dibujo. | Corregido: «Se tocan en 3 tramos de 1 cm» y la medida de lo corrido en la figura. |
| Tarjeta 14 | «8 cm» se salta la multiplicación. | Corregido: 2 · 2 · 2 = 8 cm. |
| Tarjeta 15 | «Pirámide» en el título y «muro» en el enunciado; 25 m y 26 m sin explicación cierta. | Corregido: el enunciado dice pirámide escalonada; bajó al nivel 2, que no lleva alternativas (esos dos motivos no eran ciertos para esta figura). |
| Tarjeta 18 | Sin medidas en el dibujo. | Corregido: el radio de 5 cm va rotulado. |
| Tarjetas 10 a 15 | Los Datos no traen la fórmula. | Corregido. |
| Niveles | La 14 más difícil que la 15; la 18 más fácil que la 17. | Corregido: se cambiaron de nivel. |
| Idea 1, Juega | «Cruzadas sin soldar» antes de explicarse. | Sin cambio: lo explica la tercera tarjeta de Lee («Cruzar no es tocar»), que el lector no vio. |
| Ideas 3 y 5 | La hormiga es muy chica; la huerta no parece huerta. | La hormiga se agrandó (20 px). La huerta sigue siendo un dibujo de prueba: lo decide Gerson (M4). |

Las pantallas corregidas se volvieron a capturar y se miraron (claro a 390 px; muestra en oscuro y a 1280 px).
