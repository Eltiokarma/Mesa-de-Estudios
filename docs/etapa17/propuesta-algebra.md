# Propuesta de ideas: «Lógica, conjuntos y juegos lógicos» (`algebra.logica-y-conjuntos`)

Etapa 17 · método delegado (`docs/metodo/unidad/etapa-delegada.md`) · 10 dic 2026 · **incompleta: la sesión se detuvo por créditos (ver «Estado al parar (WIP)» al final).** Sin conflicto crítico.

## Ideas (las seis conservan su id, con otra Predice; marcas `prediccionLGC` y `estudiadaLGC`, todavía sin escribir en `nucleo/avance.js`)

| # | id | Título | Objeto | Misión | Predicción |
| --- | --- | --- | --- | --- | --- |
| 1 | `condicional` | Proposiciones y condicional | cartel de la biblioteca: «Si te llevas un libro, dejas tu carné» | que ningún alumno rompa la regla | Dana no lleva libro y dejó carné: ¿rompe? (no) |
| 2 | `equivalencias` | Equivalencias y tautologías | tres carteles comparados alumno por alumno | hallar a quien cumple el cartel 1 y rompe el 2 | la contrarrecíproca: ¿con cuántos da distinto? (ninguno) |
| 3 | `operaciones` | Operaciones con conjuntos | panel de talleres A y B | la lista que deja solo a Elsa | 12, 9 y 5 en los dos: credenciales (16) |
| 4 | `potencia` | Subconjuntos y conjunto potencia | cremas del carrito de salchipapas | llegar a 8 pedidos distintos | con la cuarta crema (16) |
| 5 | `cuantificadores` | Cuantificadores y contraejemplo | los cinco focos del aula | «todos» falsa y «algún» verdadera | negación exacta de «todos aprobaron» |
| 6 | `certezas` | Juegos lógicos y certezas | la cola del quiosco (Lía, Mario, Nico) | un orden que cumpla las dos pistas | con «Lía antes que Nico», qué es seguro (Nico no es primero) |

## Notación, letras y colores
~p, ∧, ∨, →, ↔, ≡ (como Aritmética); ∈, ∉, ⊂ (admite igualdad), ∪, ∩, A − B, A′, ∅, n(A), P(A); ∀, ∃. Naranja: p y A; turquesa: q y B; violeta: lo que se pide; lo demás en tinta (ni verde ni carmín; V y F por la letra). Tabla `letras` en `p9.js.txt`.

## Práctica y prueba (sin hacer)
Plantilla nueva `logica-conjuntos-practica` (TIPOS_POR_IDEA, unos 14 tipos espejo de los de «Ahora tú»); `conjuntos` y `logica` a «Más mesas» con `"rehacer"` y `"unidades"` en su papel (ojo: las comparte Aritmética); reserva `lgc-01` (cardinal de la unión) y `lgc-02` (número de subconjuntos).

## «En el mundo» (verificado solo con resúmenes del buscador; la red no dejó abrir las fuentes primarias)
1 Wason 1968 (QJEP 20(3), 273–281) · 2 Shannon 1938 (Trans. AIEE 57, 713–723) · 3 operador «−» de Google (Ayuda de Búsqueda, answer/2466433) · 4 visualizador de siete segmentos, 2⁷ = 128 (TI SN7447A, SDLS111) · 5 Euler 1732, 2³² + 1 = 641 · 6 700 417 (E26) · 6 (previsto) «Checkers Is Solved», Schaeffer 2007, Science 317, 1518–1522. Ninguno se repite en `contenido/` (se descartaron cisnes negros, Lander-Parkin, sangre, braille y Rubik por estar usados).

## Decisiones para Gerson (decididas por la sesión)
1. Se conserva el orden lógica → conjuntos → cuantificadores → juegos (sílabo UNI y los seis ids), no el de la investigación (conjuntos primero).
2. Glosario en el tope de 24: sale «conector», entran «conjunto vacío», «certeza» y «peor caso».
3. Alternativas de los ejemplos nombradas por su valor, no por su letra (A, B y C son conjuntos).
4. V y F sin color (antes verde y rojo); las tres mesas del laboratorio conservan sus ids.
5. Pieza nueva `alg-logica` (dibujo de prueba) para los cinco objetos; la idea 6 usa además `rm-certeza` sin tocarla.
6. Errores LGC-PER/TRA/VAC/SUB y LGC-CONV/INAC van como «documentados» según la investigación de ChatGPT, sin leer los originales: por verificar.

## Estado al parar (WIP)
- **Fase alcanzada:** fase 3 a medias. La unidad publicada (`contenido/teoria/algebra/logica-y-conjuntos.js`) **no se tocó**: sigue la versión vieja y carga.
- **Hecho (en `docs/etapa17/wip-algebra/*.js.txt`, copia de las partes de trabajo):** cabecera y ayudas (`p0`), ideas 1 a 4 completas y validadas con calidad 2 simulada (`p1`–`p4`: Lee, Juega, Predice, Mira, regla, mundo, 4 tipos de «Ahora tú»/«Así se resuelve» y 15 ejemplos cada una; quedaban 5 avisos del validador, solo de cobertura por las ideas que faltan), idea 5 escrita y **sin correr** (`p5`), y glosario, letras, historia y laboratorio (`p9`). Pieza `nucleo/kit/piezas/alg-logica.js` escrita y vista en una muestra; **sin prueba**.
- **Falta:** validar la idea 5; escribir la idea 6 (`p6`, const `certezasIdea`; diseño en la tabla de arriba: tipos orden, seguro, certeza y parentesco; la pieza necesita `fuera` en los papelitos de la lista para tachar órdenes); `alg-logica.test.js` (con `rm-pruebas.js`); prueba propia de la unidad; script de cuentas de los 90 ejemplos; práctica, papel y catálogo; bloque de `nucleo/avance.js` y su prueba; `lgc-01`/`lgc-02`; ícono; `ecuaciones-ancho`; capturas (ninguna tomada); el aviso de la fase 2 no se envió.
- **Cómo retomar:** copiar `wip-algebra/pN.js.txt` a una carpeta `partes/pN.js` junto a `construir.js`, `check.js` y `muestra.js` (quitando `.txt`; ajustan rutas a `/home/user/mesa-de-estudios`); `node construir.js && node check.js` valida; con las seis ideas, `node construir.js --instalar` copia la unidad al repo. Al terminar, borrar `docs/etapa17/wip-algebra/`.
- **Listo para integrar: no.**
