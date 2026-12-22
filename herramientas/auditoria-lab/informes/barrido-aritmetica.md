# Barrido ligero: aritmética (22 dic 2026)

Mesas del laboratorio de aritmética que no usan ninguna de las 52 piezas ya auditadas. Salen de las hojas de `/tmp/claude-0/s/505738692566/scratchpad/barrido/aritmetica/` (19 unidades, 111 mesas en total; `mesas.tsv` solo lista 51). Se saltaron 8 mesas por usar piezas de `p52.txt`: `analisis-combinatorio/contar-sin-listar`, `magnitudes-proporcionales/parejas-3d`, `mezclas-y-aleaciones/balanza-3d`, `estadistica/lugares-3d`, `numeracion/lugares-3d`, `mcd-y-mcm/caja-que-se-llena`, `numeros-racionales/parte-de-parte-3d` y `potenciacion-y-radicacion/obras-3d`. Quedan **103 mesas** en la tabla.

Marcas: **(j)** = mesa «El juego: …» de una idea (no está en `mesas.tsv`). **(j\*)** = mesa de una unidad que `mesas.tsv` no lista (interés y descuento, lógica, porcentajes, razonamiento numérico, razones y proporciones): no llevan el prefijo «El juego», pero tienen la forma de un juego de idea (leyenda de colores, sin reto).

No corregí nada. Ninguna hoja trae «ERRORES» ni «NaN» ni «undefined»; las siete capturas con `capturar.js` salieron sin errores de consola. Los números que recalculé (los que aparecen en «qué miré» como «recalculé») coinciden con la lectura.

Rutas abreviadas en la tabla: **T/** = `/tmp/claude-0/s/505738692566/scratchpad/bar-ari/trozos/` (cada hoja partida en trozos de tres mesas, misma imagen que la hoja) y **B/** = `/tmp/claude-0/s/505738692566/scratchpad/bar/`.

## 1. Tabla

| unidad | mesa (id) | hoy | dimensión | motivo | problema de sentido | gravedad | qué miré |
|---|---|---|---|---|---|---|---|
| analisis-combinatorio | menu-con-postre | 3D | bien | Tres factores independientes son los tres lados de una caja; con dos factores ya existe la tabla 2D `menu`. | Abre con 1 postre: la «caja» es una capa plana y no se ve para qué girar. El rótulo «3 segundos» cae encima de los cubitos y, al girar, «2 entradas» queda tapado por «1 postre». Los cubitos son todos iguales: no se sabe qué menú es cada uno. | baja | hoja + texto + 6 capturas; abrí 3 (1 de frente, 2 con giro) |
| analisis-combinatorio | menu | 2D | bien | Dos factores: una tabla de doble entrada. | El asidero naranja pisa la palabra «ceviche». | baja | hoja + texto |
| analisis-combinatorio | casilleros-libres | 2D | bien | Puestos en fila: una tabla. | Ninguno a la vista. Es una tabla de una fila con tres números. | — | hoja + texto |
| analisis-combinatorio | juego-repeticion (j) | 2D | bien | Lista de ordenamientos: tabla. | Ninguno a la vista. | — | hoja + texto |
| analisis-combinatorio | grupos-ordenes | 2D | bien | Tabla de r, órdenes, r! y grupos. | Ninguno a la vista. | — | hoja + texto |
| conjuntos | juego-pertenencia (j) | 2D | bien | Diagrama de Venn: vive en el plano. | Los elementos de fuera («5, 6, 7, 9») quedan montados sobre el borde inferior del rectángulo U. | baja | hoja + texto |
| conjuntos | tres-conjuntos | 2D | bien | Venn de tres conjuntos. | «7, 11» pisa el borde de U; «8, 10» queda bajo la sonda y el punteado al abrir. | baja | hoja + texto |
| conjuntos | conteo-universo | 2D | bien | Venn con cardinales. | El «9» de fuera cae sobre el borde de U, en la esquina. | baja | hoja + texto + recalculé 40 − (22 + 15 − 6) = 9 |
| conjuntos | juego-potencia (j) | 2D | bien | Lista de subconjuntos: tabla. | Ninguno a la vista. Abre con n(A) = 1: dos filas y seis vacías. | — | hoja + texto |
| conjuntos | pares-orden | 2D | bien | Producto cartesiano: cuadrícula. | Ninguno a la vista. | — | hoja + texto |
| cuatro-operaciones | juego-otras-bases | 2D | bien | Cuenta en columnas sobre un cuaderno. | Ninguno a la vista. | — | hoja + texto + recalculé 24(6) + 23(6) = 51(6) |
| cuatro-operaciones | juego-prestamo (j) | 2D | bien | Mostrador y cuaderno. | El caramelo suelto es casi invisible y «2 bolsitas» baja a una segunda línea, lejos de sus bolsitas. | baja | hoja + texto |
| cuatro-operaciones | juego-complemento (j) | 2D | bien | Mostrador y cuaderno. | Ninguno a la vista. | — | hoja + texto |
| cuatro-operaciones | juego-cifras-ocultas (j) | 2D | bien | Cuenta en columnas. | Ninguno a la vista (el cuaderno muestra 185 + 600 = 1282 mientras no se acierta; la lectura lo aclara). | — | hoja + texto |
| cuatro-operaciones | dos-productos | 2D | bien | Dos tiras a la misma escala. | Ninguno a la vista. | — | hoja + texto |
| cuatro-operaciones | restos-grandes | 2D | bien | Recta de múltiplos. | Ninguno a la vista. | — | hoja + texto |
| cuatro-operaciones | juego-cifras-producto (j) | 2D | bien | Dos pantallas de calculadora. | Ninguno a la vista. | — | hoja + texto |
| divisibilidad | filas-grandes | 2D | bien | Fichas en filas. | Ninguno a la vista. | — | hoja + texto |
| divisibilidad | juntar-sobrantes | 2D | bien | Fichas en filas. | La figura rotula «juntos: 10» y la lectura dice «dejan 4»: son dos cosas (suma de sobrantes y resto final) y la figura no rotula el 4. | baja | hoja + texto |
| divisibilidad | juego-criterios (j) | 2D | bien | Mostrador con envases. | Ninguno a la vista. | — | hoja + texto |
| divisibilidad | ciclos-largos | 2D | bien | Tabla de potencias y restos. | Ninguno a la vista. | — | hoja + texto |
| divisibilidad | juego-criterios-pesos (j) | 2D | bien | Boleto con cifras y pesos. | Ninguno a la vista. | — | hoja + texto + recalculé (4873 = 11 × 443) |
| divisibilidad | juego-diofanticas (j) | 2D | bien | Monedas en fila. | Ninguno a la vista. | — | hoja + texto |
| estadistica | juego-tabla-frecuencias (j) | 2D | bien | Tabla de frecuencias. | La columna F sale vacía. El título es «Contar, dividir, acumular» y la consigna pide mirar las columnas, pero la acumulada está escondida (`pasoF: 9`, reservada para la predicción de la idea). En el laboratorio, sin predicción, parece un error. | media | hoja + texto + código (estadistica.js, líneas 71-95) |
| estadistica | cuatro-barras | 2D | bien | Gráfico de barras. | El eje dice «categoría» y 1, 2, 3, 4: los nombres (combi, a pie, bici, mototaxi) no están en la figura y el reto pide «el ángulo de combi». Los asideros tapan los valores de las barras («3» no se lee, «4» a medias). El título promete sectores y no hay gráfico de sectores, solo cuatro ángulos en la lectura. | media | hoja + texto + código (línea 947) |
| estadistica | cinco-datos | 2D | bien | Datos sobre una recta. | Los rótulos «x̄ = 9,6» y «Me = 8» quedan cruzados por las líneas punteadas de los datos. | baja | hoja + texto |
| estadistica | juego-ponderada (j) | 2D | bien | Balance sobre una recta. | Ninguno a la vista. | — | hoja + texto |
| estadistica | juego-cuartiles (j) | 2D | bien | Datos sobre una recta. | Ninguno a la vista. | — | hoja + texto |
| estadistica | poblacion-muestra | 2D | bien | Datos sobre una recta. | Los números «1 4 / 4 1» sobre los segmentos no dicen qué son (desvíos a la media). | baja | hoja + texto + recalculé σ² = 8,5 y s² = 11,33 |
| interes-y-descuento | interes-simple (j\*) | 2D | bien | Libreta: una tabla. | Ninguno a la vista. | — | hoja + texto |
| interes-y-descuento | simple-compuesto (j\*) | 2D | bien | Libreta: una tabla. | Abre con 1 año: una sola fila, no se ve todavía la capitalización. | baja | hoja + texto |
| interes-y-descuento | tasas (j\*) | 2D | bien | Aviso y libreta. | Ninguno a la vista. | — | hoja + texto |
| interes-y-descuento | descuento (j\*) | 2D | bien | Letra y línea del tiempo. | Ninguno a la vista. | — | hoja + texto + recalculé Dc = 48 |
| interes-y-descuento | descuento-racional (j\*) | 2D | bien | Dos barras a la misma escala. | Ninguno a la vista. | — | hoja + texto + recalculé Dr = 317,65 |
| interes-y-descuento | vencimiento-comun (j\*) | 2D | bien | Línea del tiempo. | Ninguno a la vista. | — | hoja + texto |
| logica-proposicional | proposicion (j\*) | 2D | bien | Caja y nota. | Ninguno a la vista. | — | hoja + texto |
| logica-proposicional | conectivos (j\*) | 2D | bien | Tres cajas y un cartel. | Ninguno a la vista. | — | hoja + texto |
| logica-proposicional | condicional (j\*) | 2D | bien | Tres cajas y un cartel. | Las tres cajas tienen etiqueta: el caso «sin etiqueta» (donde el condicional se cumple solo) no se puede probar aquí; lo cubre la mesa siguiente. | baja | hoja + texto |
| logica-proposicional | tautologia (j\*) | 2D | bien | Cuatro cajas: la tabla de verdad. | Ninguno a la vista. | — | hoja + texto |
| logica-proposicional | de-morgan (j\*) | 2D | bien | Caja y nota. | Solo ofrece dos cajas (con todo, sin nada): los dos casos mixtos, que son los que distinguen las notas, no se pueden elegir. | baja | hoja + texto |
| logica-proposicional | cuantificadores (j\*) | 2D | bien | Seis cajas en un estante. | Ninguno a la vista. | — | hoja + texto |
| magnitudes-proporcionales | juego-directa (j) | 2D | bien | Balanza y gráfica soles-kilos. | La gráfica solo rotula 0, 6 y 18 y no traza la recta por el origen. | baja | hoja + texto |
| magnitudes-proporcionales | juego-reparto (j) | 2D | bien | Sobres. | Ninguno a la vista. | — | hoja + texto |
| magnitudes-proporcionales | juego-inverso-compuesto (j) | 2D | bien | Sobres. | En la leyenda, la ficha «edad × lo que recibe» pisa su propia explicación: se lee «edad × lo que recibeigual para los tres». | media | hoja + texto |
| mcd-y-mcm | cintas-libres | 2D | bien | Cintas a la misma escala. | Ninguno a la vista. | — | hoja + texto |
| mcd-y-mcm | ladrillos-cubo | 3D | bien | Un ladrillo de tres medidas distintas dentro de un cubo: las tres direcciones importan. | Ladrillos grises translúcidos sobre fondo claro: cuesta separarlos. Solo dibuja los ladrillos de las tres aristas, sin marcar el hueco que sobra en cada lado. La lectura «no cierra, sobran lados» no dice cuánto sobra ni dónde. | baja | hoja + texto + 2 capturas (1 de frente, 1 con giro) |
| mcd-y-mcm | tres-combis | 2D | bien | Tres filas de salidas sobre una recta del tiempo. | La línea punteada de los 60 min cruza los rótulos «cada 4», «cada 6» y «cada 5». | baja | hoja + texto |
| mcd-y-mcm | juego-mcd-por-mcm (j) | 2D | bien | Cintas. | Ninguno a la vista. | — | hoja + texto |
| mcd-y-mcm | juego-mismo-resto (j) | 2D | bien | Bolsitas en fila. | Las bolsitas y los sueltos son muy chicos (figura de unos 40 px de alto en una zona de 250). | baja | hoja + texto |
| mcd-y-mcm | juego-multiplos-tramo (j) | 2D | bien | Plancha de boletos. | La marca de «solo caramelo» es un punto diminuto en la esquina del boleto; solo se nota el borde violeta de los que ganan los dos. | baja | hoja + texto + recalculé 20, 10, 10 |
| mcd-y-mcm | euclides | 2D | bien | Cintas. | Ninguno a la vista. | — | hoja + texto |
| mezclas-y-aleaciones | juego-retirar-reponer (j) | 2D | bien | Bidón y tiras. | Ninguno a la vista. | — | hoja + texto + recalculé 7,2 L y 36 % |
| mezclas-y-aleaciones | juego-venta (j) | 2D | bien | Sacos. | Ninguno a la vista. | — | hoja + texto + recalculé 22,50 y 24,75 |
| numeracion | bloques-base | 3D | bien | El cubo de n³ es un volumen; barra y placa son sus cortes. | La figura ocupa un cuarto del lienzo. Con giro, el rótulo «5» cae encima de una barra. Las «2 barras» se ven como un solo bloque pegado. | baja | hoja + texto + 2 capturas (1 de frente, 1 con giro) |
| numeracion | canje-amplio | 2D | bien | Fichas en filas. | Ninguno a la vista. | — | hoja + texto |
| numeracion | juego-base-desconocida (j) | 2D | bien | Mostrador. | Ninguno a la vista. | — | hoja + texto |
| numeracion | libros-largos | 2D | bien | Dos tiras. | El rótulo «páginas» toca el asidero. Los bloques de 1 y 2 cifras no se distinguen y el de cuatro cifras, que la consigna pide mirar, no lleva rótulo. | baja | hoja + texto + recalculé 3693 |
| numeros-primos-y-divisores | filas-de-c | 2D | bien | Fichas en filas. | Ninguno a la vista. | — | hoja + texto |
| numeros-primos-y-divisores | criba-100 | 2D | bien | Plancha de 10 × 10. | Ninguno a la vista. | — | hoja + texto |
| numeros-primos-y-divisores | juego-factorizacion (j) | 2D | bien | Árbol de factores. | Ninguno a la vista. | — | hoja + texto |
| numeros-primos-y-divisores | caja-divisores | 3D | bien | Tres primos son tres lados: con dos basta la tabla 2D `otro-primo`, con tres hace falta la caja. | «Cada cubito es un divisor», pero ningún cubito dice qué divisor es. El rótulo «×5» flota aunque el exponente de 5 sea 0. Al abrir es una capa plana (4 × 2 × 1). | baja | hoja + texto + 10 capturas; abrí 6 (2 de frente, 4 con giro) |
| numeros-primos-y-divisores | otro-primo | 2D | bien | Tabla de doble entrada. | El asidero pisa el «12» de la esquina. | baja | hoja + texto |
| numeros-primos-y-divisores | juego-euler (j) | 2D | bien | Plancha de boletos. | Ninguno a la vista. | — | hoja + texto |
| numeros-primos-y-divisores | juego-fermat-wilson (j) | 2D | bien | Tabla. | Ninguno a la vista. | — | hoja + texto |
| numeros-racionales | dos-tiras | 2D | bien | Tiras a la misma escala. | Ninguno a la vista. | — | hoja + texto |
| numeros-racionales | dos-puntos | 2D | bien | Recta numérica. | Abre con 3/5 y 4/7 casi en el mismo sitio: los dos asideros se enciman y un rótulo pisa al otro punto. En una recta de 0 a 4, la separación 1/35 que da la lectura mide unos 2 px: el reto («lo más cercanas posible») no se puede ver. | media | hoja + texto |
| numeros-racionales | division-base | 2D | bien | Tabla de la división. | Ninguno a la vista. | — | hoja + texto + recalculé 5/12 = 0,41666… |
| numeros-racionales | juego-generatriz (j) | 2D | bien | Tabla de tres filas. | Ninguno a la vista. | — | hoja + texto |
| porcentajes | base (j\*) | 2D | bien | Aula de alumnos en filas. | Ninguno a la vista. | — | hoja + texto |
| porcentajes | variacion (j\*) | 2D | bien | Etiquetas y barras. | Ninguno a la vista. | — | hoja + texto |
| porcentajes | sucesivos (j\*) | 2D | bien | Cadena de etiquetas. | Ninguno a la vista. | — | hoja + texto |
| porcentajes | costo-venta (j\*) | 2D | bien | Barras a la misma escala. | Ninguno a la vista. | — | hoja + texto + recalculé 17 % |
| porcentajes | grupos (j\*) | 2D | bien | Dos aulas. | Ninguno a la vista. | — | hoja + texto |
| porcentajes | igv (j\*) | 2D | bien | Boleta. | Ninguno a la vista. | — | hoja + texto |
| potenciacion-y-radicacion | cuatro-primos | 2D | bien | Tabla. | Las cuatro cabeceras van pegadas («primo», «exponente», «¿par?», «¿múltiplo de 3?»), sin aire. | baja | hoja + texto |
| potenciacion-y-radicacion | juego-exclusion (j) | 2D | bien | Tabla. | Ninguno a la vista (abre con una sola fila llena; se llena al jugar). | — | hoja + texto |
| potenciacion-y-radicacion | raiz-grande | 2D | bien | Bandeja cuadrada. | Ninguno a la vista. | — | hoja + texto |
| potenciacion-y-radicacion | cubo-de-cubitos | 3D | bien | Un cubo de cubitos y su cáscara: es volumen. | Al girar, el rótulo «r = 23» queda pisado por «4³», con la cáscara pegada y aparte (se lee «r = ∠3»); de frente se lee bien. | media | hoja + texto + 4 capturas; abrí 3 (1 de frente, 2 con giro) |
| potenciacion-y-radicacion | juego-contar (j) | 2D | bien | Recta numérica. | Los cuadrados chicos (0, 1, 4, 9, 16) se enciman en el extremo izquierdo. | baja | hoja + texto |
| potenciacion-y-radicacion | encerrar | 2D | bien | Recta numérica. | El tramo de x² a (x + 0,1)² mide cerca de 1 unidad en una recta de 0 a 100: unos 3 px. No se ve si N queda dentro o fuera; el rótulo «N = 30» queda pisado por el asidero. La mesa se juega leyendo la lectura, no la figura. | media | hoja + texto |
| probabilidades | tres-dados | 3D | las dos | Con dos dados es una capa plana que repite la tabla 2D `dados-condicion`; con tres dados sí hacen falta tres ejes. | Abre en «Dos» (plano). En «Tres», los cubitos verdes quedan dentro del cubo de 216 translúcidos y no se pueden contar, que es lo que pide la consigna. Rótulos de los ejes desvaídos o tapados. | media | hoja + texto + 9 capturas; abrí 6 (4 de frente, 2 con giro; una salió con el glosario abierto encima) |
| probabilidades | juego-union (j) | 2D | bien | Tabla de 6 × 6. | Ninguno a la vista. | — | hoja + texto + recalculé 7/12 y 1/12 |
| probabilidades | dados-condicion | 2D | bien | Tabla de 6 × 6. | El marcador pisa un «9» de la tabla. | baja | hoja + texto |
| probabilidades | fabrica-libre | 2D | bien | Tiras a la misma escala. | El asidero pisa el «7» de la máquina A. La consigna empieza «Como en la idea 4»: fuera de la idea, en el laboratorio, no se entiende. | baja | hoja + texto + recalculé 56,3 % |
| probabilidades | ruleta | 2D | bien | Tiras de probabilidad. | Dice «ruleta» y no hay ruleta: son tres tiras. | baja | hoja + texto + recalculé 2,67 |
| razonamiento-numerico | falsa-suposicion (j\*) | 2D | bien | Animales en fila. | Ninguno a la vista. | — | hoja + texto |
| razonamiento-numerico | puntaje (j\*) | 2D | bien | Hoja de respuestas. | Ninguno a la vista. | — | hoja + texto |
| razonamiento-numerico | regresivo (j\*) | 2D | bien | Cadena de pasos. | Ninguno a la vista. | — | hoja + texto |
| razonamiento-numerico | rondas (j\*) | 2D | bien | Tabla. | Ninguno a la vista. | — | hoja + texto |
| razonamiento-numerico | criptoaritmetica (j\*) | 2D | bien | Pizarra. | Ninguno a la vista. | — | hoja + texto |
| razonamiento-numerico | suficiencia (j\*) | 2D | bien | Alcancía y monedas. | Abre con «② × ?», «0 de S/ 5» y «Este caso no sirve»: sin haber tocado nada, no se entiende qué caso ni por qué. | baja | hoja + texto |
| razones-y-proporciones | restar-dividir (j\*) | 2D | bien | Dos jarras. | Ninguno a la vista. | — | hoja + texto |
| razones-y-proporciones | proporcion (j\*) | 2D | bien | Vasos en dos jarras. | Ninguno a la vista. | — | hoja + texto |
| razones-y-proporciones | partes (j\*) | 2D | bien | Útiles en una caja. | Los lápices y lapiceros son muy chicos y la «caja» no se dibuja. | baja | hoja + texto |
| razones-y-proporciones | serie (j\*) | 2D | bien | Ramos. | Ninguno a la vista. | — | hoja + texto |
| razones-y-proporciones | medias (j\*) | 2D | bien | Dos cintas. | Ninguno a la vista. | — | hoja + texto |
| razones-y-proporciones | cambios (j\*) | 2D | bien | Personas en fila. | Ninguno a la vista. | — | hoja + texto |
| sucesiones-y-series | escalera-suma | 2D | bien | Gradería de frente. | Ninguno a la vista. | — | hoja + texto |
| sucesiones-y-series | escaleras-a-z | 2D | bien | Escalera de fichas y su rectángulo. | Ninguno a la vista. | — | hoja + texto |
| sucesiones-y-series | piramide-cuadrados | 3D | bien | Pisos cuadrados apilados dentro de un cubo: es volumen. | Solo el piso de abajo tiene color; los demás son grises translúcidos y se confunden. El rótulo «6²» queda detrás de los cubitos con giro y con el cubo. | baja | hoja + texto + 4 capturas; abrí 3 (1 de frente, 2 con giro) |
| sucesiones-y-series | juego-diferencias (j) | 2D | bien | Pilas de monedas. | Ninguno a la vista. | — | hoja + texto |
| sucesiones-y-series | tiras-geometricas | 2D | bien | Árbol por niveles. | Ninguno a la vista. | — | hoja + texto |
| sucesiones-y-series | suma-sin-fin | 2D | bien | Tira sobre una regla. | Ninguno a la vista. | — | hoja + texto + recalculé 0,055556 |

## 2. Listas

### Las que cambiaría de dimensión (1)

- **probabilidades / tres-dados → las dos.** Con dos dados la «caja» es una capa plana de 6 × 6 que no gana nada al girar y repite la tabla 2D de `dados-condicion` y `juego-union`. Con tres dados sí hacen falta tres ejes, pero hoy el cubo macizo esconde los verdes: tendría que abrirse por capas (seis tablas de 6 × 6) o dejar solo los cubitos del evento.

No encontré ninguna mesa 2D que pida 3D: todo lo demás de aritmética vive en tablas, rectas, tiras y fichas. Las otras seis 3D (`menu-con-postre`, `bloques-base`, `caja-divisores`, `ladrillos-cubo`, `cubo-de-cubitos`, `piramide-cuadrados`) están en la dimensión que les toca; dos de ellas (`menu-con-postre`, `caja-divisores`) abren en un caso plano (un factor en 1) y recién se justifican cuando el alumno sube el tercer factor.

### Las que fallan en sentido, media o alta (7; ninguna alta)

1. **estadistica / juego-tabla-frecuencias (j):** la columna F sale vacía en el laboratorio. `/tmp/claude-0/s/505738692566/scratchpad/bar-ari/trozos/estadistica-1.png` (primera mesa).
2. **estadistica / cuatro-barras:** eje sin nombres de categoría, valores tapados por los asideros y sin sectores. `/tmp/claude-0/s/505738692566/scratchpad/bar-ari/trozos/estadistica-1.png` (segunda mesa).
3. **probabilidades / tres-dados:** en «Tres» los verdes no se pueden contar. `/tmp/claude-0/s/505738692566/scratchpad/bar/probabilidades-tres-dados/01-tres.png` y `01-tres-giro.png`.
4. **potenciacion-y-radicacion / encerrar:** el tramo no se ve a esa escala. `/tmp/claude-0/s/505738692566/scratchpad/bar-ari/trozos/potenciacion-y-radicacion-3.png`.
5. **numeros-racionales / dos-puntos:** puntos y rótulos encimados al abrir; 1/35 invisible en la recta de 0 a 4. `/tmp/claude-0/s/505738692566/scratchpad/bar-ari/trozos/numeros-racionales-1.png` (segunda mesa).
6. **potenciacion-y-radicacion / cubo-de-cubitos:** «r = 23» pisado por «4³». `/tmp/claude-0/s/505738692566/scratchpad/bar/potenciacion-y-radicacion-cubo-de-cubitos/00-pegada-giro.png` y `01-aparte-giro.png`.
7. **magnitudes-proporcionales / juego-inverso-compuesto (j):** leyenda pisada. `/tmp/claude-0/s/505738692566/scratchpad/bar-ari/trozos/magnitudes-proporcionales-2.png`.

### Las más pobres como interacción (candidatas al molde 2D)

- **razonamiento-numerico / criptoaritmetica:** dos deslizadores y una suma en una pizarra.
- **razonamiento-numerico / falsa-suposicion y puntaje:** un deslizador cada una; la figura solo repinta fichas.
- **porcentajes / igv:** un deslizador y una boleta de tres líneas.
- **conjuntos / juego-potencia:** un deslizador y una lista.
- **numeros-racionales / juego-generatriz:** dos grupos de botones y una tabla de tres filas.
- **numeros-primos-y-divisores / juego-fermat-wilson** y **potenciacion-y-radicacion / juego-exclusion:** tablas que solo se leen.
- **analisis-combinatorio / casilleros-libres:** una fila con tres números.
- **razones-y-proporciones / medias, cambios y partes:** un deslizador (o dos) y figuras mínimas.
- **potenciacion-y-radicacion / encerrar** y **numeros-racionales / dos-puntos:** además de pobres, la recta no tiene la escala que la idea necesita (pedirían un acercamiento o una segunda recta ampliada).
- **estadistica / cuatro-barras:** es la candidata más clara a «2D bello»: barras con nombre y, al lado, el gráfico de sectores que hoy solo existe como cuatro números.

## 3. No miré

- No abrí las hojas enteras (`<unidad>.png`): las partí en trozos de tres mesas (`bar-ari/trozos/`, 42 imágenes) y abrí los 42. Cada mesa se ve a 360 × 640: lo que queda debajo de ese corte (controles de abajo, segundo y tercer reto) no lo vi en imagen, solo en el `.txt`.
- De las 2D solo vi el estado inicial. No moví controles ni comprobé si los retos se pueden cumplir o si alguno sale cumplido al abrir (en los `.txt` todos dicen «0 de N»).
- De las siete 3D corrí `capturar.js --todo` y armé montajes. No abrí: `menu-con-postre` «primera entrada» de frente ni las dos de «primer postre»; `tres-dados` con «suma de al menos», «al menos un 6» y «ningún 6»; `caja-divisores` con «divisores pares» de frente, las dos de «divisores impares» y la de frente de «múltiplos de 15»; `cubo-de-cubitos` «aparte» de frente; `piramide-cuadrados` «con el cubo» de frente. No probé otros valores de los deslizadores (por ejemplo 2 postres, base distinta de 4, lado 12 en los ladrillos).
- No miré el tema oscuro.
- Código: solo leí el tramo de `estadistica.js` de la tabla de frecuencias y de `cuatro-barras`. No leí el de ninguna otra mesa.
- Las 8 mesas de las piezas ya auditadas, que el encargo manda saltar.
- No hay hoja de ninguna otra unidad de aritmética fuera de las 19 de la carpeta; no comprobé contra `catalogo/` si falta alguna.
