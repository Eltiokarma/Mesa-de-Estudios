# Auditoría: cuatro detalles de pantalla

23 de diciembre de 2026. Árbol auditado: `c99574c` (main v336 + `claude/optimistic-tesla-xg28zu`), contra main `756352d`. El auditor no construyó el cambio.

## Veredicto

**Entra a main después de dos parches de una línea** (medias 1 y 2). Los cuatro arreglos hacen lo que prometen y no hay fallas graves. Pero el 2 y el 4 traen, cada uno, un efecto visible que main no tiene.

## Qué se midió

Chromium con Playwright, los dos árboles servidos a la vez. Muestra: 26 unidades de los 8 cursos (139 ideas, 134 mesas). A 360×780 se midieron además todas las unidades: 828 mesas y 847 ideas en «Juega» y en «Mira».

| Punto | Medida | main | cambio |
| --- | --- | --- | --- |
| 1. Predice | pregunta tapada al entrar directo, 360×780 (139 ideas) | 139 | 0 |
| | la misma, 390×844 | 126 | 0 |
| | figura cortada por arriba | 0 | 0 |
| 2. Tira | primera idea visible cortada, 360 / 390 | 10 / 22 | 0 / 0 |
| | temas de 3 o 4 ideas donde no entran todas, 360 / 390 (de 14 casos) | 5 / 4 | 0 / 0 |
| | **número de la idea actual bajo el difuminado, 360** | 0 | **47 de 139** |
| 3. Banco | mesas planas con letra de menos de 11 px (de 701) | 37 | 11 |
| | «Juega» con letra de menos de 11 px (de 832) | 183 | 15 |
| | «Mira» con letra de menos de 11 px (de 833) | 62 | 18 |
| | dibujo más alto, en parte de la pantalla (mesas / Mira) | 0,42 / 0,37 | 0,49 / 0,50 |
| | texto del primer paso de «Mira» tapado (847 ideas) | 0 | 0 |
| | mesas con letra peor que en main | — | 0 |
| 4. Raíces | corrimiento de línea base | unos 4 px | menos de 1 px |

- **Recorrido, punto 1** (360×780 con movimiento; 780×360 con movimiento reducido): Juega → Predice → elegir → Comprobar → Mira → Atrás → Atrás, en tres unidades. No hay saltos: al responder y al volver a una predicción hecha, la página queda donde la deja main. En el celular echado la pregunta no siempre entra; la página para en el comienzo de la figura, como se promete.
- **«Mira» volviendo desde La regla con la página abajo**, todos los pasos (unos 640): un texto tapado, en `trigonometria.arcos-multiples` · `tangente-doble`, último paso. Es igual en main.
- **Mesas que cambian de alto** (33; se recorrieron 30, con todos sus controles): en 28, dibujo, lectura y control se ven juntos en todas las posiciones. Las otras dos tienen un control más alto que el hueco también en main: `analogias` · `taller` (el hueco baja de unos 351 a 303 px, el control mide 356) y `tipologia-textual` · `feria`. Sus botones se alcanzan deslizando.
- **«Juega» que cambia de alto** (169; muestra de 34): 33 bien; `verdades-y-mentiras` · `verdad-y-mentira` tampoco entra en main.
- **Primer control más abajo** (aceptado por Gerson): 13 mesas a 360×780 lo pierden de la primera pantalla y main no. El pedido hablaba de 12; con otra regla de medir puede variar en una.
- **Cambios de alto al usar los controles:** en las 30 mesas, 2 cambian más de 3 px; en main, 7. Al girar el celular y volver, el alto cambia en 2; en main, en 19.
- **Bucles:** los avisos de ResizeObserver son los mismos que en main (9 contra 10 en 828 mesas) y no hay errores de página.
- **768×1024 («Juega», 139) y 1366×768 (laboratorio, 67 mesas):** ningún dibujo cambia de alto.
- **Raíces:** once formas en claro y oscuro (con índice, anidadas, con fracción, dentro de fracción, en exponente, con potencia) y nueve unidades reales. Pruebas `ecuacion` y `ecuacion-dibujo`: en verde.
- **Capturas miradas:** Predice claro y oscuro, tiras, tres mesas de letra chica, La regla de dos unidades y la lámina de raíces.

## Graves

Ninguna.

## Medias

**1. El número de la idea actual queda borroso en la tira.** `app/teoria.js:538`. Cuando la tira empieza en la idea actual, el difuminado de la izquierda (18 % del ancho, `estilos.css:814`) cae sobre su número y su borde. Pasa en 47 de 139 ideas a 360 px y en ninguna de main (ejemplo: idea 3 de `fisica.mruv-y-caida-libre`). Parche, probado en el navegador: no difuminar ese lado si ahí está la actual.

```js
const mirar = () => { const d = on ? on.offsetLeft - t.offsetLeft - t.scrollLeft : 99; t.classList.toggle('mas-der', t.scrollLeft + t.clientWidth < t.scrollWidth - 4); t.classList.toggle('mas-izq', t.scrollLeft > 4 && !(d > -4 && d < t.clientWidth * 0.18)); };
```

**2. En 1/√2, la raya de la raíz se pega a la de la fracción.** `app/estilos.css:924`. Con la línea base nueva, el hueco pasa de 1 px a 0 y se ve una sola raya gruesa. Hay al menos 17 ecuaciones así en el contenido escrito (productos-notables 7, induccion-electromagnetica 3, gravitacion 2, recta-en-el-plano 2 y otras 3), más las de los generadores. Parche, probado (deja 3 px), en una regla nueva después de `.ec-bajo`:

```css
.ec-den .ec-raiz{margin-top:3px}
```

## Menores

**3. El texto inclinado se mide más chico de lo que es.** `app/teoria.js:329`: `Math.abs(m.a)` es la escala por el coseno del ángulo. En `fisica.trabajo-y-energia` · `energia-y-rozamiento` la letra mide 13,8 px, se lee como 11 y el dibujo crece de 200 a 233 px sin necesidad. Un texto a 90° no se cuenta. Parche (no probado): cambiar `Math.abs(m.a)` por `Math.hypot(m.a, m.b)`.

**4. Letra que sigue chica.** Once mesas quedan bajo 11 px porque necesitarían más de media pantalla o porque las limita el ancho: `gravitacion` (3 mesas, 6,3 a 8 px), `definiciones` (`paradero` 6,9 y `lamina` 8,2), `tema-e-idea-principal` · `juego-alternativas` (5,8) y otras. Es mejor o igual que en main. Se arregla en el dibujo, no aquí; queda como pendiente de contenido.

## Lo que no se revisó

- `barrer.js` completo y la suite entera: los corre la sesión.
- Celular real, Safari y navegadores sin `:has()`. Por lectura del código, sin `:has()` la regla nueva se ignora y la tira queda deslizable.
- Teclado abierto: Predice no tiene campos de texto y solo se acomoda al entrar.
- Las 135 «Juega» restantes que cambian de alto, control por control; y tres mesas que cambian y el guion no pudo recorrer (`pista-y-grafica-3d`, `cristal-real`, `reducir-3d`).
- 390×844 fuera de la muestra de 26 unidades.
