# Propuesta de ideas: «Conjuntos» (`aritmetica.conjuntos`)

Etapa 18 · criterio delegado (`docs/metodo/unidad/etapa-delegada.md`) · 22 dic 2026. No hay conflicto crítico.

## Qué aporta frente a Álgebra

`algebra.logica-y-conjuntos` (calidad 2) trata los conjuntos desde la lógica: una idea de operaciones (la unión con un
cruce) y una de conjunto potencia (las cremas del carrito, 3 → 4 cremas, 16 pedidos). Esta unidad es la de Aritmética,
la que San Marcos pregunta en el examen (`docs/datos/admision-unmsm.csv`: 8 preguntas de 2019-I a 2027-I; 5 son
diagramas de Carroll o de Venn de tres conjuntos, 1 de álgebra de conjuntos con inclusiones). Aporta lo que Álgebra no
tiene: **cardinal** (elementos distintos, repetidos que no cuentan, conjuntos que son elementos), **regiones y conteo**
con dos y con tres conjuntos (exactamente uno, exactamente dos, al menos dos, ninguno), **diagramas de Carroll** y el
**producto cartesiano**. No repite ninguna Predice de Álgebra (allá: unión 12 + 9 − 5 y cremas 3 → 4) ni sus objetos.
Notación común con Álgebra: ∈, ∉, ⊂ (admite la igualdad), ∪, ∩, A − B, A′, ∅, n(A), P(A). Diferencias: aquí los
elementos se separan con punto y coma, {3; 6; 9}, como en Lógica proposicional, que esta unidad pide (Álgebra usa coma).

## Ideas (seis; hilo: la feria del colegio)

| # | id | Título | Objeto de la primera pantalla | Misión de «Juega» | Predice |
| --- | --- | --- | --- | --- | --- |
| 1 | `pertenencia` | Elementos, pertenencia y cardinal | la tómbola con bolillas del 1 al 20 | elegir un criterio que deje el conjunto vacío | las bolillas anotadas 14, 3, 9, 14, 20, 3, 6, 9: ¿n(B)? (5) |
| 2 | `potencia` | Inclusión y conjunto potencia | el frutero y las loncheras del quiosco | con 3 frutas, encontrar la lonchera vacía | con 5 frutas, ¿cuántas loncheras distintas? (32) |
| 3 | `operaciones` | Operaciones con conjuntos | la tómbola de 9 bolillas con dos premios | la operación que deja solo el 3 y el 9 | premio a los pares o múltiplos de 3: ¿cuántas bolillas? (6) |
| 4 | `conteo` | Contar con dos conjuntos | las credenciales del aula con fútbol y vóley | dejar en 0 a los que solo juegan vóley | 32 alumnos, 20 y 17, todos juegan alguno: ¿los dos? (5) |
| 5 | `tres-grupos` | Tres conjuntos en el diagrama | el panel de tres talleres | dejar en 0 la región «solo B y C» | 8, 7 y 5 en cada par con 3 en los tres: ¿exactamente dos? (11) |
| 6 | `cartesiano` | Pares ordenados y producto cartesiano | la carta del comedor de la feria | armar una carta con 12 pedidos | B × A frente a A × B (mismo número, otros pares) |

Aprendizaje de cada una: (1) un conjunto se da por lista o por propiedad, y n(A) cuenta sus elementos distintos;
(2) A ⊂ B si todo elemento de A está en B, y n[P(A)] = 2ⁿ⁽ᴬ⁾; (3) cada operación es una zona del diagrama de Venn;
(4) n(A ∪ B) = n(A) + n(B) − n(A ∩ B), y un diagrama de Carroll reparte las mismas regiones en una tabla; (5) los datos
de tres conjuntos se llenan desde el centro, y «exactamente dos» resta tres veces el centro; (6) un par tiene orden,
n(A × B) = n(A) · n(B) y A × B ≠ B × A.

Temas del catálogo: Determinación de conjuntos, Pertenencia e inclusión y Conjuntos especiales (1, 2); Conjunto potencia
(2); Operaciones con conjuntos (3); Diagramas de Venn y Carroll (3, 4, 5); Producto cartesiano (6).

## Tabla de letras (`letras`)

U el universo; A, B, C conjuntos; x un elemento cualquiera; n(A) el cardinal de A; P(A) el conjunto potencia de A (aviso:
en Lógica proposicional P(x) era una propiedad; aquí P va siempre con un conjunto adentro); A′ el complemento; a y b las
componentes de un par (a; b). «/» se lee «tal que». Ninguna letra suelta n (choca con n(A)): se dice «n(A) elementos».

## Colores (molde §5b)

A naranja (o), B turquesa (i), lo que se pide y su resultado violeta (f), C carmín (h), U y las cuentas en tinta. Sin
verde: va junto a naranja. C en carmín, y no en tinta como en Álgebra, porque la mesa 3D de la unidad (Mesa 8, que no se
toca) ya pinta el taller C de carmín; la letra C siempre rotula su aro (naranja–carmín es el par más flojo, 0,062).

## Práctica

Plantilla nueva `conjuntos-practica` (motor compartido con la teoría, como `logica-practica`): tres tipos por idea,
nivel 1, 2 y 3. pertenencia: cardinal · extension · afirmaciones; potencia: subconjuntos · propios · inclusion;
operaciones: opera · complemento · simplifica; conteo: union · ninguno · carroll; tres-grupos: regiones · exactos ·
union3; cartesiano: pares · igualdad · producto. Errores CJ-01 a CJ-16 de la investigación (los tres «documentados» de
Zazkis y Gunn van como `parcial`: no se leyó el original) y CJX-* propios (hipótesis). La escena vieja `conjuntos` (que
comparte Álgebra) va a «Más mesas del tema» con `"rehacer"`; `porcentajes-planteo` sigue como está, compartida.

## En el mundo (sin repetir hechos de otras unidades)

1 oyentes mensuales frente a reproducciones (Spotify for Artists) · 2 los mandos de garaje de 8 a 12 interruptores (2ⁿ
códigos) · 3 los grupos sanguíneos A, B, AB y O como zonas de dos antígenos · 4 las personas que usan al menos una
aplicación de Meta, contadas una vez · 5 la luz roja, verde y azul que se cruza en tres círculos · 6 el orden (longitud;
latitud) de los mapas, RFC 7946.

## Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, cinco ids conservados** (`pertenencia`, `potencia`, `operaciones`, `conteo`, `cartesiano`, todas con
   otra Predice) y una nueva, `tres-grupos` (5 de las 8 preguntas de San Marcos son de Carroll o de tres conjuntos).
   Avance: una línea en `REHECHAS_E6` de `nucleo/avance.js` (marcas `prediccionCJ` y `estudiadaCJ`) con su prueba.
   Descartada: la idea aparte de «identificar el universo» de la investigación (va dentro de la idea 1).
2. **Orden:** potencia pasa al segundo lugar (la inclusión se usa en las operaciones); conteo y tres conjuntos después de
   las operaciones. Descartado el orden viejo (conteo antes que potencia).
3. **Punto y coma** dentro de llaves y de pares, {3; 6; 9} y (2; 5), como Lógica proposicional (recomendación del
   auditor de la Etapa 17). La mesa 3D usa comas en sus nombres (3, x, jardín): no se toca; queda para Gerson.
4. **⊂ admite la igualdad** (como Álgebra y las academias); «subconjunto propio» para el que es distinto. Descartado ⊆.
5. **Diferencia simétrica con Δ** (el signo de las academias y de Lógica proposicional), complemento con A′.
6. **Laboratorio:** se queda la mesa 3D (`espacio-3d`, primera, con su id y su `laboratorioIdeas`) y «Conteo con
   universo» (rehecha con punto y coma). Salen «Tres conjuntos» (la cubre el juego de la idea 5) y «Pares en los dos
   órdenes» (era la respuesta de la Predice 6). Descartado: conservarlas con la notación vieja.
7. **Objetos de prueba** en una pieza nueva `arit-feria` (tómbola, frutero y loncheras, credenciales, carta del
   comedor), dibujados por la sesión con `data-prueba`.
8. **Prueba del curso:** `cj-01` (exactamente dos de tres talleres) y `cj-02` (diagrama de Carroll) a la reserva, con
   verificador propio en `catalogo/pruebas/verificar.js`. ari-23 y ari-24 (escena vieja) siguen igual.
9. **«En el mundo» sin abrir las fuentes** (la red de la sesión no las abre): se escriben con cautela y quedan por
   verificar a mano, como en la Etapa 17.
