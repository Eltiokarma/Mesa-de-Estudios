# Barrido ligero del laboratorio de razonamiento matemático (22 dic 2026)

Encargo: `herramientas/auditoria-lab/encargo-barrido.md`. No se corrigió nada ni se tocó otro archivo del repo.

**Qué se miró.** Las 19 hojas de `/tmp/claude-0/s/505738692566/scratchpad/barrido/razonamiento-matematico/` (ninguna faltó y ningún `.txt` trae «ERRORES») con su texto. Las hojas traen **91 mesas** sin contar las 6 de las 52 ya auditadas (`lugares-3d`, `ruta-en-la-maqueta`, `cubo-que-crece`, `dados-y-cerillas-3d`, `sacar-a-ciegas`, `despliegue-3d`). De esas 91, 37 son las mesas libres de `mesas.tsv` y 54 son juegos de idea que el tsv no lista: van marcadas con (j). Entran ahí seis unidades enteras que el tsv no trae (`cortes-y-pesadas`, `cronometria-y-calendarios`, `diagramas-de-flujo`, `frecuencia-de-sucesos`, `planteo-de-ecuaciones`, `tablas-graficos-y-suficiencia`): sus mesas no dicen «El juego:» en el título, pero no tienen reto y son el juego de cada idea.

Las dos mesas 3D de tandas anteriores (`caja-que-gira` y `pila-que-gira`, pieza `rm-cubitos-3d`) se capturaron con `capturar.js`, una por vez.

Carpetas: hojas partidas de tres en tres en `/tmp/claude-0/s/505738692566/scratchpad/bar/t-rm/`, recortes ampliados en `/tmp/claude-0/s/505738692566/scratchpad/bar/z-rm/`, capturas en `/tmp/claude-0/s/505738692566/scratchpad/bar/rm-rutas-caja-que-gira/`, `/tmp/claude-0/s/505738692566/scratchpad/bar/rm-rutas-pila-que-gira/` y `/tmp/claude-0/s/505738692566/scratchpad/bar/rm-caja-crece/`.

## 1. Tabla (una fila por mesa)

| unidad | mesa (id) | hoy | dimensión | motivo | problema de sentido | gravedad | qué miré |
|---|---|---|---|---|---|---|---|
| arreglos-numericos | reparto-libre | 2D | bien | tarjetas en una bandeja | las tarjetas son muy chicas y la bandeja queda casi vacía (2 al 5: 14, grupos de 7 ✓) | baja | hoja + texto |
| arreglos-numericos | juego-vertices-dos-veces (j) | 2D | bien | cruz de casillas | ninguno a la vista (fila 8, columna 8 ✓) | — | hoja + texto |
| arreglos-numericos | triangulo-libre | 2D | bien | triángulo de casillas | ninguno a la vista (abre sin arreglo y lo dice: «no da entero») | — | hoja + texto |
| arreglos-numericos | magico-libre | 2D | bien | tablero 3 × 3 | ninguno a la vista (S = 15, c = 5 ✓) | — | hoja + texto |
| arreglos-numericos | juego-producto-magico (j) | 2D | bien | dos tiras de tarjetas | ninguno a la vista (72 × 18 = 1296 ✓) | — | hoja + texto |
| arreglos-numericos | juego-piramide-de-sumas (j) | 2D | bien | muro de adobes de frente | ninguno a la vista (8 = 1 + 2 + 2 + 3 ✓) | — | hoja + texto |
| certezas | urna-libre | 2D | bien | fila de bolitas que salen | ninguno a la vista (3 + 2 + 1 = 6; con 7 es seguro ✓) | — | hoja + texto + recálculo |
| certezas | palomar-libre | 2D | bien | casilleros en fila | ninguno a la vista | — | hoja + texto |
| certezas | juego-parejas (j) | 2D | bien | cartas en la mesa | ninguno a la vista | — | hoja + texto |
| certezas | llaves-libre | 2D | bien | cuadrícula llaves × candados | ninguno a la vista (2 + 1 = 3 ✓) | — | hoja + texto |
| cortes-y-pesadas | cortes (j) | 2D | bien | la soga es una recta | ninguno a la vista; es un deslizador y una soga | — | hoja + texto |
| cortes-y-pesadas | apilar (j) | 2D | bien | tira y guillotina de frente | ninguno a la vista | — | hoja + texto |
| cortes-y-pesadas | sustituir (j) | 2D | bien | balanza de frente | ninguno a la vista; un solo deslizador | — | hoja + texto |
| cortes-y-pesadas | pesas-en-dos-platillos (j) | 2D | bien | balanza de frente | ninguno a la vista | — | hoja + texto |
| cortes-y-pesadas | sacar-una-cantidad (j) | 2D | bien | balanza de frente | ninguno a la vista | — | hoja + texto |
| cortes-y-pesadas | minimo-de-pesadas (j) | 2D | bien | balanza de frente | ninguno a la vista (1 y 1 en platillos, 7 afuera ✓) | — | hoja + texto |
| cronometria-y-calendarios | que-hora-es (j) | 2D | bien | barra del día: una recta | ninguno a la vista; una barra y un deslizador | — | hoja + texto |
| cronometria-y-calendarios | angulo-agujas (j) | 2D | bien | esfera del reloj | ninguno a la vista (2:00 → 60° ✓) | — | hoja + texto |
| cronometria-y-calendarios | hora-por-angulo (j) | 2D | bien | esfera del reloj | ninguno a la vista | — | hoja + texto |
| cronometria-y-calendarios | adelantos (j) | 2D | bien | reloj y celular de frente | ninguno a la vista | — | hoja + texto |
| cronometria-y-calendarios | dia-de-la-semana (j) | 2D | bien | hoja de calendario | ninguno a la vista (1 set 2025 fue lunes ✓; +3 → jueves ✓) | — | hoja + texto + recálculo |
| cronometria-y-calendarios | bisiestos (j) | 2D | bien | lista de años | al abrir la lista tiene una sola fila y el resto del cuadro queda en blanco (28 jul 2025 fue lunes ✓) | baja | hoja + texto + recálculo |
| diagramas-de-flujo | paso-a-paso (j) | 2D | bien | diagrama de flujo | ninguno a la vista (6 → 10 → 5 ✓) | — | hoja + texto |
| diagramas-de-flujo | condicion (j) | 2D | bien | diagrama de flujo | ninguno a la vista | — | hoja + texto |
| diagramas-de-flujo | seguir-un-bucle (j) | 2D | bien | diagrama de flujo | ninguno a la vista (la flecha «no» sí llega a Fin; lo comprobé ampliando) | — | hoja + texto + recorte ampliado |
| diagramas-de-flujo | contador-y-acumulador (j) | 2D | bien | diagrama y libreta | ninguno a la vista (C = 2, S = 4 ✓) | — | hoja + texto |
| diagramas-de-flujo | operadores (j) | 2D | bien | dos máquinas de frente | ninguno a la vista (5 y 7 ✓) | — | hoja + texto |
| diagramas-de-flujo | tabla-de-operacion (j) | 2D | bien | tabla y perilla | ninguno a la vista | — | hoja + texto |
| frecuencia-de-sucesos | toques-e-intervalos (j) | 2D | bien | tira del tiempo | ninguno a la vista | — | hoja + texto |
| frecuencia-de-sucesos | tomas-cada-t (j) | 2D | bien | tira del tiempo | ninguno a la vista (6 intervalos, 7 tomas ✓) | — | hoja + texto |
| frecuencia-de-sucesos | turnos-mcm (j) | 2D | bien | dos tiras del tiempo | las 11 combis de la ruta A van pegadas una a otra en 280 px | baja | hoja + texto |
| frecuencia-de-sucesos | ciclos-y-residuo (j) | 2D | bien | tira de un ciclo | música, avisos y noticias se distinguen solo por tres grises parecidos, sin rótulo en la tira | baja | hoja + texto |
| juegos-recreativos | juego-domino (j) | 2D | bien | fichas en filas | ninguno a la vista; fichas chicas | — | hoja + texto |
| juegos-recreativos | juego-puntos (j) | 2D | bien | fichas en filas | ninguno a la vista (el 1 sale 4 veces = n + 2 ✓) | — | hoja + texto |
| maximos-y-minimos | juego-cota-y-caso (j) | 2D | bien | bote y fila de gente | ninguno a la vista | — | hoja + texto |
| maximos-y-minimos | juego-reparto-extremo (j) | 2D | bien | pizarra de palotes | ninguno a la vista (7, 12, 12 = 31 ✓) | — | hoja + texto |
| maximos-y-minimos | juego-precio-que-mas-recauda (j) | 2D | bien | rectángulo precio × personas | ninguno a la vista; un deslizador y un rectángulo | — | hoja + texto |
| maximos-y-minimos | juego-encaje (j) | 2D | bien | tablero | ninguno a la vista (16 oscuras, 18 claras ✓) | — | hoja + texto |
| ordenamiento-de-informacion | sentar-fichas | 2D | bien | banca en fila | ninguno a la vista (las cuatro pistas dejan un solo orden ✓) | — | hoja + texto + recálculo |
| ordenamiento-de-informacion | pistas-a-elegir | 2D | bien | tabla de órdenes | ninguno a la vista (2 órdenes ✓) | — | hoja + texto + recálculo |
| ordenamiento-de-informacion | juego-comparaciones (j) | 2D | bien | fila por talla | ninguno a la vista | — | hoja + texto |
| ordenamiento-de-informacion | juego-con-numeros (j) | 2D | bien | tabla de repartos | ninguno a la vista | — | hoja + texto |
| ordenamiento-de-informacion | mesa-redonda | 2D | bien | mesa vista desde arriba, como en el examen | ninguno a la vista (derecha de Ana: Beto ✓) | — | hoja + texto |
| ordenamiento-de-informacion | mesa-cuadrada-libre | 2D | bien | mesa vista desde arriba | la mesa ocupa unos 100 px de un lienzo de 300 y los números de silla van dentro, muy chicos | baja | hoja + texto |
| planteo-de-ecuaciones | traducir (j) | 2D | bien | tanque de frente | ninguno a la vista (540 y 405 ✓) | — | hoja + texto |
| planteo-de-ecuaciones | dos-repartos (j) | 2D | bien | bancas en fila | ninguno a la vista (25 alumnos, 7 bancas ✓) | — | hoja + texto + recálculo |
| planteo-de-ecuaciones | edades (j) | 2D | bien | cuadro de edades | ninguno a la vista; cuadro de 2 × 2 y un deslizador | — | hoja + texto |
| planteo-de-ecuaciones | trabajo (j) | 2D | bien | tanque de frente | ninguno a la vista (1/6 + 1/12 = 1/4 ✓) | — | hoja + texto |
| planteo-de-ecuaciones | moviles (j) | 2D | bien | carretera: una recta | ninguno a la vista | — | hoja + texto |
| planteo-de-ecuaciones | cuadratica (j) | 2D | bien | estante de frente | ninguno a la vista | — | hoja + texto |
| razonamiento-deductivo | pistas-a-eleccion | 2D | bien | cuadro de doble entrada | la tira «Repartos 1 a 6» lleva íconos de unos 10 px tachados en diagonal: no se distingue qué reparto queda | baja | hoja + texto |
| razonamiento-deductivo | marca-tu-cuadro | 2D | bien | cuadro de doble entrada | ninguno a la vista | — | hoja + texto |
| razonamiento-deductivo | juego-dos-atributos (j) | 2D | bien | cuadro en escalera | ninguno a la vista | — | hoja + texto |
| razonamiento-deductivo | venn-libre | 2D | bien | diagrama de Venn | ninguno a la vista | — | hoja + texto |
| razonamiento-deductivo | juego-si-entonces (j) | 2D | bien | tabla de casos | ninguno a la vista | — | hoja + texto |
| razonamiento-deductivo | cualquier-pariente | 2D | bien | árbol de familia | ninguno a la vista (Iván y Ana, primos: sube 2, baja 2 ✓) | — | hoja + texto |
| razonamiento-inductivo | palitos-libres | 2D | bien | figuras de fósforos | la figura es muy chica: tres cuadrados de unos 30 px en un lienzo vacío | baja | hoja + texto |
| razonamiento-inductivo | seis-puntos | 2D | bien | torta vista desde arriba | ninguno a la vista (4 velitas, 8 pedazos ✓) | — | hoja + texto |
| razonamiento-inductivo | latas-libres | 2D | bien | pirámide de frente | ninguno a la vista (fila 3: 27 ✓) | — | hoja + texto |
| razonamiento-inductivo | juego-cuenta-larga (j) | 2D | bien | calculadora y cinta | ninguno a la vista; es texto en una pantalla y un deslizador | — | hoja + texto |
| razonamiento-inductivo | pulsera-libre | 2D | bien | tira de mostacillas | ninguno a la vista (lugar 10: verde ✓) | — | hoja + texto |
| ruedas-poleas-engranajes | tren-de-engranajes | 2D | bien | engranajes en su plano | la lectura dice «nC = 4, igual que A» y A da 6: quiere decir «mismo sentido», pero se lee «mismas vueltas»; además, la manija tapa la letra B | media | hoja + texto + recorte ampliado + grep del código |
| ruedas-poleas-engranajes | faja-libre | 2D | bien | poleas en su plano | la lectura dice «B: 6 vueltas, igual que A» con A = 2, justo cuando el reto pide «que A y B den las mismas vueltas»; la manija pisa la B | media | hoja + texto + recorte ampliado + grep del código |
| ruedas-poleas-engranajes | juego-mismo-eje (j) | 2D | bien | poleas en su plano | la rueda C de 1 cm queda tapada por su propia manija y la flecha pisa la B (4π cm ✓) | baja | hoja + texto |
| rutas-y-visualizacion-espacial | dos-cierres | 2D | bien | cuadrícula | ninguno a la vista (32 de 126 ✓, recalculé la tabla) | — | hoja + texto + recálculo |
| rutas-y-visualizacion-espacial | caja-que-gira | 3D | bien | las rutas pasan por aristas de atrás; al girar se ve cuál es cuál | abre en 1 × 1 × 1, la caja es solo alambre gris y los rótulos A y B flotan lejos de sus vértices | baja | hoja + texto + 3 capturas (2 de frente, 1 con giro) |
| rutas-y-visualizacion-espacial | caja-que-crece | 2D | debería ser 3D | dibuja en oblicua una caja de tres dimensiones; con 3 × 2 × 2 las aristas de adelante y de atrás se enredan y no se puede girar. Su gemela `caja-que-gira` ya tiene los mismos tres controles | en cajas grandes la malla no se lee y la manija del fondo cae en medio; solo queda la fórmula (210 ✓) | media | hoja + texto + 1 captura propia con 3 × 2 × 2 |
| rutas-y-visualizacion-espacial | pila-que-gira | 3D | bien | hay cubitos escondidos detrás de las torres; las vistas se proyectan en dos paredes | al girar, los rótulos «vista de frente» y «vista de lado» se pisan entre sí o caen sobre la pila (pila C: 6 cubitos, el mínimo ✓) | baja | hoja + texto + 5 capturas (3 de frente, 2 con giro) |
| rutas-y-visualizacion-espacial | arma-la-pila | 2D | bien | planta con números y vistas, como la pide el examen | las manijas van pegadas a cada número de la planta | baja | hoja + texto |
| tablas-graficos-y-suficiencia | doble-entrada (j) | 2D | bien | tabla | ninguno a la vista (totales ✓) | — | hoja + texto + recálculo |
| tablas-graficos-y-suficiencia | barras-y-sectores (j) | 2D | bien | gráfico de sectores | ninguno a la vista (90° → 30 de 120 ✓) | — | hoja + texto |
| tablas-graficos-y-suficiencia | porcentaje-y-base (j) | 2D | bien | tabla | ninguno a la vista | — | hoja + texto |
| tablas-graficos-y-suficiencia | partidos-y-puntos (j) | 2D | bien | cuadro de partidos | la pizarra deja la mitad de abajo vacía (6 partidos ✓) | baja | hoja + texto |
| tablas-graficos-y-suficiencia | tabla-de-goles (j) | 2D | bien | tabla | ninguno a la vista (GF 5, GC 5 ✓) | — | hoja + texto |
| tablas-graficos-y-suficiencia | suficiencia (j) | 2D | bien | tarjetas de datos | ninguno a la vista | — | hoja + texto |
| transformaciones-de-figuras | dos-movimientos | 2D | bien | movimientos en el plano | ninguno a la vista | — | hoja + texto |
| transformaciones-de-figuras | juego-semejanza (j) | 2D | bien | cuadritos en el plano | ninguno a la vista | — | hoja + texto |
| transformaciones-de-figuras | moneda-y-disco | 2D | bien | dos círculos en un plano | la lectura dice «Disco de radio R» y R no está definido en pantalla (el control habla de «radios de moneda») | baja | hoja + texto + grep del código |
| transformaciones-de-figuras | punto-fijo-movil | 2D | bien | giro en el plano | ninguno a la vista (2,5π cm² ✓) | — | hoja + texto + recálculo |
| traslados-y-puntos-cardinales | paseo-de-cuatro-tramos | 2D | bien | plano de cuadras | el rótulo «1 O» queda pisado por dos manijas y las puntas de flecha se esconden debajo | media | hoja + texto + recorte ampliado |
| traslados-y-puntos-cardinales | mudanza-paso-a-paso | 2D | bien | torre de Hanói de frente | ninguno a la vista (el grande pasa en la 4 ✓) | — | hoja + texto |
| traslados-y-puntos-cardinales | pasar-dos-numeros | 2D | bien | dos filas de fichas | la consigna dice «A suma 30 y B suma 18» y la figura abre con el 9 ya pasado («A suma 21», «B suma 27»); pregunta por «parejas» y, con estos números, ninguna pareja iguala (solo el 6) | baja | hoja + texto + recálculo |
| trazos-y-perimetros | lineas-sueltas | 2D | bien | grafo en el plano | la segunda línea naranja abre con las dos puntas en A: no se ve y sus manijas pisan el grado de A | baja | hoja + texto |
| trazos-y-perimetros | juego-recorrido-minimo (j) | 2D | bien | grafo en el plano | ninguno a la vista (30 cm ✓) | — | hoja + texto |
| trazos-y-perimetros | escalera-con-entrante | 2D | bien | figura plana | ninguno a la vista (36 cm ✓) | — | hoja + texto |
| trazos-y-perimetros | arcos-arriba-y-abajo | 2D | bien | arcos en el plano | ninguno a la vista (12π cm ✓) | — | hoja + texto + recálculo |
| verdades-y-mentiras | tres-que-hablan | 2D | bien | tarjetas y globos | ninguno a la vista (1 de 8 suposiciones encaja ✓) | — | hoja + texto + recálculo |
| verdades-y-mentiras | seis-alumnos | 2D | bien | lista de notas | ninguno a la vista | — | hoja + texto |
| verdades-y-mentiras | quien-fue | 2D | bien | globos de texto | ninguno a la vista (con Ana: 2 falsas ✓) | — | hoja + texto + recálculo |
| verdades-y-mentiras | juego-verdad-y-mentira (j) | 2D | bien | podio y globos | ninguno a la vista | — | hoja + texto |
| verdades-y-mentiras | juego-cuantos-mienten (j) | 2D | bien | tarjetas y globos | ninguno a la vista | — | hoja + texto |

## 2. Listas

### Las que cambiaría de dimensión

- **rutas-y-visualizacion-espacial · caja-que-crece (2D → 3D).** Dibuja una caja de tres dimensiones en una vista oblicua fija. Con 2 × 1 × 1 se lee; con 3 × 2 × 2 es una malla donde no se sabe qué arista está adelante. La mesa de al lado, `caja-que-gira`, ya es 3D y tiene los mismos controles de ancho, alto y fondo: conviene fundirlas (llevar a la 3D el arrastre y la fórmula de esta). Captura: `/tmp/claude-0/s/505738692566/scratchpad/bar/rm-caja-crece/caja-3x2x2.png` (la 3D con las mismas medidas: `/tmp/claude-0/s/505738692566/scratchpad/bar/rm-caja-crece/gira-3x2x2.png`).

Ninguna 3D debería bajar a 2D: las dos que quedaban de tandas anteriores usan el giro para algo (aristas y cubitos escondidos).

### Las que fallan en sentido (media o alta)

No hay ninguna de gravedad alta. De gravedad media:

- **ruedas-poleas-engranajes · faja-libre.** «B: 6 vueltas, igual que A» con A = 2. El código pone «igual que A» o «al revés» según la faja: habla del sentido de giro, no de las vueltas. Choca de frente con el reto «Haz que A y B den las mismas vueltas». Captura: `/tmp/claude-0/s/505738692566/scratchpad/bar/t-rm/ruedas-poleas-engranajes-0.png`; código: `contenido/teoria/razonamiento-matematico/ruedas-poleas-engranajes.js`, líneas 167 y 342.
- **ruedas-poleas-engranajes · tren-de-engranajes.** La misma frase: «nC = 4, igual que A» (línea 308) cuando A da 6. Además, la manija tapa la letra B. Recorte: `/tmp/claude-0/s/505738692566/scratchpad/bar/z-rm/ruedas.png`.
- **traslados-y-puntos-cardinales · paseo-de-cuatro-tramos.** El rótulo «1 O» no se lee: lo pisan las manijas del tramo oeste y del tramo sur (que abre en 0). Recorte: `/tmp/claude-0/s/505738692566/scratchpad/bar/z-rm/paseo.png`.
- **rutas-y-visualizacion-espacial · caja-que-crece.** La malla en cajas grandes (ver arriba).

### Las más pobres como interacción

Un deslizador y un número, o poco más; candidatas al molde 2D:

- cronometria-y-calendarios · que-hora-es (barra partida y un deslizador)
- cortes-y-pesadas · cortes (soga y un deslizador) y sustituir (balanza y un deslizador)
- planteo-de-ecuaciones · edades (cuadro de 2 × 2 y un deslizador)
- maximos-y-minimos · juego-precio-que-mas-recauda (un rectángulo; pediría la curva de lo recaudado para ver el máximo)
- razonamiento-inductivo · juego-cuenta-larga (texto en una calculadora) y palitos-libres (figura diminuta)
- tablas-graficos-y-suficiencia · doble-entrada y porcentaje-y-base (una tabla y uno o dos deslizadores)
- cronometria-y-calendarios · bisiestos (una lista que abre con una fila)

En general, las mesas con reto (las 37 del tsv) están bien de interacción: casi todas dejan arrastrar en la figura. Las pobres son juegos de idea de las seis unidades sin mesa libre.

## 3. No miré

- Ninguna mesa más allá de su estado inicial, salvo `caja-que-crece` y `caja-que-gira` (una captura cada una con 3 × 2 × 2) y `pila-que-gira` (las seis pilas). No probé arrastres, ni otros valores de los controles, ni los retos ni sus pistas.
- Las hojas cortan cada mesa a 640 px de alto: de los controles solo vi lo que entra y su lista en el `.txt`.
- De `caja-que-gira` solo hay una captura de frente y una girada (su primer control no es de opciones y `capturar.js` no lo recorre); la segunda vista de frente es la de la hoja.
- No abrí el código de ninguna mesa, salvo el grep de «igual que A» y de «Disco de radio» (4 líneas).
- No miré el tema oscuro ni pantallas más anchas que 360 px.
- No recalculé más números que los marcados con ✓ en la tabla.
- En `moneda-y-disco` no comprobé que la posición dibujada de la moneda corresponda a los 90° de recorrido; solo la cuenta (0,5 vueltas ✓).
