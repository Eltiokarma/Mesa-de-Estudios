# Propuesta de ideas: «Lógica, conjuntos y juegos lógicos» (`algebra.logica-y-conjuntos`)

Etapa 17 · método delegado (`docs/metodo/unidad/etapa-delegada.md`) · 10 dic 2026 · retomada por un segundo constructor el mismo día (fases 3 a 5 terminadas; ver «Estado al parar (WIP)» al final). Sin conflicto crítico.

## Ideas (las seis conservan su id, con otra Predice; marcas `prediccionLGC` y `estudiadaLGC` en `nucleo/avance.js`, bloque de `REHECHAS_E6` con su prueba)

| # | id | Título | Objeto | Misión | Predicción |
| --- | --- | --- | --- | --- | --- |
| 1 | `condicional` | Proposiciones y condicional | cartel de la biblioteca: «Si te llevas un libro, dejas tu carné» | que ningún alumno rompa la regla | Dana no lleva libro y dejó carné: ¿rompe? (no) |
| 2 | `equivalencias` | Equivalencias y tautologías | tres carteles comparados alumno por alumno | hallar a quien cumple el cartel 1 y rompe el 2 | la contrarrecíproca: ¿con cuántos da distinto? (ninguno) |
| 3 | `operaciones` | Operaciones con conjuntos | panel de talleres A y B | la lista que deja solo a Elsa | 12, 9 y 5 en los dos: credenciales (16) |
| 4 | `potencia` | Subconjuntos y conjunto potencia | cremas del carrito de salchipapas | llegar a 8 pedidos distintos | con la cuarta crema (16) |
| 5 | `cuantificadores` | Cuantificadores y contraejemplo | los cinco focos del aula | «todos» falsa y «algún» verdadera | negación exacta de «todos aprobaron» |
| 6 | `certezas` | Juegos lógicos y certezas | la cola del quiosco (Lía, Mario, Nico) | un orden que cumpla las dos pistas («Mario está antes que Lía» y «Lía no es la segunda»; quedan dos) | con «Lía antes que Nico», qué es seguro (Nico no es el primero) |

## Notación, letras y colores
~p, ∧, ∨, →, ↔, ≡ (como Aritmética); ∈, ∉, ⊂ (admite igualdad), ∪, ∩, A − B, A′, ∅, n(A), P(A); ∀, ∃. Naranja: p y A; turquesa: q y B; violeta: lo que se pide; lo demás en tinta (ni verde ni carmín; V y F por la letra). Tabla `letras` en `p9.js.txt`.

## Práctica y prueba
Plantilla nueva `logica-conjuntos-practica` (18 tipos, tres por idea, uno de examen en cada una; papel de 8 problemas con `herramientas/papel-generador.js`; `generador.test.js` rehace cada respuesta por otro camino en 400 semillas por idea). `conjuntos` y `logica` van a «Más mesas del tema» con `"rehacer": [..., "algebra.logica-y-conjuntos"]`; en `conjuntos/papel.json` cada problema dice `"unidades"` (las dos); en `logica/papel.json` lo puso el constructor de Aritmética. Reserva `lgc-01` (cardinal de la unión) y `lgc-02` (subconjuntos de un conjunto escrito con un repetido), con su verificador y seis errores nuevos en el diccionario de `catalogo/pruebas/algebra.json`.

## «En el mundo» (verificado solo con resúmenes del buscador; la red no dejó abrir las fuentes primarias)
6: «Checkers Is Solved» (Schaeffer y otros 2007, Science 317, 1518–1522): las damas son empate con juego perfecto; «cerca de 5 × 10²⁰ posiciones» y «casi 18 años» (1989–2007) dichos con cautela. Lista: 1 Wason 1968 (QJEP 20(3), 273–281) · 2 Shannon 1938 (Trans. AIEE 57, 713–723) · 3 operador «−» de Google (Ayuda de Búsqueda, answer/2466433) · 4 visualizador de siete segmentos, 2⁷ = 128 (TI SN7447A, SDLS111) · 5 Euler 1732, 2³² + 1 = 641 · 6 700 417 (E26) · 6 (previsto) «Checkers Is Solved», Schaeffer 2007, Science 317, 1518–1522. Ninguno se repite en `contenido/` (se descartaron cisnes negros, Lander-Parkin, sangre, braille y Rubik por estar usados).

## Decisiones para Gerson (decididas por la sesión)
1. Se conserva el orden lógica → conjuntos → cuantificadores → juegos (sílabo UNI y los seis ids), no el de la investigación (conjuntos primero).
2. Glosario en el tope de 24: sale «conector», entran «conjunto vacío», «certeza» y «peor caso».
3. Alternativas de los ejemplos nombradas por su valor, no por su letra (A, B y C son conjuntos).
4. V y F sin color (antes verde y rojo); las tres mesas del laboratorio conservan sus ids.
5. Pieza nueva `alg-logica` (dibujo de prueba) para los cinco objetos. La idea 6 al final no usa `rm-certeza` (las letras de los sabores chocaban con V, F, U y P de la unidad): la certeza va con texto y cuentas, y se quitó de `requiere`.
6. Errores LGC-PER/TRA/VAC/SUB y LGC-CONV/INAC van como «documentados» según la investigación de ChatGPT, sin leer los originales: por verificar.
7. (Retoma) Parentescos de la idea 6 solo con cadenas sin ambigüedad (padres, a lo más un hermano, luego hijos) y todos hombres: «el hijo de tu padre» podrías ser tú, y no se pregunta. Se cuentan generaciones (padre sube una, hijo baja una, hermano sube y baja).
8. (Retoma) Se cambió `DD.peor` de «se cuenta el peor caso y se suma 1» (era el método y fallaba con «dos de…») a una definición: «Peor caso: la suerte que más tarda en cumplir la meta».
9. (Retoma) Ojo, choque de contenido con Aritmética (otra unidad, otro curso): `aritmetica.logica-proposicional` pregunta en Predice casi lo mismo que nuestras ideas 1 y 5 (una caja sin etiqueta con sello ante un condicional; la negación de «todas las cajas…»). No se tocó: las dos unidades llegan a la vez; Gerson decide si una cambia su Predice.

## Estado al parar (WIP)
Actualizado 10 dic 2026, ~22:30 UTC (segundo constructor).
- **Fase alcanzada:** fases 3 a 5 terminadas. La unidad nueva (0.3.0, seis ideas) está instalada en `contenido/teoria/algebra/logica-y-conjuntos.js` (se armó en el scratchpad con las partes y se movió entera); `teoria.test.js` en verde; el validador con `calidad: 2` simulada da 0 problemas en 200 semillas.
- **Hecho:** idea 5 validada; idea 6 escrita (juego con toque, Predice, Mira, regla, mundo, 4 tipos y 15 ejemplos); arreglos menores en ideas 2, 3, 4 y 5 (alternativas nombradas por su valor; tres ecuaciones que se partían a 390 px); prueba de la pieza (`nucleo/kit/piezas/alg-logica.test.js`) y de la unidad (`contenido/teoria/algebra/logica-y-conjuntos.test.js`, «Ahora tú» y «Así se resuelve» rehechos en 400 semillas); práctica `plantillas/logica-conjuntos-practica/` con papel y casos; ficha del catálogo; `rehacer` en `conjuntos` y `logica`; bloque LGC de `nucleo/avance.js` con su prueba; `lgc-01` y `lgc-02`.
- **Falta (cierre):** lector en frío y auditor. Capturas en el scratchpad de la sesión.
- Las partes de trabajo ya no hacen falta: se borró `docs/etapa17/wip-algebra/`.
- **Listo para integrar: sí.**
