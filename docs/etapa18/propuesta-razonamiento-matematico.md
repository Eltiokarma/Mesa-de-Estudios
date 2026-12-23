# Propuesta de ideas: «Trazos de figuras y perímetros» (`razonamiento-matematico.trazos-y-perimetros`)

22 dic 2026 · Etapa 18 del plan de calidad, primera unidad de la rama «Figuras y espacio» de razonamiento matemático ·
encargo con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`, lecciones de `lecciones-e10-e11.md`). Gerson delegó
el criterio: la propuesta ya está aplicada en la unidad y él la revisa después. **No hay ningún conflicto crítico.**

Leído: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, lecciones-e10-e11), las decisiones de
`docs/etapa2/` a `docs/etapa5/` y de `docs/etapa17/`, la propuesta y la unidad modelo de la etapa 17 (Diagramas de flujo,
pieza `rm-flujo`, generador `rm-flujo-ideas`), la teoría de antes (v0.2.0, cuatro ideas y la mesa 3D de la Mesa 8), su
ficha, sus cuatro escenas (`trazos-rutas`, `cuadricula-piezas`, `rutas-espacio`, `papel-doblado`), el ítem rm-14 de la
prueba, las 35 preguntas de San Marcos de la unidad (`docs/datos/admision-unmsm.csv`) y la investigación de ChatGPT
(`docs/investigacion/etapas-17-20/razonamiento-matematico.trazos-y-perimetros.md`, por verificar).

## Qué se pregunta en San Marcos (2019-I a 2027-I, 35 preguntas)

| Qué piden | Cuántas | Idea |
| --- | --- | --- |
| Recorrido mínimo por toda una estructura con inicio y final dados (hormiga, cubos, hexágonos, cuadrados con diagonales) | 17 | 3 |
| Longitud mínima de un trazo continuo, inicio libre o cerrado (ventana, cuadrícula, cuadrado con puntos medios) | 7 | 2 |
| ¿Sale de un solo trazo? ¿Desde dónde? (dentro de las anteriores, siempre como primer paso) | — | 1 |
| Perímetro de fichas adosadas; listón de una cometa | 3 | 4 |
| Perímetro tras recortes y muescas | 1 | 5 |
| Perímetros con semicircunferencias | 1 | 6 |
| Papel doblado y cortado (perímetro al desplegar) | 3 | fuera (Transformaciones de figuras) |
| Calles a repetir; recorrido máximo sin repetir | 2 | 2 (la primera); la segunda queda fuera |

Las trampas que anota el banco son el corazón de la unidad: repetir líneas sin mirar el inicio o el final fijados,
repetir diagonales o tramos largos en vez de los cortos, y sumar perímetros de fichas sin restar los lados de adentro.

## 0. Diagnóstico de la teoría de antes

Cuatro ideas sobre `rm-plano`: sin objeto reconocible en la primera pantalla, sin misión, leyenda, «En el mundo», Datos
ni ejemplos; glosario sin `simple` ni tres ejemplos; el vértice impar en carmín junto al par en verde (un par que no se
distingue en deuteranopía); la idea 2 no distinguía inicio libre de inicio y final obligados, que es la mitad del banco;
faltaban las fichas adosadas. La mesa 3D de la Mesa 8 («La hormiga en las aristas») se conserva tal cual, con su id, su
orden (primera del laboratorio) y su pieza.

## 1. Las ideas, en orden

**Seis.** Hilo: **antes de medir o de dibujar, se mira la figura** (pedido de Karma: entrenar la «visión»). En los trazos,
mirar es encontrar los vértices impares, también los escondidos (el punto medio de un lado al que llega una varilla) y
descartar los falsos (un cruce sin soldar). En los perímetros, mirar es ver qué tramos se corren hasta el borde, qué lado
quedó adentro y qué arcos se reparten un mismo diámetro.

1. `un-solo-trazo` «Contar los vértices impares» (conserva el id) · la reja de una ventana que se pinta sin levantar la
   brocha · misión: un diseño y un punto de partida con los que la brocha pinta todas las varillas y termina en otro
   punto · Predice: la reja de la puerta del corral (casita con diagonales que se cruzan sin soldar): ¿desde dónde? →
   desde una esquina de abajo.
2. `recorrido-minimo` «Repetir lo menos posible» (conserva el id) · el dibujo de una ventana con su cruz, 6 × 4 cm ·
   misión: que salga de un trazo repitiendo lo menos (34 cm) · Predice: si debe volver al inicio → 40 cm (34, 30, 60).
3. `extremos-fijos` «Inicio y final obligados» (nueva) · una hormiga en una estructura de alambre de dos paños ·
   misión: un inicio y un final con los que no repite nada · Predice: la T de alambre (OA = 4, OB = 6, OC = 3 cm), de A
   a B → 16 cm (13, 17, 26).
4. `piezas-juntas` «El lado común no es borde» (nueva) · tarjetas de 6 × 4 cm del periódico mural rodeadas con cinta ·
   misión: cuatro tarjetas con la menor cinta · Predice: cuatro tarjetas en bloque de 2 × 2 → 40 cm (80, 60, 44).
5. `deslizar-lados` «Deslizar lados hasta el borde» (conserva el id) · una huerta escalonada de 10 × 6 m con su cerco ·
   misión: correr los tramos al borde con cinco gradas · Predice: el entrante de 2 m → 36 m (32, 28, 34).
6. `arcos-que-suman` «Los arcos chicos suman igual» (conserva el id) · un adorno de alambre con arcos sobre un listón de
   12 cm · misión: que cada arco mida π cm · Predice: un arco grande arriba y tres chicos abajo → 12π cm (6π, 12π + 12,
   24π).

Orden: primero los trazos (1 → 3, cada una usa la anterior), después los perímetros (4 define el perímetro y el borde de
afuera; 5 y 6 lo usan). Lo que da por sabido: sumar, π ≈ 3,14 y los nombres de figuras; no pide otra unidad.

## 2 a 6. Objeto, letras y colores

- Pieza nueva `nucleo/kit/piezas/rm-trazos.js` (dibujo de prueba): reja con su pared, dibujo de ventana en una hoja,
  hormiga en el alambre, tarjetas del mural, huerta con su cerco y adorno de alambre. Todo en un plano a escala
  (vértices con su nombre y su número de líneas, tramos con su medida en cota, tramos repetidos al lado del original,
  tramos corridos al borde con su fantasma, arcos como poligonales). Los nombres de vértice, las medidas de tramo y las
  de las cotas los ubica un colocador: prueba sus lugares posibles y se queda con el primero que no toca ningún trazo
  ni otro rótulo (la prueba de la pieza lo mide con la forma real de cada trazo, no con su caja).
- Dos concesiones al dibujo: en la ventana con cruz, los paños y las diagonales se rotulan solo los tramos que no se
  deducen (el enunciado dice que los demás son iguales), y las ramas de una estrella no van a escala exacta (una rama de
  1 cm junto a una de 6 cm no dejaría ver su número): la más larga se ve más larga y cada una lleva su medida.
- Letras (`letras`): T recorrido, L largo de todas las líneas una vez, R lo repetido, P perímetro, a y b ancho y alto, c
  lado común, h fondo de un entrante, D diámetro grande, d diámetro chico, n cantidad. «Vértice impar» va en palabras.
- Colores, uno fijo por magnitud (molde §5b): **naranja** el vértice impar y, en los perímetros, a (lo horizontal) y D;
  **turquesa** R (lo repetido, también el tramo dibujado dos veces), b (lo vertical) y d; **violeta** lo pedido ya hallado
  (T, P); **carmín** lo que el borde pierde o gana adentro (c y h), siempre con su letra; **tinta** L, los pares, los
  nombres y los datos de todos los días. Sin verde (antes el par iba en verde junto al impar en carmín).

## 7. Práctica

- Teoría: «Así se resuelve» y «Ahora tú» con tipos por idea; 15 ejemplos por idea (5 de nivel 3 con alternativas A a E,
  una letra por ejemplo). Todo número sale del motor de la unidad (grafo: grados, caminos más cortos y emparejamiento por
  fuerza bruta; contorno: cuadritos de una cuadrícula; arcos en múltiplos de π) y cada ejemplo trae su `espera`.
- Práctica nueva `plantillas/rm-trazos-ideas/` (tipos por idea, `TIPOS_POR_IDEA`), con motor propio dentro del generador
  (la pantalla de práctica solo carga el generador) y figura SVG propia con su descripción en palabras. Casos verificados
  aparte en Python. Las cuatro escenas viejas pasan a «Más mesas del tema» (`rehacer` con esta unidad) y cada problema de
  su papel dice de qué unidad es.
- Prueba del curso: dos ítems a la reserva, en palabras: `tp-01`, la hormiga en la reja con cruz de esquina a esquina
  opuesta (16 × 10 cm → 98 cm; 14 × 10 cm → 92 cm), y `tp-02`, fichas en fila pegadas por el lado corto (5 de 3 × 2 cm →
  34 cm; 4 de 5 × 3 cm → 46 cm). Sus verificadores rehacen las cuentas sin el generador.

## 8. «En el mundo»

1. Los dibujos de arena *sona* de los chokwe (Angola), de una sola línea que se cruza: los cruces no son vértices (P.
   Gerdes). 2. El problema del cartero de Kwan Mei-Ko (1962): repetir las calles que unen esquinas impares. 3. Los puentes
   de Königsberg hoy: ya se puede, pero empezando en una orilla y terminando en la otra. 5. El damero del centro de Lima:
   cualquier camino que solo avanza mide lo mismo. Las ideas 4 y 6 quedan sin «En el mundo» (las abejas y la pista de
   atletismo ya están en otras unidades).

**Verificación:** la red de la sesión no abre fuentes externas. Los cuatro hechos se escribieron con cautela y quedan para
cotejar antes de publicar.

## 10. Investigación de ChatGPT: qué se usó y qué no

- **Usado:** los códigos TP-01 a TP-17 (TP-01 y TP-02 documentados por Machaba, 2016; los demás hipótesis), la Predice
  de la T con inicio y final fijados, la del bloque de tarjetas (variante de la «unión por un borde común»), la región
  semicircular con su diámetro en la regla y la contabilidad T = L + R.
- **No usado:** «Medir el borde correcto» como idea aparte (va en «Lee» y en la regla de la idea 4), los radianes y el
  ángulo central (son de Trigonometría y Geometría), el número mínimo de trazos con varias levantadas del lápiz (San
  Marcos no lo pregunta) y la moneda del Tumi (sin fuente abierta).

## 11. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas**, con dos nuevas: `extremos-fijos` (17 de 35 preguntas de San Marcos) y `piezas-juntas` (las fichas
   adosadas). Descartado: cinco ideas con inicio y final dentro de «Repetir lo menos posible» (la idea quedaba con dos
   reglas y la trampa más frecuente del banco sin su propia Predice).
2. **Los ids de antes se conservan** y su orden cambia (deslizar-lados pasa a 5 y arcos-que-suman a 6). Sus Predice
   cambian de objeto o de pregunta y la unidad suma ideas: bloque propio en `REHECHAS_E6` de `nucleo/avance.js`
   (`prediccionTYP`, `estudiadaTYP`: `prediccionTP` ya era de Tabla periódica), con su prueba.
3. **Colores nuevos:** el impar en naranja y el par en tinta (antes carmín y verde, un par que no se distingue). c y h en
   carmín, siempre con su letra: naranja–carmín da 0,062 (el más bajo de la paleta), aceptado como en los ángulos.
4. **Papel doblado y cortado queda fuera** (lo cubre Transformaciones de figuras con `papel-doblado`), lo mismo que el
   recorrido máximo sin repetir (una pregunta en 35).
5. **Sin «En el mundo» en las ideas 4 y 6**, para no repetir hechos de otras unidades. Los otros cuatro, sin fuente
   primaria abierta (red cerrada): revisar antes de publicar.
6. **Motor duplicado a propósito:** la teoría trae su motor y el generador el suyo (la práctica solo carga el generador);
   la prueba de la unidad compara los dos en grafos al azar.
7. **El laboratorio:** la mesa 3D queda primera e intacta; las tres mesas viejas se conservan con sus ids, ajustadas a
   los colores nuevos y asignadas a sus ideas.
