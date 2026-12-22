# Barrido del laboratorio de álgebra (22 dic 2026)

Barrido ligero de las mesas de álgebra que no entraron en la auditoría de las 52 piezas 3D. Las hojas muestran **112 mesas** en 20 unidades (las 66 de `mesas.tsv` más los 46 juegos de idea, «El juego: …», que el tsv no lista). Se saltaron las ocho que usan piezas ya auditadas (`ecuacion-3d`, `bloque-3d`, `recipiente-3d`, `pasos-3d`, `lugares-3d`, `cajas-volumen`, `planos-lugares`, `cinco-negocios`). Quedan **104 mesas** en la tabla: 98 en 2D y 6 en 3D de tandas anteriores. Las marcadas con **(j)** son los juegos de idea. No se corrigió nada.

Rutas:

- Hojas: `/tmp/claude-0/s/505738692566/scratchpad/barrido/algebra/<unidad>.png` y `.txt`. Para leerlas a tamaño real las corté de tres en tres mesas en `/tmp/claude-0/s/505738692566/scratchpad/bar/alg-hojas/<unidad>-<n>.png` (abajo, «hoja»: la mesa se ve de arriba hasta la lectura y el comienzo del reto o de los controles; lo de más abajo no sale).
- Capturas de las seis 3D: `/tmp/claude-0/s/505738692566/scratchpad/bar/alg-<unidad>-<id>/`.

Ninguna hoja faltó ni trajo «ERRORES»; ninguna captura dio errores de consola. No apareció «NaN» ni «undefined» en ninguna lectura ni texto alternativo. Los números de las lecturas que se podían recalcular a mano se recalcularon (casi todas: productos, Ruffini, Cramer, determinantes, adjunta, escalonada, vértices y máximos de programación lineal, sumas de progresiones, términos del binomio, la serie con α = 1/2) y cuadran todos.

## 1. Tabla

| unidad | mesa (id) | hoy | dimensión | motivo | problema de sentido | gravedad | qué miré |
|---|---|---|---|---|---|---|---|
| logica-y-conjuntos | juego-condicional (j) | 2D | bien | tres fichas y un cartel: plano | ninguno a la vista | — | hoja + texto |
| logica-y-conjuntos | dos-formulas | 2D | bien | tabla de verdad | ninguno a la vista | — | hoja + texto |
| logica-y-conjuntos | tres-conjuntos | 2D | bien | diagrama de Venn | ninguno a la vista (el 12 queda en la zona punteada y la ficha en el 6, como dice la lectura) | — | hoja + texto |
| logica-y-conjuntos | juego-potencia (j) | 2D | bien | lista de subconjuntos | figura mínima: tres frascos y dos cajitas; más de la mitad del lienzo vacío al abrir | baja | hoja + texto |
| logica-y-conjuntos | contraejemplo | 2D | bien | recta numérica | ninguno a la vista | — | hoja + texto |
| logica-y-conjuntos | juego-certezas (j) | 2D | bien | una cola en fila | las pistas se marcan con «×» y «✓» sueltos bajo el quiosco, lejos del cartel que las enuncia | baja | hoja + texto |
| exponentes-y-productos-notables | exponentes-con-signo | 2D | bien | tabla | tabla de tres filas con tres deslizadores: nada que tocar en la figura | baja | hoja + texto |
| exponentes-y-productos-notables | raiz-de-la-potencia | 2D | bien | gráfica en ejes | ninguno a la vista | — | hoja + texto |
| exponentes-y-productos-notables | juego-exponente-fraccionario (j) | 2D | bien | el cubo en perspectiva fija basta: solo se cuenta su arista | ninguno a la vista | — | hoja + texto |
| numeros-reales | juego-orden (j) | 2D | bien | recta numérica | ninguno a la vista | — | hoja + texto |
| numeros-reales | dos-intervalos | 2D | bien | recta numérica | el rótulo «B = (3, 5)» queda debajo del círculo del extremo derecho de A: se lee «: (3, 5)»; además aquí los intervalos van con coma y paréntesis, «(3, 5)», y en inecuaciones y valor absoluto con punto y coma y ángulos, «⟨−1; 2⟩» | media | hoja + texto |
| numeros-reales | supremo-infimo | 2D | bien | recta numérica | ninguno a la vista | — | hoja + texto |
| numeros-reales | tabla-libre | 2D | bien | tabla de doble entrada | ninguno a la vista | — | hoja + texto |
| polinomios | juego-terminos-semejantes (j) | 2D | bien | piezas planas de un piso | ninguno a la vista | — | hoja + texto |
| polinomios | curva-cubica | 2D | bien | gráfica en ejes | el valor «−1» del punto queda pegado encima de la curva | baja | hoja + texto |
| polinomios | dos-curvas | 2D | bien | gráfica en ejes | la letra «P» (naranja) cae junto al extremo de la curva turquesa de Q: parece su nombre | baja | hoja + texto |
| polinomios | juego-grados (j) | 2D | bien | fichas en fila | ninguno a la vista | — | hoja + texto |
| polinomios | juego-completo-ordenado (j) | 2D | bien | casillero | el texto alternativo dice «de x a x²», que no es un orden; los cuatro iconos sobre las casillas (tira, cubo, cuadradito, loseta) son muy chicos | baja | hoja + texto |
| polinomios | producto-libre | 2D | bien | cuadrícula del producto | ninguno a la vista | — | hoja + texto |
| productos-notables | arma-desarma | 3D | las dos | (a + b)², (a − b)² y (a + b)(a − b) son áreas: se muestran como losas de alto 1 y girarlas no enseña nada (ya existe «rectangulo-x-p-q» en 2D); (a + b)³ y a³ − b³ sí necesitan volumen | en (a − b)² el cuadrado que queda (el resultado) es negro y no lleva rótulo, b² no se ve y «a²» flota fuera de la figura; en (a + b)³ ninguna pieza lleva rótulo; el cubo de (a + b)³ repite «cubo-se-abre» y «piezas-elegidas» | media | hoja + texto + 5 capturas de frente (una por producto) y 4 con giro |
| productos-notables | rectangulo-x-p-q | 2D | bien | áreas en el plano | la cota de arriba dice «p» sin valor, mientras las otras dicen «x = 4» y «q = 3» | baja | hoja + texto |
| productos-notables | cubo-se-abre | 3D | bien | las ocho piezas del cubo solo se separan y se cuentan girándolo | el cubo abre cerrado y chico (ocupa un tercio del lienzo); las letras «a» y «b» flotan debajo sin cota que diga qué miden, y ninguna pieza lleva su término | baja | hoja + texto + 3 capturas (frente, giro, oscuro) |
| productos-notables | juego-radicales-dobles (j) | 2D | bien | mesa vista desde arriba | ninguno a la vista | — | hoja + texto |
| productos-notables | juego-racionalizar (j) | 2D | bien | cometa plana | ninguno a la vista | — | hoja + texto |
| division-de-polinomios | juego-algoritmo (j) | 2D | bien | piezas planas | ninguno a la vista (abre con resto 2x + 5, de grado igual al divisor: es el paso intermedio que el juego quiere mostrar) | — | hoja + texto |
| division-de-polinomios | juego-horner (j) | 2D | bien | hoja de cuaderno | ninguno a la vista | — | hoja + texto |
| division-de-polinomios | ruffini-libre | 2D | bien | hoja de cuaderno | ninguno a la vista | — | hoja + texto |
| division-de-polinomios | juego-divisor-k (j) | 2D | bien | piezas planas | el pasadizo es una tira de 20 px de alto con seis losetas diminutas; casi todo el lienzo vacío | baja | hoja + texto |
| division-de-polinomios | resto-libre | 2D | bien | gráfica en ejes | el rótulo del punto, «r = −3», cae sobre la curva y el eje y: se lee «r=.=3» | media | hoja + texto |
| division-de-polinomios | notable-con-mas | 2D | bien | hoja de cuaderno | ninguno a la vista | — | hoja + texto |
| ecuaciones-lineales-y-cuadraticas | dos-lados | 2D | bien | dos rectas en ejes | ninguna de las dos rectas lleva su expresión; hay que deducir cuál es cuál por «entera» y «punteada» | baja | hoja + texto |
| ecuaciones-lineales-y-cuadraticas | juego-planteo (j) | 2D | bien | aula vista desde arriba | figura pobre: dos pantallas y cuatro puntos | baja | hoja + texto |
| ecuaciones-lineales-y-cuadraticas | juego-dividir-entre-x (j) | 2D | bien | recta numérica | una recta con un solo punto y un rótulo; la idea (se pierde la raíz x = 0) se vería mejor con la parábola y = x² y la recta y = kx cruzándose | baja | hoja + texto |
| ecuaciones-lineales-y-cuadraticas | parabola-libre | 2D | bien | gráfica en ejes | ninguno a la vista | — | hoja + texto |
| ecuaciones-lineales-y-cuadraticas | raices-libres | 2D | bien | gráfica en ejes | los rótulos de las raíces quedan juntos, «1 3», y se leen «13» | baja | hoja + texto |
| inecuaciones | juego-lineales (j) | 2D | bien | recta numérica | el círculo que se arrastra queda suelto debajo de la recta, separado del punto que mueve | baja | hoja + texto |
| inecuaciones | juego-sistemas (j) | 2D | bien | recta numérica en dos filas | igual: el círculo de arrastre flota debajo, sin rótulo | baja | hoja + texto |
| inecuaciones | parabola-libre | 2D | bien | gráfica en ejes | el eje y va de −40 a 40 y aplana la parábola: cerca de las raíces casi coincide con el eje, y el tramo violeta de la solución (de −1 a 2) queda tapado entre los dos círculos de arrastre; lo que la consigna pide mirar apenas se ve | media | hoja + texto |
| inecuaciones | tres-factores | 2D | bien | recta numérica con signos | los valores de las raíces («−2», «1», «3») quedan atravesados por la recta y tapados en parte por los círculos | baja | hoja + texto |
| inecuaciones | cociente | 2D | bien | recta numérica con signos | ninguno a la vista | — | hoja + texto |
| valor-absoluto-y-radicales | juego-distancia (j) | 2D | bien | recta numérica | ninguno a la vista | — | hoja + texto |
| valor-absoluto-y-radicales | distancia-libre | 2D | bien | recta numérica | la letra «a» del centro queda medio tapada por su círculo | baja | hoja + texto |
| valor-absoluto-y-radicales | v-y-recta | 2D | bien | gráfica en ejes | el rótulo «y = x + 1» toca el borde derecho y el extremo de la recta | baja | hoja + texto |
| valor-absoluto-y-radicales | juego-radical-ecuacion (j) | 2D | bien | gráfica en ejes | ninguno a la vista | — | hoja + texto |
| valor-absoluto-y-radicales | raiz-nivel | 2D | bien | gráfica en ejes | ninguno a la vista | — | hoja + texto |
| factorizacion | aspa-con-coeficientes | 2D | bien | áreas en el plano | ninguno a la vista | — | hoja + texto |
| factorizacion | juego-aspa-doble (j) | 2D | bien | esquema de cuaderno | ninguno a la vista | — | hoja + texto |
| factorizacion | raices-que-se-arrastran | 2D | bien | gráfica en ejes | ninguno a la vista | — | hoja + texto |
| factorizacion | mcd-mcm-libre | 2D | bien | tabla | tabla de números con seis deslizadores: no hay nada que tocar ni que ver más que cifras | baja | hoja + texto |
| ecuaciones-polinomiales | sube-baja | 2D | bien | gráfica en ejes | los cortes con el eje no se marcan aunque la consigna pide contarlos; solo un deslizador y tres botones | baja | hoja + texto |
| ecuaciones-polinomiales | cubica-libre | 2D | bien | gráfica en ejes | la lectura da «−b/a = 2; c/a = −5; −d/a = −6» sin decir cuál es la suma y cuál el producto | baja | hoja + texto |
| ecuaciones-polinomiales | juego-raices-racionales (j) | 2D | bien | hoja de cuaderno | ninguno a la vista | — | hoja + texto |
| ecuaciones-polinomiales | juego-conjugadas (j) | 2D | bien | tabla | una tabla de una sola fila con cuatro botones | baja | hoja + texto |
| ecuaciones-polinomiales | juego-cambio-de-variable (j) | 2D | bien | recta numérica | la consigna y la leyenda hablan de «dos huertos» y de «el lado», pero la figura es solo una recta con dos puntos: la imagen que nombra el texto no aparece | baja | hoja + texto |
| ecuaciones-polinomiales | juego-binomica (j) | 2D | bien | sigue siendo plano, pero el plano que toca es el complejo: en la recta solo caben las raíces reales y las demás quedan como un número en la lectura | recta con dos puntos; las «n raíces» que anuncia la consigna no se ven nunca | baja | hoja + texto |
| funciones | parabola | 2D | bien | gráfica en ejes | la consigna dice «arrastra el vértice y cambia a», pero los controles son a, b y c (el arrastre mueve b y c por dentro); el texto alternativo solo dice «Gráfica de y contra x: −1; 3» | baja | hoja + texto + código |
| funciones | juego-especiales (j) | 2D | bien | gráfica en ejes | ninguno a la vista (el título habla del piso de un negativo y abre en \|x\| con x = 2: hay que cambiar de función para llegar) | — | hoja + texto |
| funciones | juego-composicion (j) | 2D | bien | tabla | la consigna habla de «máquinas» y solo hay una tabla de dos filas | baja | hoja + texto |
| funciones | trasladar | 2D | bien | gráfica en ejes | ninguno a la vista | — | hoja + texto |
| funciones | polinomio | 2D | bien | gráfica en ejes | abre con dos raíces juntas en x = 1: se ven solo dos círculos y el tercero queda debajo | baja | hoja + texto |
| tipos-de-funciones-e-inversa | juego-paridad (j) | 2D | bien | gráfica en ejes | ninguno a la vista | — | hoja + texto |
| tipos-de-funciones-e-inversa | juego-monotona (j) | 2D | bien | gráfica en ejes | ninguno a la vista | — | hoja + texto |
| tipos-de-funciones-e-inversa | espejo | 2D | bien | gráfica en ejes | ninguno a la vista | — | hoja + texto |
| tipos-de-funciones-e-inversa | recta-horizontal | 2D | bien | gráfica en ejes | ninguno a la vista | — | hoja + texto |
| tipos-de-funciones-e-inversa | dos-tanques | 2D | bien | gráfica V–t | abre con los dos tanques vaciándose a los 15 min: los dos círculos de vaciado quedan uno encima del otro; no hay tanques dibujados, solo dos rectas | baja | hoja + texto |
| exponenciales-y-logaritmos | base-libre | 2D | bien | gráfica en ejes | ninguno a la vista | — | hoja + texto |
| exponenciales-y-logaritmos | carrera | 2D | bien | gráfica en ejes | ninguno a la vista | — | hoja + texto |
| exponenciales-y-logaritmos | juego-numero-e (j) | 2D | bien | tabla | una tabla de una fila («1 → 2»); el número e «aparece solo» en una cifra, sin barra ni curva que muestre que se frena | baja | hoja + texto |
| exponenciales-y-logaritmos | juego-logaritmica (j) | 2D | bien | gráfica en ejes | los rótulos de los puntos se pisan: «(1; 0)» queda debajo del círculo de arrastre y «(2; 1)» atravesado por la curva roja | media | hoja + texto |
| exponenciales-y-logaritmos | juego-ecuaciones (j) | 2D | bien | gráfica en ejes | la lectura dice «x = log₂ 4 ≈ 2», con «≈» para un valor exacto | baja | hoja + texto |
| exponenciales-y-logaritmos | inecuacion | 2D | bien | gráfica en ejes | con el eje y hasta 10, la recta de corte (y = 0,5) y el tramo verde quedan pegados al eje x, uno encima y otro debajo | baja | hoja + texto |
| numeros-complejos | juego-polar (j) | 2D | bien | plano complejo | las tres flechas miden 1 o 2 en una ventana de ±4: quedan chicas y los rótulos «z · w», «w» y «z» se amontonan junto al origen | baja | hoja + texto |
| numeros-complejos | juego-regiones (j) | 2D | bien | plano complejo | la letra «z» queda tapada por su círculo; el juego se llama «regiones» y solo muestra una distancia (no se ve si más abajo aparece la circunferencia) | baja | hoja + texto |
| matrices-y-determinantes | juego-casillas (j) | 2D | bien | anaquel de frente | ninguno a la vista | — | hoja + texto |
| matrices-y-determinantes | juego-tipos-traza-transpuesta (j) | 2D | bien | matriz escrita | una matriz de 2 × 3 y botones: figura mínima | baja | hoja + texto |
| matrices-y-determinantes | juego-fila-por-columna (j) | 2D | bien | matrices escritas | abre en el caso «AB no existe», con matrices de puntos: la fila y la columna «marcadas» de la consigna no se ven hasta cambiar tamaños | baja | hoja + texto |
| matrices-y-determinantes | caja-columnas | 3D | bien | el volumen del paralelepípedo y cuándo se aplasta solo se ven girando | los ejes no llevan letra ni escala: las componentes de u, v y w no se pueden leer en la figura, y la lectura solo da «det A = 4 · volumen 4» | baja | hoja + texto + 3 capturas (frente, giro, oscuro) |
| matrices-y-determinantes | columnas-libres | 2D | bien | área en el plano | ninguno a la vista | — | hoja + texto |
| matrices-y-determinantes | adjunta-inversa | 2D | bien | matrices escritas | ninguno a la vista | — | hoja + texto |
| matrices-y-determinantes | rango-libre | 2D | bien | matrices escritas | ninguno a la vista | — | hoja + texto |
| sistemas-de-ecuaciones | rectas-libres | 2D | bien | dos rectas en ejes | el texto alternativo escribe «1x + y = 4» y «−1x + y = 0» | baja | hoja + texto |
| sistemas-de-ecuaciones | juego-reduccion (j) | 2D | bien | tabla | la consigna habla de «las dos familias del circo» y la figura es solo una tabla; el texto alternativo dice «−1x + 2y» | baja | hoja + texto |
| sistemas-de-ecuaciones | juego-cramer (j) | 2D | bien | tabla | los precios salen como «S/ 5,4» y «S/ 3,4» (falta el segundo decimal); la columna «S/» queda pegada al borde derecho de la figura | baja | hoja + texto |
| sistemas-de-ecuaciones | tres-planos | 3D | bien | tres planos que se cortan en un punto, una recta o nada: en una vista fija no se distingue | de frente el plano de la ecuación 1 (naranja) se ve casi de canto, como una astilla; con giro se entiende | baja | hoja + texto + 3 capturas (frente, giro, oscuro) |
| sistemas-de-ecuaciones | parabola-recta | 2D | bien | gráfica en ejes | la lectura solo dice «Puntos comunes: 2», sin dar los puntos, y ni la parábola ni la recta llevan su ecuación | baja | hoja + texto |
| programacion-lineal | semiplano-libre | 2D | bien | semiplano en ejes | el rótulo «cumple» del origen queda con la primera letra debajo del círculo de arrastre de la recta | baja | hoja + texto |
| programacion-lineal | region-movil | 2D | bien | región en ejes | la consigna nombra tres bordes, pero la región también está limitada por x ≥ 0 e y ≥ 0, que no se dicen: con solo los tres bordes del texto, la región inicial tendría un vértice y no tres | baja | hoja + texto + código |
| programacion-lineal | juego-funcion-objetivo (j) | 2D | bien | región en ejes | la región va en gris muy claro, casi sin contraste con el fondo, y sin vértices marcados | baja | hoja + texto |
| programacion-lineal | techo-z | 3D | bien | Z como altura sobre la región: el punto más alto y el corte con el plano k solo se ven con profundidad (y hace pareja con «nivel-libre», la misma región en 2D) | los ejes x e y no llevan escala y los vértices no llevan coordenadas: de la figura no se puede leer que el más alto es (4; 2) | baja | hoja + texto + 3 capturas (frente, giro, oscuro) |
| programacion-lineal | nivel-libre | 2D | bien | región y recta de nivel | ninguno a la vista | — | hoja + texto |
| programacion-lineal | juego-casos-especiales (j) | 2D | bien | región en ejes | los valores «32» y «24» quedan apilados junto al vértice (8; 2): el 24 parece de ese vértice y no de (8; 0) | baja | hoja + texto |
| sucesiones-y-series | aritmetica | 2D | bien | puntos en ejes | la consigna dice «arrastra el primer término y el sexto», pero los controles se llaman a₁ y d | baja | hoja + texto |
| sucesiones-y-series | banda | 2D | bien | puntos en ejes | ninguno a la vista | — | hoja + texto |
| sucesiones-y-series | juego-recurrencia (j) | 2D | bien | fila de casillas | una fila de siete números y dos deslizadores | baja | hoja + texto |
| sucesiones-y-series | juego-gauss (j) | 2D | bien | tabla | ninguno a la vista | — | hoja + texto |
| sucesiones-y-series | juego-telescopica (j) | 2D | bien | tabla | ninguno a la vista | — | hoja + texto |
| sucesiones-y-series | razon | 2D | bien | puntos en ejes | ninguno a la vista | — | hoja + texto |
| binomio-de-newton | piezas-elegidas | 3D | bien | las piezas de dentro del cubo solo se cuentan abriéndolo y girándolo | los rótulos de las piezas son translúcidos y con giro se enciman («a²b» sobre «a³»); aquí a²b es verde y ab² violeta, mientras que en «arma-desarma» y «cubo-se-abre» (la misma pieza) a²b es violeta y ab² negro; el primer reto se cumple con un solo toque en «ab²» | baja | hoja + texto + 4 capturas de frente (todas, a²b, ab², b³) y 2 con giro |
| binomio-de-newton | pascal-colores | 2D | bien | triángulo de números | ninguno a la vista | — | hoja + texto |
| binomio-de-newton | juego-termino-general (j) | 2D | bien | fichas en fila | ninguno a la vista | — | hoja + texto |
| binomio-de-newton | termino-libre | 2D | bien | tabla | ninguno a la vista | — | hoja + texto |
| binomio-de-newton | juego-suma-coeficientes (j) | 2D | bien | cenefas en fila | ninguno a la vista | — | hoja + texto |
| binomio-de-newton | serie-alfa | 2D | bien | gráfica en ejes | la curva exacta y la suma parcial se dibujan una encima de otra en toda la ventana (y de −1 a 4): la diferencia que la mesa quiere mostrar (1,18 contra 1,1832) no se ve | baja | hoja + texto |
| binomio-de-newton | juego-potencia-trinomio (j) | 2D | bien | cenefas en fila | ninguno a la vista | — | hoja + texto |

## 2. Listas

### Las que cambiaría de dimensión (1)

- **productos-notables · arma-desarma** (3D → las dos). Tres de sus cinco productos, (a + b)², (a − b)² y (a + b)(a − b), son identidades de áreas: hoy se dibujan como losas de alto 1 y girarlas no agrega nada; en plano, como «rectangulo-x-p-q», se leen mejor y cabrían las cotas. Los dos cubos, (a + b)³ y a³ − b³, sí piden 3D, pero (a + b)³ ya está en «cubo-se-abre» y otra vez en «piezas-elegidas». Propuesta: los cuadrados a una mesa 2D con el molde de las baldosas y los cubos a una sola mesa 3D.

Ninguna mesa 2D pide 3D: todo lo demás del curso vive en una recta, un plano o una tabla. Las otras cinco 3D (cubo-se-abre, piezas-elegidas, caja-columnas, tres-planos, techo-z) están bien en 3D. Un apunte que no es de dimensión: «juego-binomica» debería pasar de la recta real al plano complejo (sigue siendo 2D).

### Las que fallan en sentido, gravedad media (5; ninguna alta)

- **division-de-polinomios · resto-libre**: el rótulo «r = −3» cae sobre la curva y el eje y, y no se lee. `/tmp/claude-0/s/505738692566/scratchpad/bar/alg-hojas/division-de-polinomios-2.png` (mesa del centro).
- **inecuaciones · parabola-libre**: la escala de −40 a 40 aplana la parábola y el tramo violeta de la solución queda tapado entre los dos círculos. `/tmp/claude-0/s/505738692566/scratchpad/bar/alg-hojas/inecuaciones-1.png` (mesa de la derecha).
- **exponenciales-y-logaritmos · juego-logaritmica**: «(1; 0)» debajo del círculo de arrastre y «(2; 1)» atravesado por la curva. `/tmp/claude-0/s/505738692566/scratchpad/bar/alg-hojas/exponenciales-y-logaritmos-2.png` (mesa del centro).
- **numeros-reales · dos-intervalos**: «B = (3, 5)» con la «B» tapada por el extremo de A; y la notación de intervalos no es la de inecuaciones. `/tmp/claude-0/s/505738692566/scratchpad/bar/alg-hojas/numeros-reales-1.png` (mesa del centro).
- **productos-notables · arma-desarma**: en (a − b)² el resultado es un cuadrado negro sin rótulo y b² no aparece. `/tmp/claude-0/s/505738692566/scratchpad/bar/alg-productos-notables-arma-desarma/01-a-b.png` y `01-a-b-giro.png`; el cubo sin rótulos, en `03-a-b.png`.

Un patrón de gravedad baja que se repite en casi todas las mesas de recta y de ejes: el círculo de arrastre tapa el rótulo del punto que mueve (distancia-libre, tres-factores, semiplano-libre, juego-regiones, raices-libres, curva-cubica). Conviene arreglarlo una vez en las piezas `recta` y `ejes` (separar el rótulo del círculo) y no mesa por mesa.

### Las más pobres como interacción (candidatas al molde 2D)

- **exponenciales-y-logaritmos · juego-numero-e**: una tabla de una fila; e debería verse llegar (barras que crecen cada vez menos, o la curva de (1 + 1/n)ⁿ con su tope).
- **ecuaciones-polinomiales · juego-binomica**: recta con dos puntos; en el plano complejo se verían las n raíces en su circunferencia.
- **ecuaciones-polinomiales · juego-conjugadas** y **sucesiones-y-series · juego-recurrencia**: una fila de números y botones.
- **funciones · juego-composicion**: promete máquinas y da una tabla de dos filas.
- **factorizacion · mcd-mcm-libre** y **exponentes-y-productos-notables · exponentes-con-signo**: tablas que solo se mueven con deslizadores.
- **ecuaciones-lineales-y-cuadraticas · juego-dividir-entre-x** y **juego-planteo**: una recta con un punto; dos pantallas con cuatro puntos.
- **ecuaciones-polinomiales · sube-baja**: un deslizador y una curva sin cortes marcados.
- **tipos-de-funciones-e-inversa · dos-tanques**: dos rectas sin tanques que se vacíen al lado.
- **division-de-polinomios · juego-divisor-k** y **logica-y-conjuntos · juego-potencia**: figura diminuta en un lienzo casi vacío.

## 3. No miré

- De cada mesa 2D solo vi lo que entra en la hoja (360 × 640 al abrir): consigna, figura, lectura y el comienzo del reto o de los controles. No vi los controles de más abajo ni la mesa en ningún estado distinto del inicial: no cambié opciones, no arrastré nada y no probé si los retos se cumplen (salvo el de «piezas-elegidas», que se cumplió solo en la captura).
- No abrí ninguna mesa 2D con `capturar.js`. Código, solo dos tramos: `region-movil` (programacion-lineal.js, líneas 246-290) y `parabola` (funciones.js, líneas 797-830).
- De las 3D: en «arma-desarma» vi los cinco productos de frente y cuatro con giro; en «piezas-elegidas», cuatro de las cinco opciones de frente (no abrí la de «a³») y dos con giro; en «cubo-se-abre», «caja-columnas», «tres-planos» y «techo-z», solo el estado inicial (frente claro, giro y frente oscuro). No vi el cubo abierto de «cubo-se-abre», ni los planos de «tres-planos» en los casos de recta común o sin solución, ni el techo con otro p, q o k.
- Tema oscuro: solo en esas cuatro 3D. Pantalla grande: nada.
- Las ocho mesas de piezas ya auditadas no se miraron (están en `informes/algebra.md`).
- No leí los textos de «Pista» ni los mensajes de logro de los retos.
- No revisé si las mesas que salen en las hojas y faltan en `mesas.tsv` (los 46 juegos) están bien enlazadas a su idea; solo las miré como mesas.
