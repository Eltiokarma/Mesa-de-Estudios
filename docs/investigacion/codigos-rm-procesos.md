# Códigos de error de los generadores de razonamiento matemático (rutina rm-procesos, 8 nov 2026)

Los generadores `plantillas/rm-*` (formato «predicciones») arman sus alternativas incorrectas con errores con nombre. Los que ya tienen código en `aritmetica-razonamiento-ideas-erroneas.md` (AR1–AR22, RM1–RM6) usan ese código. Los demás salen de las trampas que se infirieron de los solucionarios de admisión de San Marcos (`docs/clasificacion/trampas-admision-unmsm/rm-a.md` y `rm-b.md`) y entran aquí como **hipótesis**: no hay dato de alumnos. Los datos del colegio dirán cuáles se eligen de verdad.

El id de cada alternativa es `<código>-<detalle>` (por ejemplo `RMP20-una-vuelta-menos`): el código agrupa el error y el detalle dice su cara en ese problema. Rangos: RMP1–RMP2 compartidos; RMP10–RMP79, un bloque de diez por grupo de generadores.

## Compartidos

| Código | Error | Trampa de origen |
| --- | --- | --- |
| RMP1 | Puntos contra intervalos (el error de la cerca): cortes por tramos, n tomas = n − 1 intervalos, estacas compartidas contadas dos veces, contar estados en vez de movimientos, contar la salida como encuentro | rm-a #3 |
| RMP2 | Quedarse con la primera solución o estrategia que funciona, sin minimizar ni maximizar | rm-a (sueltas: «primera solución diofántica sin minimizar») |

## Deducción lógica (`rm-deduccion`)

| Código | Error | Trampa de origen |
| --- | --- | --- |
| RMP70 | Leer el condicional como bicondicional | rm-a #25 |
| RMP71 | Usar la recíproca, negar las dos partes o negar «si p, q» como «ni p ni q» | negar mal un condicional |
| RMP72 | Quedarse con un reparto que cumple todas las pistas menos una | nueva |
| RMP73 | Leer «todos los A son B» o «algunos A no son B» al revés (conversión ilícita), en una premisa o en la conclusión | rm-a #25 |
| RMP74 | Poner «algunos» donde vale «ninguno», o leer «algunos» como «todos» o «ningún» | rm-a #25 |
| RMP75 | Leer «algunos son» como «solo algunos» | nueva |
| RMP76 | Encadenar por un término medio que no conecta (efecto atmósfera) | nueva |
| RMP77 | Elegir lo posible y no lo necesario | rm-a #16 |
| RMP78 | Creer que no se deduce nada cuando sí se deduce algo | nueva |
| RMP79 | Tomar la primera parte de un contrafáctico («si X fuera…») como un dato | hueco de admisión 2021 |
| RMP87 | Agregarle a la regla algo que no dice: otro momento, otra causa («llovió y ya se secó») | nueva (teoría de razonamiento deductivo, 17 nov; propuesta de la etapa 3, aprobada) |

## Trasvases y movimientos (`rm-trasvases`, `rm-movimientos`)

| Código | Error | Trampa de origen |
| --- | --- | --- |
| RMP10 | Contar llenar y vaciar cuando no cuentan como trasvase, o no contarlos cuando sí | trasvases |
| RMP11 | Dar por lograda la meta a medias: la cantidad repartida entre dos recipientes, en otro recipiente o con huecos | trasvases |
| RMP12 | Quedarse con un barril que cumple la divisibilidad pero con el que no se arman los pedidos | rm-b sueltas («no comprobar que los barriles formen las parejas») |
| RMP13 | Dividir entre k y no entre k + 1, o aplicar la divisibilidad al barril que queda | barriles |
| RMP14 | Olvidar los viajes de regreso de la canoa, o contar uno de más al final | rm-a #19 |
| RMP15 | Pasar por alto una restricción: quien no rema cruza solo, los que se atacan quedan juntos, la casilla bloqueada, la boca cerrada | rm-a #19 |
| RMP16 | Dividir la distancia entre lo que avanza un salto, o mover el caballo como el rey | movimientos en tablero |
| RMP17 | Ir directo sin pasar por la casilla intermedia | caballo con casilla intermedia |
| RMP18 | Contar mal qué es un movimiento: las fichas, sacar y meter como uno, ida y vuelta | traslado de fichas |
| RMP19 | Olvidar los bordes del tablero o de la fila | movimientos en tablero |

## Certezas, cortes y balanzas (`rm-certezas`, `rm-cortes`, `rm-balanzas`)

El peor caso usa RM6 del informe (hipótesis allí).

| Código | Error | Trampa de origen |
| --- | --- | --- |
| RMP30 | Dejar fuera del peor caso lo que no sirve: los sin pareja, los que no son primos, el 1, los otros colores | rm-a #1, rm-b (certezas) |
| RMP31 | Armar mal el peor caso: tomar los mayores, un solo color, ignorar izquierdo y derecho, k por caja | huecos de certezas |
| RMP32 | Contar mal el conjunto: los múltiplos comunes dos veces, contar los que sí sirven | huecos de certezas |
| RMP33 | Contar mal las casillas del palomar: olvidar el 29 de febrero, las sumas de cifras con pocos casos | rm-a #2, huecos de certezas |
| RMP34 | El último paso: sin el + 1, con un + 1 de más, el último intento que ya se sabe | huecos de certezas |
| RMP35 | Cortar sin apilar ni superponer (pieza por pieza o por las líneas dibujadas) | rm-a #6, rm-b |
| RMP36 | Contar mal lo que permite el apilado: redondear el logaritmo, el logaritmo del total, ignorar el tope de capas | rm-a #6 |
| RMP37 | Tomar mal una medida que queda: los lados nuevos del corte, el promedio de los tramos, olvidar la hipotenusa | huecos de cortes |
| RMP38 | Plantear mal las balanzas: la desigualdad como igualdad, olvidar que son enteros, sustituir a medias, razón invertida | huecos de balanzas |
| RMP39 | Usar un solo platillo (sin restar pesas) | rm-a #13 |

## Rumbos, lecturas y relojes (`rm-rumbos`, `rm-lectura-palabras`, `rm-relojes`)

| Código | Error | Trampa de origen |
| --- | --- | --- |
| RMP40 | Medir el ángulo desde el eje o hacia el lado equivocado (E 37° N por N 37° E), o el 3-4-5 al revés | rm-b (rumbos: «eje equivocado») |
| RMP41 | Invertir el sentido: el rumbo desde el destino y no hacia él | rm-b (rumbos: «invertir la dirección») |
| RMP42 | Sumar largos sin dirección: los tramos, o las componentes sin restar las opuestas | rumbos |
| RMP43 | Usar Pitágoras con un ángulo que no es recto | rumbos |
| RMP44 | Confundir las 12 h del reloj con las 24 h del día (a. m. y p. m., 1440 min por 720) | rm-a #5 |
| RMP45 | Contar dos veces la lectura común o las simétricas | rm-b sueltas («la lectura común contada dos veces») |
| RMP46 | No restar la casilla tapada o las que faltan | lecturas |
| RMP47 | Olvidar el 29 de febrero o contar uno que no hay | rm-a #2, rm-b |
| RMP48 | Cambiar antes por después: lo que pasó por lo que falta, hace por dentro de, inicio por fin, ayer por mañana | rm-a #5 |
| RMP49 | Creerle al que miente ese día | relojes (mentirosos) |
| RMP81 | Multiplicar donde no va (como si fuera un triángulo, pasos multiplicados) | lecturas |
| RMP82 | Contar casillas en vez de caminos | lecturas |
| RMP83 | Sumar en vez de multiplicar dos tramos | rm-b («sumar en vez de multiplicar por tramos») |
| RMP84 | Contar solo una parte de las lecturas: hasta la fila ancha, un tramo, solo la ida | lecturas |
| RMP85 | Leer la parte decimal de una hora como minutos (14,4 h como 14 h 40 min) | relojes |

## Parentesco, arreglos y fichas (`rm-parentesco`, `rm-arreglos`, `rm-fichas`)

Usan también AR7 (linealidad: escalar el perímetro como el área, usar todas las fichas) y RM2 («objeto entero»), del informe, con respaldo parcial.

| Código | Error | Trampa de origen |
| --- | --- | --- |
| RMP60 | Leer la cadena de parentescos desde el inicio y no desde «mi …» | rm-a sueltas («leer la cadena desde el inicio») |
| RMP61 | Responder un paso intermedio: un eslabón de la cadena, la suma de una línea, el lado antes de dividir | rm-b (parentesco: «eslabón intermedio»; AR5 por analogía) |
| RMP62 | Contar cada rol como una persona distinta, o juntar a todas las personas de un sexo | rm-a sueltas («sumar los roles») |
| RMP63 | Ignorar o leer mal una condición: «único», una pista, las columnas o la diagonal, las casillas tapadas, el 1 como primo | varias |
| RMP64 | Cambiar la línea paterna por la materna, o adelante por atrás | parentesco, asientos |
| RMP65 | Tratar el cuadrado mágico multiplicativo como aditivo, o responder el exponente | rm-b sueltas («tratarlo como aditivo») |
| RMP66 | En el tablero de paridad: la mitad y la mitad, un solo color, o todos los pares juntos | hueco de paridad |
| RMP67 | Elegir el número más cercano en valor y no en posición | hueco de asientos |
| RMP68 | Sumar perímetros sin restar los lados en contacto (o restarlos una sola vez, o tomar la caja que encierra) | rm-b sueltas («sumar perímetros sin restar lados internos») |
| RMP69 | Dividir áreas o volúmenes sin ver el encaje, redondear hacia arriba, contar un hexágono como un triángulo | huecos de máximos y semejanza |
| RMP86 | Suponer que la sucesión de figuras crece de forma lineal (diferencia constante) | rm-b (inducción: «suponer crecimiento lineal») |

## Diagramas de flujo y ciclos (`rm-diagramas-flujo`, `rm-ciclos`)

| Código | Error | Trampa de origen |
| --- | --- | --- |
| RMP20 | El bucle corrido en una vuelta (una de menos o una de más), o las asignaciones en otro orden | rm-b «salir del bucle un paso antes o después» |
| RMP21 | El borde de la condición: > por ≥, < por ≤, o la rama equivocada en el borde | huecos de diagramas («evaluar mal la condición») |
| RMP22 | Imprimir o contar otra cosa: otra variable, todas las vueltas, la condición sobre n, un solo contador, los cocientes | huecos de diagramas |
| RMP23 | Saltarse un bloque: la suma de cifras final, el segundo descuento, el envío, la operación de afuera | huecos («olvidar sumar cifras», «un solo descuento») |
| RMP24 | Primalidad: tomar el 1 o cualquier impar como primo | huecos de diagramas («prueba de primo») |
| RMP25 | Leer mal un operador: otro paréntesis, conmutar los operandos, cruzar las reglas | operadores matemáticos |
| RMP26 | Ignorar el desfase del ciclo: contar desde el primero, olvidar el preperíodo, suponer que parten juntas | rm-b sueltas («el ciclo empieza en un elemento intermedio») |
| RMP27 | Leer mal el residuo: el residuo 0 como el primero, la que terminó, la siguiente, el bloque completo | rm-b sueltas («equivocar el residuo») |
| RMP28 | Recorrer al revés: sentido de giro, la espiral desde el otro lado, como si fuera una recta | huecos de ciclos («sentido del recorrido») |
| RMP29 | Avance y retroceso: dividir entre el avance neto sin ver el último tramo, o contar un día de más | huecos («dividir entre el avance neto») |

## Planteo y enteros (`rm-planteo`, `rm-diofanticas`)

| Código | Error | Trampa de origen |
| --- | --- | --- |
| RMP50 | Redondear al lado equivocado (paquetes, lotes, dinero) | rm-a sueltas («redondear hacia abajo un cociente de lotes») |
| RMP51 | Olvidar una condición o un dato: lo que ya hay, los votos en blanco, los mínimos por tipo, el cero que no vale, que sea exacto o entero, el sentido de la medida, el rango | varios huecos de planteo y máximos |
| RMP52 | Llevar mal la promoción o el canje: regalo sobre regalo, regalos sobre el total, un solo canje, botar los envases sobrantes, pedir prestado | huecos («contar obsequios sobre los obsequios», «sobre el total») |
| RMP53 | El borde cuenta: el empate tomado como victoria, partes iguales sin sumar uno, «no alcanza» leído como «alcanza justo» | huecos («repartir en partes iguales sin sumar uno») |
| RMP54 | Armar mal el escenario extremo de los votos: comparar con el segundo, olvidar al líder o darle votos, no descontar | huecos («comparar contra el segundo», «el líder también recibe») |
| RMP55 | En las fichas de dos caras, contar de más una cara que entra en varias sumas | fichas de dos caras |
| RMP56 | Igualar al promedio y no al mayor | huecos («igualar al promedio») |
| RMP57 | Combinar a medias las ecuaciones de la diana (suma, resta, promedio, coeficientes cambiados) | huecos («intentar hallar cada incógnita») |
| RMP58 | Jerarquía de operaciones: de izquierda a derecha, o las sumas primero | huecos («olvidar la jerarquía») |
| RMP59 | Puntos del empate mal contados (1 en total, o 0) | situaciones deportivas |
| RMP80 | Dar por posible uno más allá del óptimo sin comprobarlo (una moneda en dos grupos, un dardo menos) | máximos con existencias |

## Fichas: conteo con giros, tablero con fichas de 5 y la región de arcos (`rm-fichas`) (cierre-100, 12 nov 2026)

| Código | Error | Trampa de la que sale |
|---|---|---|
| RMP120-sin-giros | Contar la ficha solo como está dibujada, sin ponerla de lado | UNMSM 2025-II p. 25 (olvidar las orientaciones giradas) |
| RMP121-dividir-area | Dividir las casillas de la figura entre las de la ficha (fichas que no se tocan) en vez de contar todas las posiciones | UNMSM 2025-II p. 25 |
| RMP122-sin-voltear / RMP122-volteo-de-mas | Solo girar cuando también se puede voltear, o voltear cuando el enunciado solo permite girar | conteo de fichas quirales (L4, S4, P5) |
| RMP123-giro-repetido | Contar cada giro de 90° (y volteo) como posición nueva aunque la ficha quede igual | conteo con fichas simétricas (I3, T4, U5) |
| RMP124-caja-completa | Contar solo donde entra el rectángulo que encierra a la ficha, sin ver que entra también donde falta una casilla de ese rectángulo | conteo con fichas con huecos en su caja |
| RMP125-dividir-todo | Dividir las casillas de todo el tablero (con las tapadas) entre las de la ficha | UNMSM 2025-I p. 23 (49 ÷ 5 = 9) |
| RMP126-circulo-completo | Al rectángulo que encierra la figura restarle un círculo completo | UNMSM 2025-I p. 30 (restar círculos completos) |
| RMP127-sumar-sin-restar | Sumar la media luna de arriba sin quitar los dos huecos de abajo | UNMSM 2025-I p. 30 |
| RMP128-olvidar-la-luna | Quitar los dos huecos y olvidar la media luna que los rellena | UNMSM 2025-I p. 30 |
| RMP129-toda-la-caja | Tomar todo el rectángulo que encierra la figura | UNMSM 2025-I p. 30 |

Se reutilizan RMP63-sin-tapadas, RMP69-dividir, RMP69-redondeo y RMP2-voraz en el tablero de fichas de 5.

## Planteo: latas, fichas de dos caras, cometa y vasos (`rm-planteo`, cierre-100, 12 nov 2026)


| Código | Sufijos (error) | Trampa de la que sale |
|---|---|---|
| RMP130 | una-por-lata (un golpe por lata gris); solo-grises (no golpear latas sin pintar que derriban varias grises); solo-la-de-encima (la caída arrastra solo a la lata justo encima); por-filas (un golpe por fila con grises); uno-de-mas | UNMSM 2026-I (4 oct 2025, áreas D/E) p. 22: pirámide de latas, golpes mínimos |
| RMP131 | lata-doble-olvidada (ignorar la lata que faltó en las dos pirámides y se deduce con el puntaje); copiar-a-arturo (dar el puntaje de Arturo); union (sumar las caídas de ambos); comun-dos-veces | UNMSM 2026-I (11 oct 2025, área A) p. 28: dos pirámides numeradas que se completan |
| RMP132 | sumar-las-vistas (sumar los números pedidos en vez de sus opuestos); como-dado (opuestas suman siempre lo mismo); misma-tirada (opuesto = otro número del mismo lanzamiento); solo-dos-lanzamientos (pareja que sirve con dos tiradas y la tercera descarta) | UNMSM 2023-I p. 25: tres fichas de dos caras |
| RMP133 | solo-diagonales; medios-como-diagonales (cada pieza de puntos medios = una diagonal); dos-medias (solo dos de las cuatro piezas); todas-iguales; y, en la variante inversa, sin-duplicar, mitad-sin-restar, triple, otra-diagonal-mas-medias | UNMSM 2021 (4 sep 2021) p. 23: listón de una cometa |
| RMP134 | solo-alineadas (sin intercalar); desfase-sin-perder (todas las filas intercaladas con n vasos); dividir-areas (área bandeja ÷ área circular); cuadrados (área bandeja ÷ d²) | UNMSM 2021 (4 sep 2021) p. 25: vasos en una bandeja |

## Relojes con retraso y jornada; diagramas con impresos y bucles (`rm-relojes`, `rm-diagramas-flujo`, cierre-100, 12 nov 2026)

Todos en hipótesis (sin dato publicado). Columnas: código · id en el generador · error · de qué trampa sale.

| Código | Id en el generador | Error | Trampa de la pregunta oficial |
| --- | --- | --- | --- |
| RMP100 | RMP100-sin-retraso | Dar la hora en que empezó el examen y olvidar sumar el retraso (rm-relojes, tipo «retraso») | UNMSM 2019-II (10 mar 2019) p. 31: «olvidar sumar el retraso al inicio» |
| RMP101 | RMP101-razon-invertida | Tomar el tiempo de antes como q veces el de después (leer «la cuarta parte de» al revés) (rm-relojes, «retraso») | misma pregunta: la razón entre el tiempo transcurrido y el por transcurrir |
| RMP102 | RMP102-sin-duracion | Repartir todo el intervalo entre las partes sin quitar la duración del examen (rm-relojes, «retraso») | misma pregunta: 5x + 105 = 240, no 5x = 240 |
| RMP103 | RMP103-retraso-restado | Restar el retraso en vez de sumarlo (rm-relojes, «retraso») | misma pregunta |
| RMP104 | RMP104-falta-del-dia | Dar las horas que faltan para que termine el día (24 − t) cuando se pregunta por la jornada (rm-relojes, «jornada») | UNMSM 2024-II (10 mar 2024) p. 18: «responder la hora y no lo que falta» (da 3 en vez de 2) |
| RMP105 | RMP105-ya-trabajadas | Dar las horas ya trabajadas (t − S) en vez de las que faltan (rm-relojes, «jornada») | misma pregunta |
| RMP106 | RMP106-cuenta-lo-no-impreso | Sumar también los valores que salen de la división, que no se imprimen (rm-diagramas-flujo, «impresos») | UNMSM 2023-I (10 dic 2022) p. 29: suma de lo impreso |
| RMP107 | RMP107-sin-sumar-cifras | Quedarse con la suma de lo impreso (3330) sin sumar sus cifras (rm-diagramas-flujo, «impresos») | misma pregunta: la respuesta es la suma de cifras de la suma |
| RMP108 | RMP108-sale-sin-probar | Salir del bucle sin probar la última condición: «Fin» apenas N pasa de T, o imprimir K sin ver si es múltiplo (rm-diagramas-flujo, «impresos» y «bucles») | UNMSM 2026-I (4 oct 2025) p. 24: «salir del bucle antes de cumplir la condición» (951 en vez de 1832) |
| RMP109 | RMP109-cuenta-el-ingreso | Contar como impreso el número que se ingresa (rm-diagramas-flujo, «impresos») | UNMSM 2023-I p. 29 |

## Ids con código viejo, usados por los tipos nuevos (no son códigos nuevos)

- rm-diagramas-flujo, «impresos» y «bucles»: RMP20-una-vuelta-menos, RMP20-una-vuelta-mas, RMP20-flecha-de-vuelta (la flecha de N ← pK + q vuelve a K ← N ÷ 2 en vez de a K ← N − c), RMP20-variable (restar al K de antes en vez de al N), RMP21-borde, RMP22-imprime-N.
- rm-rumbos, «moviles-tramos» y «direccion»: RMP41-desde-el-destino (la trampa de UNMSM 2024-I p. 25: dar el rumbo del regreso, visto desde la tía y no desde la casa), RMP41-RMP40-al-reves-y-eje, RMP41-suma-de-posiciones, RMP41-tramo-invertido (un tramo tomado en sentido contrario), RMP40-eje, RMP40-345-al-reves, RMP42-suma-recorridos, RMP42-resta-recorridos, RMP42-sin-restar-opuestas, RMP42-suma-tramos, RMP43-angulo-recto, AR5-dato-intermedio (distancia de A o de B al punto de partida).
- rm-relojes, «retraso» y «jornada»: AR5-hora-de-fin, AR5-la-hora, AR5-duracion-del-turno, RMP48-pasado-por-falta, RMP44-am-pm.

Nota: RMP41-tramo-invertido y RMP41-suma-de-posiciones son ids nuevos dentro de la familia RMP41 (invertir el sentido); la sesión principal decide si les da fila propia en el informe.

## Certezas con color, cumpleaños con «ya», cajas que se abren y balanzas con peso combinado (`rm-certezas`, `rm-balanzas`, `rm-deduccion`, cierre-100, 12 nov 2026)

| Código | Error | Trampa de la que sale | Generador |
| --- | --- | --- | --- |
| RMP90-un-color | En el peor caso solo salen todos los de un color y el siguiente sirve (N + 1); se olvidan los números sin pareja del otro color | UNMSM 2023-I #28 | rm-certezas pareja-color |
| RMP91-una-copia | Contar como si hubiera un solo bolo de cada número (ignora la copia del otro color) | UNMSM 2023-I #28 | rm-certezas pareja-color |
| RMP92-sin-restar | Calcular el total de personas para el palomar y no restar las que ya hay | UNMSM 2024-II #21 | rm-certezas cumpleanos con ya |
| RMP93-sin-bisiesto-ya | Usar 365 fechas (olvidar el 29 de febrero) en el «cuántos más» | UNMSM 2024-II #21 | rm-certezas cumpleanos con ya |
| RMP94-sin-deducir-ultima | Abrir también la última caja rotulada «amarillo» (r + 1), sin deducirla | UNMSM 2025-II #30 | rm-certezas cajas-abrir |
| RMP95-deduce-de-mas | Creer que se deducen dos cajas a la vez (r − 1) | UNMSM 2025-II #30 | rm-certezas cajas-abrir |
| RMP96-una-por-color | Contar una caja por cada color distinto (c) | UNMSM 2025-II #30 | rm-certezas cajas-abrir |
| RMP97-casi-todas | Abrir casi todas las cajas (n − 1), sin ver que las de rótulo de color ya se saben | UNMSM 2025-II #30 | rm-certezas cajas-abrir |
| RMP98-sin-la-tercera | Resolver solo con las dos balanzas en equilibrio y tomar uno de los pesos que las cumplen, sin usar la desequilibrada | UNMSM 2024-I #20 | rm-balanzas combinado |
| RMP99-borde | Tomar el borde de la desigualdad de la balanza desequilibrada como igualdad | UNMSM 2024-I #20 | rm-balanzas combinado |

## Ids que cuelgan de códigos que ya existían (sin código nuevo)
- rm-balanzas combinado: RMP38-otra-combinacion (falta contar una figura pedida), RMP38-una-sola (cada figura una vez), RMP38-suma-pesas (suma las pesas de las balanzas). Son variantes del RMP38 (plantear mal las balanzas).
- rm-deduccion puntajes: RMP72-pista-sin-revisar (reparto o puntaje que sale al ignorar una pista), RMP72-dado-cruzado (puntaje de una persona con el dado de otra), RMP2-sin-maximizar (puntaje posible que no es el mayor). Variantes de RMP72 y RMP2.
- rm-certezas: RM6-favorable, RMP34-sin-mas-uno, RMP34-mas-uno reutilizados en los tipos nuevos.

## Bocas del tubo, lecturas dobles y en malla, tablero de triángulos y alambre (`rm-movimientos`, `rm-lectura-palabras`, `rm-cortes`, cierre-100, 12 nov 2026)

| Código | Error | Trampa de la que sale | Generador |
| --- | --- | --- | --- |
| RMP110 (`-fuera-de-lugar`) | Contar una operación por cada bolo que no está en su lugar; no ve que al subir un bolo a P los demás bajan un lugar. | rm-movimientos, bolos con bocas laterales (UNMSM 2024-I p. 26, 2025-II p. 21) | rm-movimientos, tipo `bocas` |
| RMP111 (`-bocas-libres`) | Suponer que se puede sacar el bolo de cualquier lugar, no solo del que está a la altura de una boca. | ídem (ignorar qué hace la boca) | rm-movimientos, `bocas` |
| RMP112 (`-sacar-e-introducir`) | Contar por separado sacar el bolo y meterlo por P (2n en vez de n). | ídem | rm-movimientos, `bocas` |
| RMP113 (`-un-caso`) | Leer una palabra que empieza con dos letras iguales solo con la primera L arriba y la segunda en la fila de abajo, y olvidar el comienzo con las dos L en la misma fila (vecinas horizontales). | rm-lectura-palabras, arreglo triangular con L repetida (UNMSM 2024-I p. 28) | rm-lectura-palabras, `doble` |
| RMP114 (`-una-L`) | Tratar el arreglo como un triángulo común con una sola L arriba (la mitad del caso anterior). | ídem | rm-lectura-palabras, `doble` |
| RMP115 (`-sin-volver`) | Contar solo las lecturas que no repiten casilla; olvidar que «ida y vuelta» por la misma letra cuenta. | rm-lectura-palabras, mallas LODO (UNMSM 2025-II p. 29) | rm-lectura-palabras, `malla` |
| RMP116 (`-una-salida`) | Contar las lecturas que salen de una letra inicial y multiplicarlas por el número de letras iniciales (las vecindades de borde y de centro difieren). | ídem | rm-lectura-palabras, `malla` |
| RMP117 (`-mitad`) | Pensar que cada corte separa solo dos triángulos (N ÷ 2), sin ver que lo apilado se corta junto. | rm-cortes, tablero hexagonal de triángulos con sierra corta (UNMSM 2024-II p. 23) | rm-cortes, `tablero` |
| RMP118 (`-una-sola-recta`) | Creer que todos los puntos de soldadura se pueden alinear en una sola recta desde el principio; la estructura está rígida hasta que se sueltan trozos. | rm-cortes, estructura de alambre (UNMSM 2027-I p. 25) | rm-cortes, `alambre` |
| RMP119 (`-de-a-dos`) | Pensar que cada corte atiende solo dos puntos (nodos ÷ 2), sin ver que trozos sueltos se alinean de a varios. | ídem | rm-cortes, `alambre` |

Códigos ya existentes que reutilizan los tipos nuevos (no se crean):
- RMP1-estados (n + 1), RMP2-todos-menos-uno (subir todos los bolos menos el de abajo), RMP45-vuelta-doble (lecturas que vuelven, contadas dos veces), RMP82-casillas, RMP83-suma-opciones, RMP84-solo-abajo (solo las lecturas que bajan).
- RMP35-pieza-por-pieza (N − 1 cortes), RMP35-por-lineas (tablero: cada línea en tramos de la sierra, sin apilar), RMP35-sin-reacomodar y RMP35-punto-por-punto (alambre), RMP36-log-abajo, RMP36-ignora-sierra (tablero: como si la sierra cortara cualquier largo).

## Ordenamiento de información (teoría de la unidad, etapa 5, 19 nov 2026)

Códigos nuevos de `contenido/teoria/razonamiento-matematico/ordenamiento-de-informacion.js` (propuesta:
`docs/etapa5/propuesta-razonamiento-matematico.md`, §7). Todos son **hipótesis**: salen de las trampas de los
solucionarios de San Marcos y de la matriz del curso, sin dato de alumnos. La idea 1 («Ordenar en una fila») usa RMP88,
RMP89 y RMP140, además de RMP63, RMP72, RMP77 y RMP78; RMP141 entra con la idea 3, RMP143 con la 4 y RMP142 con la 6
(fase 3, 19 nov). Reemplazan a los RMT-ORD-1 a 10 de la teoría vieja, que no estaban en ningún informe. Reutilizan
códigos existentes: RMP1 (la diferencia de pisos, puestos o sillas tomada por los lugares de en medio), RMP61 (el extremo
de la cadena en vez del k-ésimo) y RMP64 (contar desde el otro extremo o dar vuelta una comparación). El generador
`plantillas/rm-ordenamiento/` y los ítems rm-20 y rm-21 de la reserva de la prueba del curso usan los mismos códigos con
un sufijo (RMP1-salto, RMP64-reves, RMP64-el-otro, RMP140-lado, RMP141-empate, RMP142-frente, RMP72-pista, RMP63-dos,
RMP77-posible, RMP78-nada).

| Código | Error | Trampa de origen |
| --- | --- | --- |
| RMP88 | Leer «a la izquierda de», «antes de» o «más arriba que» como «inmediatamente»: pegar lo que la pista solo ordena | variante «inmediata» de `orden-informacion`; matriz del curso («confundir orden relativo con posiciones consecutivas») |
| RMP89 | Leer «junto a» o «entre» con un lado fijo: ordenar lo que la pista solo pega | nueva |
| RMP140 | Tomar la izquierda o la derecha del dibujo por la de la persona (en la mesa redonda, o de quien habla de frente) | rm-a #10 |
| RMP141 | Leer «no es mayor que» como «es menor que»: olvidar el empate | UNMSM 2020-I p. 30 |
| RMP142 | En una mesa con lados, tomar por «frente» la media vuelta, la silla del mismo lado o la de la esquina | RMT-ORD-9 y 10 de la teoría vieja |
| RMP143 | En dos sumas iguales, llevar la comparación en el mismo sentido al otro par | UNMSM 2021 p. 29 |

## Verdades y mentiras (teoría de la unidad y `rm-verdades`, etapa 6, 19 nov 2026)

Códigos nuevos de `contenido/teoria/razonamiento-matematico/verdades-y-mentiras.js` y de `plantillas/rm-verdades/`
(propuesta: `docs/etapa6/propuesta-razonamiento-matematico.md`, §7). Todos son **hipótesis**: salen de las trampas de los
solucionarios de San Marcos (26 preguntas de la unidad en `docs/datos/admision-unmsm.csv`) y de la matriz del curso, sin
dato de alumnos. Reemplazan a los RMT-VYM-1 a 7 de la teoría vieja (1 y 5 → RMP72; 2 y 4 → RMP78; 3 → RMP148; 6 → RMP146;
7 → RMP77). Reutilizan RMP49 (creerle a quien miente), RMP72, RMP77 y RMP78. El generador y los ítems rm-22 y rm-23 de la
reserva de la prueba del curso los usan con un sufijo (RMP72-choca, RMP49-cree, RMP146-ninguno, RMP147-borde, RMP148-par,
RMP149-fuera, RMP150-una, RMP151-cuenta).

| Código | Error | Trampa de origen |
| --- | --- | --- |
| RMP144 | Creerle a una frase que cualquiera diría («Yo digo la verdad»), o creer que si todos coinciden, todos dicen la verdad | matriz del curso («premiar intuiciones sobre las personalidades») |
| RMP145 | Confundir «Yo digo la verdad» con «Yo miento»: creer que ninguna frase sobre uno mismo se puede decir | nueva |
| RMP146 | Negar «todos» con «ninguno» (o «ninguno» con «todos»): cambiar una sola palabra | matriz («negar una proposición compuesta cambiando una sola palabra») |
| RMP147 | Negar «más de k» como «menos de k» y no como «k o menos» (lo mismo con «menos de») | rm-a #22 (UNMSM 2023-II p. 17 y 29) |
| RMP148 | No ver el par que se contradice, o tomar por contradictorias dos frases que solo son distintas («Fue Ana» y «Fue Beto») | «no partir de las dos afirmaciones que se contradicen» (6 preguntas) |
| RMP149 | Con «solo uno dice la verdad», creerle a quien está fuera del par | ídem |
| RMP150 | Con «una verdad y una mentira», creerle las dos frases a alguien, su primera frase, o negarle las dos | UNMSM 2026-I p. 29, al revés |
| RMP151 | Creerle a la frase sobre cuántos mienten sin contar a quien la dice | UNMSM 2024-II p. 19 («suponer que todos mienten sin ver que alguno debe ser veraz») |

## Certezas (teoría de la unidad y `rm-certezas` por idea, etapa 7, 19 nov 2026)

Códigos nuevos de `contenido/teoria/razonamiento-matematico/certezas.js` (propuesta:
`docs/etapa7/propuesta-razonamiento-matematico.md`, §7). Todos son **hipótesis**: salen de las trampas de los
solucionarios de San Marcos (30 preguntas de la unidad en `docs/datos/admision-unmsm.csv`) y de la teoría vieja, sin
dato de alumnos. Reemplazan a los RMT-CER-1 a 8 de la teoría vieja (1 → RMP30; 2 → RMP152; 3, 4 y 8 → RMP34; 5 → RMP153;
6 → RMP155; 7 → RMP154). Reutilizan RM6 (el caso con suerte), RMP30 a RMP34, RMP77, RMP78 y RMP92. Los ítems rm-24 y
rm-25 de la reserva de la prueba del curso usan RM6-favorable, RMP30-sin-pareja, RMP31-solo-el-mayor y RMP34-sin-mas-uno.

| Código | Error | Trampa de origen |
| --- | --- | --- |
| RMP152 | Sacar todo: asegura la meta, pero no es el mínimo | RMT-CER-2 de la teoría vieja |
| RMP153 | Pedir lo pedido en **cada** casillero (3 por mes: 36 alumnos) y no en alguno | RMT-CER-5 |
| RMP154 | Probar cada llave en todos los candados, también en los ya abiertos (10 × 10) | RMT-CER-7 |
| RMP155 | Usar «casilleros + 1» con cualquier meta (13 alumnos para que 3 cumplan el mismo mes) | RMT-CER-6; matriz del curso («el peor caso más uno es un argumento, no una fórmula») |

## Razonamiento inductivo (teoría de la unidad y `rm-induccion` por idea, etapa 8, 19 nov 2026)

Códigos nuevos de `contenido/teoria/razonamiento-matematico/razonamiento-inductivo.js` y de la práctica `rm-induccion`
(propuesta: `docs/etapa8/propuesta-razonamiento-matematico.md`, §7). Todos son **hipótesis**: salen de las trampas de los
solucionarios de San Marcos (26 preguntas de la unidad en `docs/datos/admision-unmsm.csv`) y de la teoría vieja, sin dato
de alumnos. Reemplazan a los RMT-IND-1 a 11 de la teoría vieja (1 → RMP160; 2 → RMP161; 3 → RMP162; 4 → RMP163; 5 → RMP170;
6 → RMP164; 7 → RMP163 y RMP169; 8 → RMP167; 9 → RMP168; 10 → RMP169; 11 → RMP166). Reutilizan RM2 (objeto entero, parcial),
RMP1, RMP26, RMP27 y RMP86. En la práctica van con un sufijo (RMP161-figura-siguiente, RMP27-una-de-mas…). Los ítems rm-26 y
rm-27 de la reserva de la prueba del curso usan RMP86-lineal, RMP166-lugar-al-cuadrado, RMP161-figura-siguiente,
RMP171-cociente y RMP27-una-de-mas.

| Código | Error | Trampa de origen |
| --- | --- | --- |
| RMP160 | Contar solo lo que agrega cada paso, sin lo que trae la primera figura (o contar los pasos y no las figuras) | RMT-IND-1 de la teoría vieja |
| RMP161 | Correr el lugar: dar la figura, la fila o el caso siguiente o el anterior | RMT-IND-2; rm-b («un término más o menos») |
| RMP162 | Tomar un patrón visto en unos casos como regla probada (o un caso que cumple como contraejemplo) | RMT-IND-3; matriz del curso («tomar una regularidad observada como demostración») |
| RMP163 | Seguir sumando lo que creció en el último paso | RMT-IND-4 |
| RMP164 | Usar otra regla que también encaja con los primeros términos, no la que fija el enunciado | RMT-IND-6; matriz («una sucesión finita admite muchas continuaciones») |
| RMP165 | Confundir «no está probada» con «es falsa» | nueva (teoría, idea 2) |
| RMP166 | Escribir mal el caso con su lugar: n × n en vez de n × (n + 1), o la mitad del total | RMT-IND-11; UNMSM 2026-II p. 26 («contar solo los cuadrados unitarios») |
| RMP167 | Olvidar lo que se resta o se divide al final de la cuenta del caso (el − 1 del último impar, el ÷ 2 del triángulo) | RMT-IND-8 |
| RMP168 | Empezar la fila donde no empieza (sumar los primeros impares, tomar el impar número n como el último de la fila n) | RMT-IND-9; UNMSM 2021 p. 17 («confundir el número de semana con el número de sumandos») |
| RMP169 | Quedarse con el primer caso: creer que siempre da lo mismo, o tomar el primero del ciclo | RMT-IND-10 |
| RMP170 | Contar una parte de las cifras del resultado (los nueves, sin el 8 y el 1), o contar las cifras en vez de sumarlas | nueva (cuentas largas) |
| RMP171 | Mirar el cociente y no el residuo al buscar un lugar en un ciclo | UNMSM 2024-II p. 25 («equivocar el residuo y tomar el bloque completo»), junto a RMP27 |

## Arreglos numéricos y cuadrados mágicos (teoría de la unidad y `rm-arreglos-ideas` por idea, etapa 9, 26 nov 2026)

Códigos nuevos de `contenido/teoria/razonamiento-matematico/arreglos-numericos.js` y de la práctica `rm-arreglos-ideas`
(propuesta: `docs/etapa9/propuesta-razonamiento-matematico.md`, §7). Todos son **hipótesis**: salen de las trampas de los
solucionarios de San Marcos (30 preguntas de la unidad en `docs/datos/admision-unmsm.csv`: «olvidar que la casilla común
se cuenta dos veces», «tratarlo como aditivo», «olvidar la paridad») y de la investigación de ChatGPT
(`docs/investigacion/etapa9/razonamiento-matematico.arreglos-numericos.md`, errores PAR, INV, CON, OPT y MUL, también
hipótesis). Reemplazan a los RMT-ARR-1 a 10 de la teoría vieja (1 → RMP186; 2 → RMP61; 3 → RMP187; 4 → RMP63; 5 → RMP184;
6 → RMP185; 8 → RMP180; 9 → RMP181; 10 → RMP181; el 7 salía de un redondeo y se fue). Reutilizan RMP1, RMP2, RMP61, RMP63
y RMP65. En la práctica van con un sufijo (RMP1-una-vez, RMP184-la-cota…).

| Código | Error | Trampa de origen |
| --- | --- | --- |
| RMP180 | Creer que un total par (o divisible) ya asegura el reparto | RMT-ARR-8; investigación (PAR) |
| RMP181 | Dar por bueno un reparto con un grupo mal sumado, o sin comprobar los demás | RMT-ARR-9 y 10; investigación (PAR) |
| RMP182 | Contar dos veces lo que no se comparte (las tarjetas del medio) | investigación (CON) |
| RMP183 | Responder lo que suma lo compartido (las esquinas, el centro) en vez de la suma de la línea | nueva |
| RMP184 | Tomar la cota (las esquinas más grandes) como respuesta aunque no dé entera o no se arme | RMT-ARR-5; investigación (OPT); UNMSM 2027-I p. 27 |
| RMP185 | Poner los mayores en cada línea a la vez, como si una tarjeta se pudiera usar dos veces | RMT-ARR-6; investigación (INV) |
| RMP186 | Poner el mayor (o el del medio de la lista) en la casilla compartida sin hacer la cuenta | RMT-ARR-1 |
| RMP187 | Creer que el centro del 3 × 3 no queda fijo («cualquiera», «falta información») | RMT-ARR-3 |
| RMP188 | Dividir entre las cuatro líneas que pasan por el centro | nueva |
| RMP189 | Usar los caminos de un muro más chico (1, 2, 2, 1 con cuatro abajo) | nueva |
| RMP190 | Suponer que cada fila del muro suma el doble de la de abajo | nueva |
| RMP191 | Hallar la opuesta sin el centro (S − a) o restando del centro | nueva |
| RMP192 | Repartir el total entre las tarjetas y no entre las filas | nueva |
| RMP193 | Olvidar el «÷ 2» de la suma de números seguidos | nueva |
| RMP194 | En el multiplicativo, el centro por sí mismo dos veces en vez de tres | investigación (MUL) |

## Actualización 1 dic 2026 (encargo 3, razonamiento matemático)

Fuente: `docs/investigacion/encargo-3/B-errores-razonamiento-matematico.md` (fichas BM01 a BM19). Regla usada: un código
sube a **parcial** cuando la ficha documenta el mismo razonamiento, aunque sea en otra población o con una transferencia
corta (la definición de `nucleo/predicciones.js`: estudio indirecto o una sola fuente). Ninguno llega a **documentado**:
ninguna ficha trae un porcentaje de ese error en esa tarea. Los porcentajes son de poblaciones extranjeras (salvo BM02) y
no se presentan como de postulantes peruanos; una respuesta elegida no se toma por concepción estable.

En los generadores, `fuente` apunta a este archivo (la prueba común de generadores exige que la fuente sea un archivo del
repositorio); el autor queda en un comentario junto a la constante. Los códigos `RMT-…` y `RME…` de la teoría no llevan
respaldo en el código: el que les toca queda anotado aquí.

| Código | Error | Fuente nueva (ficha) | Nivel | Población y porcentaje | Respaldo que quedó |
| --- | --- | --- | --- | --- | --- |
| `RM6` (ids `RM6-favorable`, `-a`, `-b`) | Contar con el caso de buena suerte y no con el peor caso | Méndez Olave y Guzmán Retamal (2016), *Bolema* 30 (BM10) | D-espejo; el paso al peor caso es transferencia | Chile, 8.º básico (13–14 años). Sin porcentaje | hipótesis → **parcial** en `rm-certezas` (también en `aritmetica-razonamiento-ideas-erroneas.md`). `RM6-no-se-sabe` no es ese error y sigue en hipótesis |
| `RMP162` | Tomar un patrón visto en unos casos como regla probada | Wason (1960), *QJEP* 12 (BM07) | D; tarea 2-4-6, no sucesiones de examen | Reino Unido, 29 universitarios; 6 de 29 dieron con la regla sin anunciar antes una equivocada (no es tasa de este error) | hipótesis → **parcial** (`rm-induccion` y teoría de razonamiento inductivo) |
| `RMP63` (solo el id `RMP63-sin-diagonal`) | Cumplir filas y columnas y olvidar las diagonales | Semanišinová y Trenkler (2006), *Discovering the Magic of Magic Squares* (BM06) | D-espejo; relato de aula con consigna abierta, conocimiento parcial | Eslovaquia, secundaria de 16–18 años; sin n ni porcentaje | id → **parcial** en `rm-arreglos`; el resto de `RMP63` sigue en hipótesis |
| `RMP20` (id `-una-vuelta-mas`) y `RMP21` (id `-borde`); en la teoría, `RMT-FLU-3` | Dar la vuelta que la condición del bucle ya excluye | Lister y otros (2004), ITiCSE-WGR (BM19) | D; código, no diagramas de flujo (transferencia de representación) | Universitarios de siete países, 556 con los doce ítems; sin porcentaje para el diagrama | hipótesis → **parcial** (`rm-diagramas-flujo`; `RMT-FLU-3` en la teoría). `RMP20-una-vuelta-menos` sigue en hipótesis |
| `RMP87` | Agregarle a la regla una explicación creíble que no dice | Evans, Barston y Pollard (1983), *Memory & Cognition* 11 (BM01) | D-espejo; sesgo de creencia en silogismos, aplicado a reglas condicionales | Reino Unido, universitarios; sin porcentaje trasladable | hipótesis → **parcial** (`rm-deduccion` y teoría de razonamiento deductivo) |
| `AR13` (id `AR13-mcd`); en la teoría, `RMT-FRE-5` | Usar el MCD para la primera coincidencia de ciclos | Lestari y Nahdataeni (2022) (BM11; es la BR19 de aritmética) | D | Indonesia, 59 alumnos de 7.º; el patrón sale de un caso entrevistado; sin porcentaje | `AR13-mcd` sigue **parcial** (cambia su fuente en `rm-relojes`); `RMT-FRE-5`, que es el mismo error, queda **parcial** |
| `RM1` | Invertir la comparación multiplicativa al simbolizar («4S = E») | Soneira, Bansilal y Govender (2021), *Pythagoras* 42 (BM15) | D | Sudáfrica (79) y España (211), futuros maestros | sigue **documentado** (aritmética); la ficha lo confirma. Lo usa la teoría de planteo de ecuaciones |
| `RMT-REL-1` (teoría) | Dejar el horario quieto sobre la hora | Earnest, Gonzales y Plant (2018), *Journal of Numerical Cognition* 4 (BM09) | D; la ficha estudia ubicar agujas, el ángulo es transferencia | EE. UU., 48 alumnos de 2.º y 4.º; sin porcentaje del error | hipótesis → **parcial** (solo teoría) |
| `RMT-MAX-1` (teoría) | Quedarse con un candidato que no cumple una condición | Wakhata y otros (2023) (BM13) | transferencia desde región factible en programación lineal | Uganda, 285 alumnos de grado 11 | hipótesis → **parcial** (solo teoría) |
| `RMT-TRA-14` (teoría) | Dar el área cuando se pide el borde | Minedu (2017), informe ECE 2016, 2.º de secundaria (BM02) | I (interpretación oficial), prerrequisito; el informe ve la dirección contraria (suma de lados por área) | Perú, 2.º de secundaria; sin porcentaje | hipótesis → **parcial** (solo teoría). Geometría lleva la misma ficha como BG12 (`GE4`) |
| `RME24` (teoría) | Tomar la simetría central por una reflexión en un eje | Moravcová y otros (2021) (BM16) | D | República Checa, escolares y universitarios; sin porcentaje conjunto | hipótesis → **parcial** (también en `razonamiento-espacial-ideas-erroneas.md`) |
| `RMP72` | Quedarse con una suposición sin buscar la frase que la contradice | Valiña y otros (1995) (BM04) | transferencia lejana: tarjetas de Wason, no acertijos de verdades y mentiras | España, 384 alumnos de COU | **sigue en hipótesis**: la tarea es otra |

**Contradicciones y avisos.**

- `RM6-no-se-sabe` («no se puede saber con una sola extracción», en las cajas con rótulos errados) cuelga de RM6, pero su
  razonamiento es el de `RMP78` (creer que no se deduce nada). No se cambió el id; queda en hipótesis.
- La prueba del curso (`catalogo/pruebas/razonamiento-matematico.json`) llama `AR7-horario-quieto` al horario quieto,
  como si fuera ilusión de linealidad. La ficha BM09 lo describe como otra estrategia (poner la aguja en el número). Lo
  natural es el código de la teoría (`RMT-REL-1`), con respaldo parcial. También `RM6-favorable` sigue en hipótesis en esa
  prueba. No se tocó el banco de la prueba (al cambiarlo hay que correr `npm run catalogo`, que escribe en `app/`): queda
  para quien integre.

**Errores documentados sin código todavía** (para que Gerson decida; no se agregaron opciones):

| Ficha | Error | Fuente y población | Dónde encajaría |
| --- | --- | --- | --- |
| BM03 | Declarar imposible un orden porque falla el primero que se imaginó | Jahn, Knauff y Johnson-Laird (2007): Alemania, 24 universitarios; el 64 % de los errores en problemas de reordenar fueron «no» falsos (porcentaje de errores, no de alumnos) | ordenamiento-de-informacion, idea 1 «Ordenar en una fila» (opción «las pistas se contradicen»); vecino de `RMP78`, que es otro error |
| BM05 | Tomar el norte por la parte de arriba de cualquier mapa | Schoon (1989): EE. UU., escolares de 5.º, 8.º y 11.º y adultos; sin porcentaje | traslados-y-puntos-cardinales, idea 1 «Lo caminado y dónde terminas» (un mapa girado) |
| BM08 | Imponerse una restricción que la consigna no pone (no mover el signo con las cerillas) | Knoblich y otros (1999): Alemania, 20 universitarios; sin porcentaje | juegos-recreativos, idea 3 «Cerillas y cuadrados de todo tamaño» (igualdades con cerillas) |
| BM12 | Propagar mal el giro de una polea por el avance de la cuerda | Hegarty y Sims (1994): EE. UU., 33 universitarios; sin porcentaje | ruedas-poleas-engranajes, idea 2 «La faja lleva el mismo borde»; vecino de `RME26`, que no sube porque la ficha excluye fajas cruzadas |
| BM14 | Juzgar el equilibrio solo por el peso, sin la distancia al apoyo | Siegler (1976): EE. UU., 120 escolares de 5 a 17 años; sin porcentaje agregado | cortes-y-pesadas, idea 3 «Pesas en los dos platillos», solo si se agrega una balanza de brazos distintos (las de la unidad son de brazos iguales) |
| BM17 | Leer en el sólido un ángulo medido en su desarrollo | Kondo y otros (2013): 28 alumnos de 7.º; sin porcentaje | rutas-y-visualizacion-espacial, idea 2 «Rutas por las aristas» o idea 3 «Dos vistas, varias pilas» |
| BM18 | Ubicar una barra sin respetar la escala del eje | Agencia de Calidad de la Educación, TIMSS 2015: Chile, 8.º básico; el 53 % de las respuestas incorrectas analizadas | tablas-graficos-y-suficiencia, idea 1 «La altura depende del eje» (hoy sus distractores son de aumento absoluto y porcentual); vecino de `eje-truncado-sobrante-dibujado` de la prueba y de `RVG1` de verbal |

Siguen sin evidencia específica (la ficha lo dice): parentescos, trazos eulerianos, orden circular, traslado de fichas,
dominó, dados, adelantos y atrasos, bisiestos, campanadas, mínimo de extracciones o pesadas, cortes, rodamiento, conteo de
rutas y suficiencia de datos.

### Mesa (1 dic, delegado): recodificado el horario quieto en la prueba del curso

En `catalogo/pruebas/razonamiento-matematico.json` (y en su verificador, `catalogo/pruebas/verificar.js`, ítem rm-09),
`AR7-horario-quieto` pasa a **`RMT-REL-1`**, el código de la teoría, con respaldo **parcial** (ficha BM09). El horario
quieto no es ilusión de linealidad. `RM6-favorable` sube de hipótesis a **parcial** (ficha BM10) y `RM2-objeto-entero` a
**parcial**. El banco que lee la app (`app/datos/`) se rehace con `npm run catalogo`.

## Mesa er-rehacer, razonamiento matemático (1 dic 2026): distractores con errores reales

Tarjeta `er-rehacer` del delegado de la mesa (`docs/etapa9/delegado-mesa.md`). Solo se cambiaron distractores; las
respuestas correctas y los enunciados quedan igual. Los porcentajes son de poblaciones extranjeras y no se presentan como
de postulantes peruanos.

| Código | Error | Fuente (ficha) | Nivel | Población y porcentaje | Respaldo | Dónde va |
| --- | --- | --- | --- | --- | --- | --- |
| RMP195 | Declarar que ningún orden cumple las pistas porque falló el primero que se armó, sin probar los demás | Jahn, Knauff y Johnson-Laird (2007), *Memory & Cognition* 35, experimento 1 (BM03) | D | Alemania, 24 universitarios de Tübingen; el 64 % de los **errores** en problemas de reordenar fueron «no» falsos (porcentaje de errores, no de alumnos) | **parcial** (una fuente, otra población y otra tarea: relaciones espaciales verbales, no filas de examen) | teoría de ordenamiento de información, idea 1, «Ahora tú» tipo 1 («¿Quién va en el puesto k?»): opción «Nadie: las pistas no caben juntas», en lugar de «Faltan datos» (`RMP78`, que sigue en los tipos 0 y 2 y en la predicción). No es `RMP78`: aquel cree que falta información; este cree que sobra una contradicción |
| `RME180` (código existente) | Creer que la faja abierta también invierte el sentido | Hegarty y Sims (1994), *Memory & Cognition* 22, experimento 1 (BM12) | D-espejo | EE. UU., 33 universitarios; sin porcentaje | hipótesis → **parcial** | teoría de ruedas, poleas y engranajes, idea 2, «Ahora tú» con faja abierta (antes llevaba `RME26`, que es el error contrario); generador `poleas-giros`, respaldo `parcial`. Detalle en `razonamiento-espacial-ideas-erroneas.md` |

**No encajaron** (no se forzó ninguna opción; quedan para Gerson):

- **BM18** (barra sin respetar la escala), `tablas-graficos-y-suficiencia`, idea 1: la predicción y el «Ahora tú» preguntan
  qué creció más en porcentaje o en cantidad, con los números escritos; nadie ubica ni lee una barra entre dos marcas del
  eje, así que no hay opción donde el error aparezca. Haría falta un ítem nuevo (leer o dibujar una barra en un eje que
  sube de diez en diez), que cambia el enunciado y pide visto bueno. La escena `tablas-graficos` tampoco lo pregunta.
- **BM08** (no mover el signo con las cerillas), `juegos-recreativos`, idea 3: la idea cuenta cerillas y cuadrados de una
  cuadrícula; no hay igualdades con cerillas en la teoría ni en los generadores de la unidad.
- **BM05** (el norte arriba en cualquier mapa), `traslados-y-puntos-cardinales`, idea 1: se pide una distancia, que no
  cambia con la orientación del mapa, y todas las figuras tienen el norte arriba. Haría falta un mapa girado.
- **BM17** (ángulo del sólido leído en el desarrollo), `rutas-y-visualizacion-espacial`: la unidad cuenta rutas y
  cubitos; ninguna pregunta mide un ángulo en un sólido o en su desarrollo.

## Mesa er-nuevas, razonamiento matemático (1 dic 2026): «Ahora tú» nuevos con errores reales

Tarjeta `er-nuevas` del delegado de la mesa (`docs/etapa9/delegado-mesa.md`), opción «solo los que no están ya en una
escena de práctica». BM18, BM05 y BM08 no estaban en ninguna escena ni generador de `plantillas/` (búsqueda por código
y por palabra clave). BM17 ya estaba cubierto (abajo). Se agregó un tipo más al «Ahora tú» generado de la idea que
enseña el concepto, sin predicción nueva y sin tocar la aprobada. Los porcentajes son de poblaciones extranjeras y no se presentan como de postulantes peruanos.

| Código | Error | Fuente (ficha) | Nivel | Población y porcentaje | Respaldo | Dónde va |
| --- | --- | --- | --- | --- | --- | --- |
| RMP196 | Leer o ubicar una barra sin respetar la escala del eje: contar cada espacio entre rayas como una unidad cuando los números del eje suben de 10 en 10 | Agencia de Calidad de la Educación, *Estudio preguntas abiertas Matemática TIMSS 2015*, ejemplo 13, pp. 86–90 (BM18) | I (análisis oficial de respuestas); la tarea original es dibujar la barra, aquí se lee (transferencia corta) | Chile, 8.º básico; el 53 % de las **respuestas incorrectas analizadas** fueron barras mal medidas entre dos marcas (no es el 53 % de los alumnos) | **parcial** (una fuente, otra población y la tarea inversa) | teoría de tablas, gráficos y suficiencia, idea 1 «La altura depende del eje», «Ahora tú» tipo 3 (semillas con s % 3 = 2): un gráfico de mayo y junio sin cifras, con números cada 10 y una raya cada 5; se pide el crecimiento en porcentaje. La opción del error lee junio en la raya como 10k + 1 en vez de 10k + 5. Las otras incorrectas llevan RMT-TAB-1 (el aumento en cajas tomado por porcentaje; el aumento dividido entre junio) |
| RMP197 | Tomar el norte por la parte de arriba de la hoja en un plano girado, aunque la flecha N apunte a otro lado | Schoon (1989), *Misconceptions in the Earth Sciences: A Cross-Age Study*, NARST, p. 14 impresa (BM05) | D; la ficha lo ve en un mapa centrado en la Antártida, aquí en un plano de cuadras girado | EE. UU., escolares de 5.º, 8.º y 11.º y adultos; sin porcentaje | **parcial** (una fuente, otra población, sin cifra) | teoría de traslados y puntos cardinales, idea 1 «Lo caminado y dónde terminas», «Ahora tú» tipo 3 (s % 3 = 2): el camino se dibuja en un plano cuya flecha N apunta a la derecha, abajo o a la izquierda, y se pregunta dónde termina. La opción del error lee arriba como norte y la derecha como este. Las otras llevan RMT-TRS-1 (no restar el tramo contrario) y RMT-TRS-2 (quedarse en el segundo tramo) |

**Ya cubierto:** **BM17** (ángulo del sólido leído en el desarrollo) está en la escena `plantillas/geometria-espacio`
(el ángulo entre dos diagonales de caras del cubo: la opción de 90° cita a Kondo y otros, 2013 y 2014, con respaldo
parcial). No se escribió nada. Además, las reglas de `rutas-y-visualizacion-espacial` cuentan rutas y cubitos y no dicen
cómo medir un ángulo en un sólido, así que tampoco habría encajado ahí.

**No encajó** (no se forzó ninguna opción):

- **BM08** (no mover el signo con las cerillas), `juegos-recreativos`, idea 3 «Cerillas y cuadrados de todo tamaño»: la
  regla cuenta cerillas y cuadrados de una cuadrícula de n × n. Una igualdad con cerillas, donde se movería el signo,
  no se responde con esa regla; haría falta una idea nueva (igualdades con cerillas), que pide visto bueno.

**Mesa (1 dic, er-nuevas-revisar): dos errores separados en el tipo 3 de RMP196.** En el «Ahora tú» de
`tablas-graficos-y-suficiencia`, idea 1, las opciones «cajas» y «final» llevaban las dos `RMT-TAB-1`. Ese código no
estaba en este catálogo; en la unidad (predicción de la idea 1, «La A: aumentó 50 cajas») nombra **comparar el aumento
absoluto en vez del porcentual** (respaldo: hipótesis). Se queda en «cajas» (el aumento en cajas tomado como
porcentaje). «Final» (dividir el aumento entre junio y no entre mayo) pasa a **AR3**, base equivocada, que en
`aritmetica-razonamiento-ideas-erroneas.md` ya incluye «variación porcentual con el valor final como base» (parcial).
El resto de la unidad no usaba `RMT-TAB-1` para la base final.

**Mesa (1 dic, ilave): el error al revés tiene código propio.** En el «Ahora tú» común de la idea 1 de
`tablas-graficos-y-suficiencia` (colegios A y B, pide porcentaje o número de alumnos), la opción incorrecta llevaba
siempre `RMT-TAB-1`, también cuando se pedía cantidad. Ningún código de este catálogo nombra ese error, así que se creó
uno de la teoría:

| Código | Error | Respaldo | Dónde va |
| --- | --- | --- | --- |
| `RMT-TAB-1` (teoría) | Comparar cantidad cuando se pide porcentaje: tomar el aumento absoluto por el porcentual | hipótesis | idea 1: predicción («La A: aumentó 50 cajas»), «cajas» del tipo 3 y el «Ahora tú» común cuando pide porcentaje |
| `RMT-TAB-11` (teoría, nuevo) | Comparar porcentajes cuando se pide cantidad: elegir el que creció más en porcentaje cuando la pregunta es cuántos sumó | hipótesis (espejo de `RMT-TAB-1`, sin dato de alumnos) | idea 1, «Ahora tú» común cuando pide número de alumnos |

## Planteo de ecuaciones (teoría de la unidad y `rm-planteo-ideas` por idea, etapa 10, 1 dic 2026)

Todos en hipótesis (sin dato publicado de cuántos alumnos cometen cada error). Que una trampa salga en un examen de San
Marcos dice que el examen la pone, no cuántos caen en ella: por eso esas filas también son hipótesis. La unidad usa además
RM3 (parcial) y RM4 (hipótesis), de `aritmetica-razonamiento-ideas-erroneas.md`; RM1 (documentado) no se usa, porque la
inversión al plantear es de la idea `planteo` de álgebra. Auditoría (1 dic): se agregó la columna «Respaldo» y los cuatro
códigos de «En el mundo». Reemplazan a los `RMT-PLA-1` a `RMT-PLA-10` de la teoría vieja de la unidad.
Propuesta: `docs/etapa10/propuesta-razonamiento-matematico.md`.

| Código | Error | Trampa de la que sale | Respaldo | Dónde va |
| --- | --- | --- | --- | --- |
| RMP200 | Tomar del total la fracción que el enunciado da «de lo que queda» (o «del resto») | UNMSM 2019-I p. 39 y 2027-I p. 25 | hipótesis (la trampa está en el examen; sin dato de cuántos caen) | idea 1 (Predice, «Ahora tú», «En el mundo») |
| RMP201 | Deshacer un solo paso de dos (solo el último o solo el primero) | huecos de fracciones sucesivas | hipótesis | idea 1 |
| RMP202 | En dos repartos, olvidar las bancas (mesas, botes) que sobran vacías, o sumar las x al pasarlas | UNMSM 2023-II p. 19 | hipótesis (la trampa está en el examen; sin dato de cuántos caen) | idea 2 |
| RMP203 | Contar una banca vacía como una persona | — | hipótesis | idea 2 |
| RMP204 | Dar otra cantidad del problema: las personas en vez de las bancas, el tiempo en vez de la distancia, la otra edad | — | hipótesis | ideas 2, 3, 5 y 6 |
| RMP205 | En edades, dar la diferencia (los años que pasan) en vez de la edad | UNMSM 2024-I p. 16 | hipótesis (la trampa está en el examen; sin dato de cuántos caen) | idea 3 |
| RMP206 | En edades, tomar el punto medio o la mitad de una edad | — | hipótesis | idea 3 |
| RMP207 | En trabajo, sumar o restar los tiempos en vez de lo que se hace por hora | — | hipótesis | idea 4 |
| RMP208 | En trabajo, promediar los tiempos | — | hipótesis | idea 4 |
| RMP209 | En trabajo, creer que juntos tardan lo mismo que el más rápido | — | hipótesis | idea 4 |
| RMP210 | Con el mismo camino, multiplicar la diferencia de tiempos por la diferencia de rapideces | (RM4, mismo origen) | hipótesis (como RM4) | idea 5 |
| RMP211 | Usar la rapidez media o la suma de rapideces en un solo camino | — | hipótesis | idea 5 |
| RMP212 | Dar la cantidad (o el precio) de la compra imaginada, o la otra raíz sin su signo | UNMSM 2023-I p. 26 | hipótesis (la trampa está en el examen; sin dato de cuántos caen) | idea 6 |
| RMP213 | Dar lo que se agregaría o el cambio de precio | — | hipótesis | idea 6 |
| RMP214 | Dar el precio por la cantidad (o al revés) | — | hipótesis | ideas 6 y «En el mundo» |
| RMP215 | Usar un dato en otro papel (los litros como fracción, el de adelante como si estuviera quieto) | — | hipótesis | ideas 1 y 5 |
| RMP216 | Mezclar los tiempos de una frase de edades (la edad futura como si fuera la de hoy) | UNMSM 2024-I p. 16 | hipótesis (la trampa está en el examen; sin dato de cuántos caen) | idea 3 |
| RMP217 | Tomar «de lo que queda» una fracción que era del total (el espejo de RMP200) | — | hipótesis | idea 1 |
| `RMP-LUNA-12` (teoría, «En el mundo» de la idea 2) | Contar doce lunas por año, como los meses del calendario | — | hipótesis | idea 2, «En el mundo» |
| `RMP-LUNA-13` (teoría, «En el mundo» de la idea 2) | Contar trece lunas por año | — | hipótesis | idea 2, «En el mundo» |
| `RMP-BROOKS` (teoría, «En el mundo» de la idea 4) | Sumar lo que hace cada uno en una tarea que no se reparte (hornear, esperar) | — | hipótesis | idea 4, «En el mundo» |
| `RMP-PROM` (teoría, «En el mundo» de la idea 6) | Promediar los precios cuando se gasta lo mismo y se compran cantidades distintas | — | hipótesis | idea 6, «En el mundo» |

En la prueba del curso, rm-30 (fracción del resto) y rm-31 (dos que trabajan juntos) usan RMP200, RMP201, RMP207, RMP208
y RMP209.

## Máximos y mínimos (teoría de la unidad y `rm-extremos` por idea, etapa 11, 2 dic 2026)

Códigos nuevos de `contenido/teoria/razonamiento-matematico/maximos-y-minimos.js` y de la práctica `rm-extremos`
(propuesta: `docs/etapa11/propuesta-razonamiento-matematico.md`). Todos son **hipótesis**: salen de las trampas que
anotan los solucionarios de San Marcos de la unidad (25 preguntas en `docs/datos/admision-unmsm.csv`) y de la
investigación de ChatGPT (`docs/investigacion/etapa11/breve/razonamiento-matematico.maximos-y-minimos.md`, errores X-COT,
X-ENT, X-LAD y X-PER, también hipótesis). Que una trampa salga en un examen dice que el examen la pone, no cuántos caen.
Reemplazan a los `RMT-MAX-2` a `RMT-MAX-16` de la teoría vieja. Se usan además `RMT-MAX-1` (parcial, ficha BM13: un
candidato que cumple solo parte de las restricciones; aquí, contar solo los lugares y olvidar el límite de peso),
RMP2, RMP50, RMP51, RMP53 y RMP54 con el sentido de su fila. En la práctica van con un sufijo (RMP218-cota…).

| Código | Error | Trampa de origen | Respaldo |
| --- | --- | --- | --- |
| RMP218 | Dar por máximo o mínimo la cota de dividir (el peso total entre lo que aguanta, las casillas libres entre 2), aunque lo que se lleva no se parte o las piezas no encajan | UNMSM 2024-I p. 21, 2025-I p. 23, 2025-II p. 26 («dividir sin ver que las piezas no encajan»); X-COT | hipótesis |
| RMP219 | Tomar ganar como tener más de la mitad de los votos | nueva | hipótesis |
| RMP220 | Dividir el total entre las otras listas y olvidar a la ganadora | nueva | hipótesis |
| RMP221 | Elegir el cuadrado aunque las partes que suman lo fijo no sean los dos lados (pared, mallas de adentro, precios distintos) | rm-11 de la prueba del curso; X-PER | hipótesis |
| RMP222 | Alargar un lado para ganar área, o creer que una parte mayor da un producto mayor | X-LAD | hipótesis |
| RMP223 | Dar el cambio de precio (la subida o la rebaja) y no el precio | UNMSM 2022 p. 19 | hipótesis |
| RMP224 | Quedarse con lo que más crece (el precio que más vende, la rapidez de la pista vacía) y no con el producto | UNMSM 2027-I p. 30 | hipótesis |
| RMP225 | Tomar un solo cero de la recaudación, o el precio al que ya nadie compra | nueva | hipótesis |
| RMP226 | Contar casillas libres en vez de fichas | nueva | hipótesis |
| RMP227 | Tocar el río (o el espejo) en el punto medio entre los pies | RMT-MAX-14 | hipótesis |
| RMP228 | Ir derecho al río frente a un punto | RMT-MAX-15 | hipótesis |
| RMP229 | Repartir la distancia en la proporción al revés | nueva | hipótesis |
| RMP230 | Usar el perímetro entero como ancho más largo, o creer que con la suma fija el producto no cambia | X-PER | hipótesis |
| RMP231 | Medir la recta de A a B, que no toca el río | RMT-MAX-16 | hipótesis |
| RMP232 | Reflejar una sola vez cuando hay que tocar dos rectas | UNMSM 2025-I p. 25 | hipótesis |

## Cortes, pesadas y balanzas (teoría de la unidad y `rm-cortes-ideas` por idea, etapa 12, 3 dic 2026)

Códigos nuevos de `contenido/teoria/razonamiento-matematico/cortes-y-pesadas.js` y de la práctica `rm-cortes-ideas`
(propuesta: `docs/etapa12/propuesta-razonamiento-matematico.md`). Todos son **hipótesis**: salen de las trampas que
anotan los solucionarios de San Marcos de la unidad (47 preguntas del tema en `docs/datos/admision-unmsm.csv`) y de la
investigación de ChatGPT (`docs/investigacion/etapa12/breve/razonamiento-matematico.cortes-y-pesadas.md`, errores C-SUP,
C-EQU y C-INF, también hipótesis). Que una trampa salga en un examen dice que el examen la pone, no cuántos caen.
Reemplazan a los `RMT-COR-1` a `RMT-COR-12` de la teoría vieja. Se usan además RMP1, RMP2, RMP35, RMP36, RMP38, RMP39,
RMP117 y RMP204 con el sentido de su fila. En la práctica van con un sufijo (RMP235-de-a-pesa…).

| Código | Error | Trampa de origen | Respaldo |
| --- | --- | --- | --- |
| RMP233 | Tomar la pesa mayor como lo más que se mide | nueva | hipótesis |
| RMP234 | Tomar la pesa que seguiría en la serie (27 → 81) como el tope | nueva | hipótesis |
| RMP235 | Pesar lo pedido de a pesa, una y otra vez, sin repartir ni mirar lo que queda | UNMSM 2025-II, 2026-II, 2027-I («pesar lo pedido directamente») | hipótesis (la trampa está en el examen; sin dato de cuántos caen) |
| RMP236 | No contar lo que queda en el saco como una cantidad ya conocida (armarla con lo pesado) | ídem | hipótesis |
| RMP237 | Una pesada de menos: tratar N canicas como la potencia de 3 anterior | UNMSM 2021 p. 22 y 2023-II p. 18 («el mejor caso y no el peor») | hipótesis |
| RMP238 | Partir en mitades: contar dos resultados por pesada | C-INF | hipótesis |
| RMP239 | Pesar también lo que queda, que ya se conoce: una pesada de más | nueva | hipótesis |
| RMP240 | Una pesada (o una potencia de 3) de más | nueva | hipótesis |
| RMP241 | Contar acomodos de las pesas (3 a la k) en vez de pesos medibles | rm-13 de la prueba del curso | hipótesis |
| RMP242 | Restar con pesas que solo pueden ir al frente | nueva | hipótesis |
| RMP243 | Confundir los platillos: dar las pesas junto al saco o restarlas del saco | nueva | hipótesis |
| RMP244 | Contar una pesa por cifra (98 g: dos pesas) | UNMSM 2024-II p. 19 | hipótesis |
| RMP245 | Creer que una pesada da cualquier parte: una pesada de menos | nueva | hipótesis |
| RMP246 | Contar cuántas veces cabe lo pedido en el total como número de pesadas | nueva | hipótesis |
| RMP247 | Sumar en vez de multiplicar por los resultados de cada pesada (o usar tres resultados donde hay dos) | nueva | hipótesis |
| RMP248 | Revisar de una en una en vez de por grupos | nueva | hipótesis |
| RMP249 | Redondear el tercio hacia abajo o repartir disparejo en la primera pesada | nueva | hipótesis |

## Elementos recreativos (teoría de la unidad y `rm-recreativos-ideas` por idea, etapa 13, 3 dic 2026)

Códigos nuevos de `contenido/teoria/razonamiento-matematico/juegos-recreativos.js` y de la práctica
`rm-recreativos-ideas` (propuesta: `docs/etapa13/propuesta-razonamiento-matematico.md`). Todos son **hipótesis**: salen
de las trampas de dominó, dados y cerillas de los exámenes de San Marcos y de la investigación de la unidad
(`docs/investigacion/etapa13/razonamiento-matematico.juegos-recreativos.md`, también hipótesis). Se usan además RME10,
RME11 y RME12 de `docs/investigacion/razonamiento-espacial-ideas-erroneas.md` con el sentido de su fila. En la práctica
y en la prueba del curso van con un sufijo (RMP255-n-mas-uno…).

| Código | Error | Trampa de origen | Respaldo |
| --- | --- | --- | --- |
| RMP250 | Contar las fichas sin los dobles, o sin la fila del número más alto | nueva | hipótesis |
| RMP251 | Contar los dobles dos veces | nueva | hipótesis |
| RMP252 | Olvidar el doble del número pedido (o contar las dos mitades como fichas) | nueva | hipótesis |
| RMP253 | Agregar una ficha de más: el doble contado como dos, o fichas que no cumplen | nueva | hipótesis |
| RMP254 | Contar fichas con un número que pasa del tope del juego | nueva | hipótesis |
| RMP255 | Contar cada número n + 1 veces: olvidar que en su doble sale dos veces (o quitar los dobles) | rm-36 de la prueba del curso | hipótesis |
| RMP256 | Sumar cada número una sola vez | rm-36 de la prueba del curso | hipótesis |
| RMP257 | Sumar 1 a la resta del total menos lo visto | nueva | hipótesis |
| RMP258 | Dar el total del juego en vez de la ficha que falta | nueva | hipótesis |
| RMP259 | Dar la mitad de la ficha | nueva | hipótesis |
| RMP260 | Contar 7 por cada dado de la pila, también la cara de arriba, que se ve | rm-37 de la prueba del curso | hipótesis |
| RMP261 | Olvidar la cara tapada del dado de arriba (o dar la vecina de la resta) | rm-37 de la prueba del curso | hipótesis |
| RMP262 | Sumar la cara de arriba en vez de su opuesta | rm-37 de la prueba del curso | hipótesis |
| RMP263 | Dar 21 sin restar lo que se ve | nueva | hipótesis |
| RMP264 | Contar dos veces un par de caras opuestas | nueva | hipótesis |
| RMP265 | Dar el resto de dividir entre 7 en vez de restar de 7 por dado | nueva | hipótesis |
| RMP266 | Quitar solo la cara que toca la mesa (olvidar la pared o el contacto entre dados) | nueva | hipótesis |
| RMP267 | Contar 3 caras tapadas por dado en la fila, o tapar el 6 arriba al buscar el máximo | nueva | hipótesis |
| RMP268 | Contar 7 tapado por dado, como si cada uno tapara un par de opuestas | nueva | hipótesis |
| RMP269 | Dar lo tapado en vez de lo que queda a la vista | nueva | hipótesis |
| RMP270 | Contar a la vista solo la cara de arriba | nueva | hipótesis |
| RMP271 | Recorrer el ciclo del dado que rueda al revés | nueva | hipótesis |
| RMP272 | Contar un vuelco de más | nueva | hipótesis |
| RMP273 | Creer que el dado vuelve a empezar sin que el número de vuelcos sea múltiplo de 4 | nueva | hipótesis |
| RMP274 | Confundir la cara de arriba con la de abajo | nueva | hipótesis |
| RMP275 | Hacer solo los vuelcos al fondo, desde la posición inicial | nueva | hipótesis |
| RMP276 | Hacer solo los vuelcos a la derecha | nueva | hipótesis |
| RMP277 | Contar 4 cerillas por cuadradito, sin compartir las de adentro (o repetir una columna) | nueva | hipótesis |
| RMP278 | Contar solo los cuadraditos (u olvidar los grandes), o solo el contorno, o las esquinas | nueva | hipótesis |
| RMP279 | Quitar cerillas sin romper el cuadrado grande, o dejar un cuadradito entero | nueva | hipótesis |
