# Propuesta de ideas: «Inecuaciones con dos variables y programación lineal» (`algebra.programacion-lineal`)

Etapa 15 del plan de calidad, rama «Ecuaciones e inecuaciones» de Álgebra (después de «Sistemas de ecuaciones» e
«Inecuaciones», que la unidad pide en el catálogo) · método delegado (`docs/metodo/unidad/etapa-delegada.md`, con
`lecciones-e10-e11.md` y las reglas comunes de la etapa) · 10 dic 2026

Gerson: delegaste el criterio, así que esta propuesta ya está aplicada. Lo que decidí sin ti está al final, en
«Decisiones tomadas (Gerson revisa después)». No encontré ningún conflicto crítico.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1-ideas,
2-ejemplos, 3-practica, reglas-validador, etapa-delegada, lecciones-e10-e11), `docs/teoria.md` (4e a 4k y §5), la
propuesta de la unidad anterior de la rama (`docs/etapa14/propuesta-algebra.md`: títulos y una idea por sección), el mapa
de «Matrices y determinantes» y su idea `casillas` entera en código (modelo de formato), su prueba propia, la unidad
actual entera (v0.2.0, cuatro ideas, sin ejemplos ni «En el mundo»), su ficha del catálogo, sus dos plantillas
(`programacion-lineal`, escena con motor; `inecuaciones-planteo`, generador viejo de cuatro unidades), la investigación de
ChatGPT (`docs/investigacion/etapa15/algebra.programacion-lineal.md`, por verificar: tomé el orden conceptual y los
errores; las cuentas son todas mías), las diez preguntas de San Marcos de `docs/datos/admision-unmsm.csv` y los dos ítems
de la prueba del curso (`pl-01`, `pl-02`). Las decisiones de `docs/etapa2/` a `docs/etapa5/` las tomé de donde ya están
escritas como regla (`molde-unidad.md` y `reglas-validador.md`); no abrí esos documentos enteros.

## Qué se pregunta en los exámenes

San Marcos, 2020-I a 2027-I: diez preguntas. Siete piden la ganancia, el ingreso o el costo óptimo de un problema con
dos productos y dos o tres recursos (evaluar vértices); una da la región por sus rectas y pide los vértices del máximo y
del mínimo; una pide la cantidad óptima de un producto; una es con cantidades enteras. Errores anotados: evaluar solo
los vértices de los ejes, tomar el cruce sin evaluar los demás, tomar un vértice no entero y dar la ganancia en miles.
La UNI (sílabo CEPRE 2026-2, semanas 16 y 17) agrega regiones, soluciones enteras de un sistema y existencia del óptimo.

## 0. Diagnóstico de la teoría actual contra el contrato

- Primera pantalla: ejes con una zona verde; no hay objeto (punto 1). Sin misión, leyenda, `aprendizaje`, `actividad`
  ni `pregunta` (puntos 2, 3 y 12). Sin ejemplos, sin «En el mundo», sin `datos` en los ejercicios (punto 13).
- Colores: región verde junto a x naranja y recta de nivel carmín (lección 11: verde nunca junto a naranja ni carmín).
- La función objetivo aparece en una tarjeta de Lee de la idea 3 y se usa enseguida: falta su idea.
- «Ahora tú» de la idea 1 tiene un solo tipo (qué punto cumple); nada llega al problema con enunciado del examen.

## 1. Las ideas, en orden

**Cinco ideas.** Las cuatro de hoy conservan su `id`; entra `funcion-objetivo` en el tercer lugar.

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `semiplano` | Una inecuación, medio plano | Los pares (x; y) que cumplen ax + by ≤ c llenan un lado de la recta ax + by = c; un punto de prueba dice cuál, y con ≤ o ≥ la recta entra. |
| 2 | `region-factible` | Lo que cumple todo junto | La región factible son los puntos que cumplen todas las restricciones; un vértice es un cruce de dos bordes que cumple las demás. |
| 3 | `funcion-objetivo` (nueva) | Posible no es lo mejor | Z = px + qy le da un valor a cada plan; los planes con el mismo Z forman una recta, y esas rectas son paralelas. |
| 4 | `recta-de-nivel` | El óptimo está en un vértice | En una región cerrada y acotada, el máximo y el mínimo de Z están en vértices: se evalúa Z en todos y se compara. |
| 5 | `casos-especiales` | Empate, sin tope o vacía | Antes de evaluar se revisa la región: vacía no tiene solución; sin tope puede faltar el máximo o el mínimo; si dos vértices vecinos empatan, todo el lado es óptimo. |

No tomé las seis ideas de ChatGPT: sus ideas 1 y 2 (una condición, una recta) son una sola idea aquí, porque el juego
ya une el pedido con su punto; su idea 6 (enteros, bordes excluidos, supremo) va en la idea 5 solo con lo que el examen
pide (cantidades enteras), sin «supremo».

## 2. Objeto de la primera pantalla (pieza nueva `alg-region`, de prueba)

Un hilo para toda la unidad: el carrito de desayunos de doña Rosa, en Juliaca, con dos termos. x son los litros de
emoliente e y, los litros de quinua con manzana que prepara cada mañana (litros: cantidades continuas, creíbles).

| Idea | Objeto (Lee, tarjeta 1) | Juego |
| --- | --- | --- |
| 1 | El carrito con sus dos termos y el cartel «entre los dos, a lo más 10 litros» | Los termos se llenan con x e y; cada plan es un punto del plano, con su cuenta |
| 2 | El carrito con dos condiciones en el cartel (los litros y el gas) | El plan y los dos bordes; la lectura dice qué condición cumple |
| 3 | El carrito con la pizarra de ganancias: S/ 3 y S/ 4 por litro | La región de planes posibles y el plan elegido, con su Z |
| 4 | El carrito con la región y una regla que se desliza (la recta de nivel) | La recta Z = k se desliza sobre la región |
| 5 | El carrito un día en que cambia la ganancia del emoliente | Z = px + 4y con p variable: los Z de las esquinas y la recta del máximo |

## 3. Misión de «Juega»

1. Llena los termos justo hasta el límite: un plan con x + y = 10 y las dos bebidas.
2. Encuentra el plan que deja las dos condiciones justo en su límite (el cruce (6; 4)).
3. Encuentra un plan posible, con las dos bebidas, que dé Z = 24.
4. Lleva la recta al mayor Z que todavía toca la región (Z = 34).
5. Cambia p hasta que dos esquinas empaten en el máximo.

## 4. La predicción de cada idea

| Idea | Pregunta | Correcta | Distractores (código, respaldo) |
| --- | --- | --- | --- |
| 1 | Otra condición: x − y ≥ 2. Solo está la recta x − y = 2. ¿Dónde quedan los planes que cumplen? | Del lado de (6; 1), con la recta | del lado de (1; 6), «≥ es arriba» (SOM, documentado: Nasrullah y otros 2026); solo la recta (IGU, documentado: Reaño 2015); el lado de (6; 1) sin la recta (BOR, hipótesis) |
| 2 | Se agrega x ≤ 8. La recta x = 8 cruza a las otras en (8; 2) y (8; 3). ¿Cuál es esquina de la región? | Solo (8; 2) | solo (8; 3) (VIS, documentado); los dos (VER, hipótesis); ninguno, la región no cambia (PL23, hipótesis) |
| 3 | (8; 0), (4; 3) y (0; 6) dan Z = 24 y están en una recta. ¿Dónde están los planes con Z = 36? | En otra recta, paralela y más lejos del origen | una recta por el origen más inclinada (TAL-GIRA); la misma recta (FAC); paralela más cerca del origen (TAL-SENTIDO). Hipótesis |
| 4 | Con la misma región y Z = 5x + 2y, ¿en qué esquina está el máximo? | (8; 2), con Z = 44 | (6; 4), la de antes (TAL-MISMO-VERTICE); (8; 0), la de mayor x sin evaluar (PL7, anotado en San Marcos 2020-I); (0; 7), la de mayor y (PL7) |
| 5 | Sin límites de arriba y con x + y ≥ 6, ¿qué pasa con Z = 3x + 4y? | Tiene mínimo y no tiene máximo | ni máximo ni mínimo (ACO); máximo y mínimo en esquinas (PL16); máximo sin mínimo (TAL-SENTIDO). Hipótesis |

Las cuatro Predice de las ideas viejas cambian: van en `cambian` del avance (`prediccionPLN`, `estudiadaPLN`).

## 5. Tabla de letras y símbolos (va en `letras`)

| Letra | Significado |
| --- | --- |
| x | la primera cantidad que se decide (en el carrito, litros de emoliente) |
| y | la segunda cantidad que se decide (litros de quinua) |
| a, b | los números que multiplican a x y a y en una restricción ax + by ≤ c |
| c | el límite de una restricción |
| Z | la función objetivo: lo que se quiere hacer máximo o mínimo |
| p, q | lo que aporta a Z cada unidad de x y de y: Z = px + qy |
| k | un valor fijo de Z: la recta de nivel es px + qy = k |

Los puntos se escriben (x; y), con punto y coma, como en «Sistemas de ecuaciones». Los puntos no llevan nombre de letra:
las alternativas de los ejemplos sí pueden nombrarse A–E.

## 6. Mapa de colores por magnitud (§5b)

- naranja (`c-o`): x y lo que va con ella (su eje, su termo, su término);
- turquesa (`c-i`): y (su eje, su termo, su término);
- violeta (`c-f`): Z, lo que se pide casi siempre (la recta de nivel, el valor óptimo y la respuesta);
- tinta: la región, los bordes, los vértices, a, b, c, p, q, k y los signos. Ni carmín ni verde (la unidad vieja
  pintaba la región de verde junto al eje naranja; el laboratorio se repinta igual).

Es el mismo mapa de «Sistemas de ecuaciones» (x naranja, y turquesa, tinta para las rectas).

## 7. Práctica: qué existe y qué falta por idea

Existe: `programacion-lineal` (escena con motor exacto, 0.1.0) e `inecuaciones-planteo` (generador viejo de cuatro
unidades). Las dos pasan a «Más mesas del tema» con `rehacer` para esta unidad. Falta la práctica por idea: plantilla
nueva `programacion-lineal-practica` (formato predicciones, `TIPOS_POR_IDEA`):

| Idea | Tipos (nivel) |
| --- | --- |
| semiplano | cumple (1) · traducir (2) · lado (2) · contar-enteros (3) |
| region-factible | pertenece (1) · cruce (2) · cuantos-vertices (2) · area (3) |
| funcion-objetivo | evaluar (1) · mismo-nivel (2) · mejor-plan (2) · corte-nivel (3) |
| recta-de-nivel | max-vertices (1) · max-restricciones (2) · minimo (2) · taller (3, el problema de San Marcos) |
| casos-especiales | empate (2) · sin-tope (2) · vacia (2) · enteros (3) |

## 8. Datos del mundo («En el mundo», uno por idea; ninguno repetido en `contenido/`)

1. La mochila escolar no debe pasar del 10 % del peso del alumno (recomendación de EsSalud al inicio del año escolar):
   y ≤ 0,1x es un semiplano cuyo borde pasa por el origen. **Por verificar en la fuente** (la cifra que se repite es 10 %;
   algunas notas dicen 10 a 15 %): el texto lo dice con cautela.
2. Los octógonos de advertencia (Ley 30021 y su Manual, D. S. 012-2018-SA, parámetros vigentes desde el 17 de setiembre
   de 2021): un alimento sólido sin octógonos cumple a la vez azúcar < 10 g, sodio < 400 mg y grasas saturadas < 4 g
   por 100 g. Es una región factible; fallar una sola condición ya pone un octógono.
3. La victoria en el fútbol pasó de 2 a 3 puntos (Mundial de 1994; FIFA lo extendió en 1995): con 2x + y, dos empates
   valían lo mismo que una victoria; con 3x + y, ya no. Cambia la función objetivo y cambian los empates de puntaje.
4. La dieta de Stigler (1945: 77 alimentos, 9 nutrientes, 39,93 dólares al año) y su solución exacta con el método
   símplex en 1947 (39,69 dólares; 9 personas con calculadoras de escritorio, unos 120 días-persona): el método salta
   de vértice en vértice (Dantzig, «The Diet Problem», Interfaces, 1990).
5. El alimento balanceado (para truchas o pollos) se formula con programación lineal de costo mínimo: las condiciones son
   mínimos de nutrientes, la región no tiene techo y aun así hay mezcla más barata (FAO, manuales de formulación de
   alimentos para peces). Dicho con cautela, sin cifras de una fábrica.

Los precios y límites del carrito son datos del problema, no mediciones (van como «unos» o como dato del enunciado).

## 9. Riesgos de orden (`requiere`)

La unidad pide «Sistemas de ecuaciones» (hallar el cruce de dos rectas) e «Inecuaciones» (≤, ≥, invertir el sentido al
multiplicar por un negativo). La idea 2 usa el cruce de dos rectas; la 3 no usa nada de la 4; la 4 usa las tres
anteriores; la 5 usa «acotada», que se presenta en la regla de la 4 y se define en la 5. «Vértice» ya existe en el
glosario del curso (parábola): aquí va como término local de la idea 2.

## 10. Decisiones tomadas (Gerson revisa después)

1. **Cinco ideas, con una nueva (`funcion-objetivo`).** *Descartadas:* las seis de ChatGPT (dos para una sola
   inecuación, y un cierre con «supremo») y las cuatro de antes (la función objetivo sin idea propia).
2. **Un solo hilo: el carrito de emoliente y quinua, en litros.** Los litros permiten medios litros y la región continua
   es honesta. *Descartados:* la mercería de cintas «A» y «B» de ChatGPT (letras que chocan con las alternativas) y el
   taller de chompas (cantidades enteras desde el principio; queda para los ejercicios de examen).
3. **Colores:** x naranja, y turquesa, Z violeta; región y bordes en tinta. El laboratorio viejo se repinta (el verde y
   el carmín salen). *Descartado:* la región verde de antes (lección 11).
4. **Las cuatro Predice viejas cambian** y las ideas conservan su `id`: avance con `prediccionPLN` y `estudiadaPLN`;
   quien terminó las cuatro conserva «Ya la estudié» y la idea nueva le queda por hacer.
5. **Cantidades enteras dentro de la idea 5** (condición de la regla y un tipo de examen), sin idea propia ni «supremo».
6. **«En el mundo» de la idea 1 (mochila al 10 %)** está escrito con cautela y queda marcado para verificar en la nota de
   EsSalud; si no se confirma, el reemplazo natural es el tamaño máximo de una encomienda (largo más contorno).
7. **Las dos plantillas viejas** pasan a «Más mesas del tema» con `rehacer`; la práctica nueva es
   `programacion-lineal-practica`.
8. **Ítems de la prueba:** dos a la reserva (`pln-01`, el vértice que no lo es: un cruce fuera de la región; `pln-02`,
   mínimo de Z en una región sin tope), verificados aparte en `catalogo/pruebas/verificar.js`.
9. **Puntos sin nombre de letra** en las figuras: así las alternativas de los ejemplos de examen van con A–E.
10. **Ítems `pln-01` y `pln-02` rehechos en la auditoría (10 dic; decidido por la sesión, Gerson revisa después).**
    `pln-01` pasa a una región con una restricción que sobra (x + y ≤ s con m + n < s): 4 vértices en las dos formas, y
    contar una esquina por restricción da 5, que es el error que mide. *Descartado:* el pentágono del constructor, que
    traía la respuesta («5») escrita en el enunciado, tenía A pentágono y B rectángulo (formas no paralelas) y repetía el
    ejemplo 11 de la idea 2. `pln-02` queda con p > q en las dos formas (el mínimo en el mismo vértice, (0; s)) y números
    nuevos. *Descartado:* la forma A del constructor, igual al ejemplo 8 de la idea 5.
11. **Dos ejemplos de nivel 3 sin dibujo** («La cantidad óptima» y «Máximo y mínimo sin tope»): el lector en frío pidió
    la región, pero a escala sobre la cuadrícula el cruce se lee y regala la respuesta. En su lugar, el paso dice en
    palabras qué ecuación se resta de cuál. El de nivel 2 «Costo mínimo» sí lleva su región (lo pedido es Z, que no se
    lee en el dibujo). *Descartado:* el dibujo con «El dibujo no está a escala», que en una cuadrícula no se cree.
12. **Mochila al 10 %:** verificado en las notas de prensa de EsSalud. Alguna nota da «10 % o 15 %»; el texto usa el 10 %,
    la cifra más repetida. **Fútbol:** el año 1994 sale del Museo de la FIFA; 1995 solo de resúmenes, así que la fuente
    ya no dice «en todas sus competiciones». **Alimento balanceado:** el texto dice que la receta «suele calcularse» con
    programación lineal (práctica corriente de la industria, sin una fuente peruana que lo afirme para Puno).
