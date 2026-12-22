# Barrido del laboratorio de física (22 dic 2026)

Barrido ligero de las mesas de física que no entraron en la auditoría de las 52 piezas 3D. Son **115 mesas** en 23 unidades (las que muestran las hojas, incluidas las de «El juego: …», que no figuran en `mesas.tsv`). Se saltaron las cinco mesas de piezas ya auditadas (`fis-rectilineo-3d`, `fis-mruv-3d`, `fis-termo-3d`, `fis-ondas-em-3d`, `fis-foto-3d`); la mesa 2D nueva `pista-y-grafica-2d` sí entra, por pedido expreso. No se corrigió nada.

Rutas: las hojas están en `/tmp/claude-0/s/505738692566/scratchpad/barrido/fisica/<unidad>.png` (abajo, «hoja»); las capturas, en `/tmp/claude-0/s/505738692566/scratchpad/bar/<unidad>-<id>/` (abajo, «capturas»). Ninguna hoja faltó ni trajo «ERRORES»; ninguna captura dio errores de consola. No apareció «NaN» ni «undefined» en ninguna lectura.

Los números de las lecturas que se podían recalcular a mano se recalcularon (unas 80 mesas); salvo los dos redondeos que se anotan, cuadran.

## 1. Tabla

| unidad | mesa (id) | hoy | dimensión | motivo | problema de sentido | gravedad | qué miré |
|---|---|---|---|---|---|---|---|
| magnitudes-y-vectores | unidades | 2D | bien | tres reglas contra un poste: todo en un plano | ninguno a la vista | — | hoja + texto |
| magnitudes-y-vectores | areas-volumenes | 2D | bien | cuadrículas de área; el título promete volúmenes y solo hay área (no se ve si más abajo aparece un cubo) | el título dice «y volúmenes» y la figura solo cubre un piso | baja | hoja + texto |
| magnitudes-y-vectores | homogeneidad | 2D | bien | balanza de dimensiones, plana | ninguno a la vista | — | hoja + texto |
| vectores | juego-escalar-vector | 2D | bien | mapa visto desde arriba | ninguno a la vista | — | hoja + texto |
| vectores | flechas-espacio | 3D | bien | la tercera componente y A × B perpendicular solo se entienden girando | el rótulo «Ax» tapa la letra «x» del eje; la lectura escribe A y B con barra encima y la consigna con flecha | baja | hoja + texto + 3 capturas con giro |
| vectores | componentes | 2D | bien | componentes en el plano | el rótulo «A = 3,78» queda encima de la línea punteada y pegado a la flecha; mucha figura vacía | baja | hoja + texto |
| vectores | suma-libre | 2D | bien | suma en el plano | la figura ocupa un cuarto del lienzo; lo demás, vacío | baja | hoja + texto |
| vectores | productos-libre | 2D | bien | la sombra y el área viven en el plano (el vector A × B ya está en flechas-espacio) | figura chica y apretada arriba: las letras A y B quedan encima de sus flechas y del círculo que se arrastra | baja | hoja + texto |
| movimiento-rectilineo | juego-mru | 2D | bien | una recta | ninguno a la vista | — | hoja + texto |
| movimiento-rectilineo | pista-y-grafica-2d | 2D | bien | pista y gráfica x–t: plano puro | el rótulo de distancia («hasta el mercado: 120 m», «hasta el muelle: 120 m») queda debajo de su propio círculo en «Ida y vuelta» y «Bote»; el reto de «Alcance» sigue en pantalla en las otras cuatro situaciones; ver sección 3 | baja | hoja + texto + 6 capturas (5 situaciones y una con el reloj corrido) + prueba de la pieza |
| movimiento-rectilineo | encuentro-libre | 2D | bien | una recta | es la misma idea que «Buses de frente» de la mesa nueva, pero sin gráfica: quedó redundante y más pobre | baja | hoja + texto |
| mruv-y-caida-libre | pista-libre | 2D | bien | una recta | figura mínima: un carrito de 40 px y una regla; dos tercios del lienzo vacíos; la lectura dice «A los 0,1 s» con x de 0,14 s | baja | hoja + texto |
| mruv-y-caida-libre | ida-vuelta | 2D | bien | gráfica v–t | ninguno a la vista | — | hoja + texto |
| mruv-y-caida-libre | recta-vt | 2D | bien | gráfica v–t | solo la gráfica: no hay móvil que acelere al lado | baja | hoja + texto |
| movimiento-parabolico-y-circular | juego-un-reloj-dos-ejes | 2D | bien | tiro en un plano vertical | ninguno a la vista | — | hoja + texto |
| movimiento-parabolico-y-circular | juego-velocidad-en-vuelo | 2D | bien | igual | ninguno a la vista | — | hoja + texto |
| movimiento-parabolico-y-circular | dos-sombras-3d | 3D | debería ser 2D | el tiro vive en un plano vertical y sus dos «sombras» son las proyecciones sobre los ejes x e y: en 2D se ven las dos a la vez sin girar | escena casi vacía: una línea de piso, una pared gris, una bolita y las letras «x», «y», «vx», «vy» sin escala ni unidades; de frente no se distingue cuál sombra es cuál | media | hoja + texto + 3 capturas con giro |
| movimiento-parabolico-y-circular | tiro-libre | 2D | bien | trayectoria en el plano | ejes fijos de 50 m por 90 m: el tiro inicial (5 m de alto) queda aplastado contra el eje | baja | hoja + texto |
| movimiento-parabolico-y-circular | juego-ecuaciones-en-el-plano | 2D | bien | mapa desde arriba | ninguno a la vista | — | hoja + texto |
| movimiento-circular | rueda | 2D | bien | arco en el plano | rueda de 80 px en un lienzo de 300; «r = 2 m» pisa el radio | baja | hoja + texto |
| movimiento-circular | gira-3d | 3D | las dos | cada giro vive en un plano; el 3D solo deja ver que la rueda de la fortuna gira en vertical y el carrusel en horizontal. La unidad ya tiene el par 2D (rueda, giro) | «r = 8 m» queda detrás de los rayos de la rueda de la fortuna y casi no se lee | baja | hoja + texto + 3 capturas con giro |
| movimiento-circular | giro | 2D | bien | círculo en el plano | ninguno a la vista | — | hoja + texto |
| movimiento-circular | juego-mcuv | 2D | bien | ventilador visto de frente | ninguno a la vista | — | hoja + texto |
| movimiento-circular | juego-dos-aceleraciones | 2D | bien | carrusel desde arriba | un solo deslizador (el reloj); aT, ac y el caballo se pisan en el borde | baja | hoja + texto |
| estatica | juego-diagrama-y-parejas | 2D | bien | fuerzas en una recta | ninguno a la vista | — | hoja + texto |
| estatica | equilibrio-3d | 3D | las dos | los cinco montajes son de fuerzas coplanares; girar no enseña nada y por detrás la pared tapa la escalera. Vale como objeto; la unidad ya tiene par 2D | en «Escalera», el aviso «¡Resbala!» tapa media etiqueta «N 500 N»; en «Sube y baja», al abrir, las etiquetas de los dos pesos se pisan | baja | hoja + texto + 4 capturas con giro |
| estatica | nudo-libre | 2D | bien | nudo en un plano | las dos etiquetas «T = 18,75 N» chocan en el centro, sobre el nudo | baja | hoja + texto |
| estatica | caja-con-masa | 2D | bien | fuerzas en un plano | ninguno a la vista | — | hoja + texto |
| estatica | juego-resorte-proporcional | 2D | bien | resorte vertical | un solo deslizador | baja | hoja + texto |
| estatica | palanca-libre | 2D | bien | palanca en un plano | «30 N» y «20 N» caen sobre el rayado del piso | baja | hoja + texto |
| dinamica | fuerzas-3d | 3D | las dos | cajón, rampa, ascensor, polea y curling son problemas de un plano; el 3D da objeto, no idea | ninguno a la vista | — | hoja + texto + 3 capturas con giro |
| dinamica | juego-masa-y-peso | 2D | bien | balanza colgada | ninguno a la vista | — | hoja + texto |
| dinamica | bloque-libre | 2D | bien | plano | ninguno a la vista | — | hoja + texto |
| dinamica | ascensor-libre | 2D | bien | plano | ninguno a la vista | — | hoja + texto |
| dinamica | loma | 2D | bien | plano | un solo deslizador (v) | baja | hoja + texto |
| gravitacion | juego-cuadrado-inverso | 2D | bien | dos cuerpos en una recta | más ficha que mesa: dos esquemas fijos y cinco renglones de datos; la flecha de F casi no cambia de largo | baja | hoja + texto |
| gravitacion | juego-campo-gravitatorio | 2D | bien | igual | un deslizador y un número; el dibujo no cambia | baja | hoja + texto |
| gravitacion | juego-energia-gravitatoria | 2D | bien | igual | al abrir, las dos posiciones coinciden y la lectura no dice nada («coinciden y sus energías también») | baja | hoja + texto |
| gravitacion | cinco-orbitas | 3D | debería ser 2D | las órbitas son planas y la ley de áreas se juzga comparando sectores: la perspectiva los deforma, y de canto no se ven | en «Cometa Halley» la elipse queda como una raya, el Sol y el cometa son puntos, la etiqueta de v cae lejos de su flecha y, girada, la de F se corta en el borde derecho; la lectura dice «t = 9,6 de T = 27,3 días» (falta la unidad en t); el texto alternativo dice «de el Sol» | media | hoja + texto + 3 capturas con giro |
| gravitacion | orbita-plano-3d | 3D | bien | la inclinación del plano orbital solo existe en el espacio | la escena ocupa un tercio del lienzo; la letra g cae dentro del planeta oscuro y no se lee; el primer reto se cumple con un toque (elegir 2 R) | media | hoja + texto + 3 capturas con giro + código del reto |
| gravitacion | juego-escape | 2D | bien | lanzamiento radial | dos esquemas fijos con datos; «instantánea de salida»: no se ve irse ni volver a la sonda | baja | hoja + texto |
| trabajo-y-energia | cuerda-libre | 2D | bien | plano | ninguno a la vista | — | hoja + texto |
| trabajo-y-energia | empujon | 2D | bien | plano | ninguno a la vista | — | hoja + texto |
| trabajo-y-energia | juego-energia-potencial | 2D | bien | edificio de frente | «h = 0: vereda» pisa la ventana del primer piso | baja | hoja + texto |
| trabajo-y-energia | rampa | 2D | bien | plano | la rampa sale diminuta (un triángulo de 40 px) con «2 kg», «θ = 37°» y «h = 2 m» amontonados, y los valores de energía flotan lejos, arriba a la derecha | media | hoja + texto |
| trabajo-y-energia | juego-potencia-y-eficiencia | 2D | bien | plano | ninguno a la vista | — | hoja + texto |
| impulso-y-choques | juego-cantidad-movimiento | 2D | bien | una recta | más rótulos que dibujo; lenguaje de ficha («componente horizontal de velocidad; derecha positiva») | baja | hoja + texto |
| impulso-y-choques | impulso-paleta | 2D | bien | una recta | se llama «Paleta y pelota» y no hay paleta: dos pelotas y flechas; el texto alternativo dice «sin calcular el impulso» y la figura lo muestra calculado; un solo reto | baja | hoja + texto |
| impulso-y-choques | juego-conservacion | 2D | bien | una recta | el texto alternativo habla de incógnitas con signo de interrogación que la figura no tiene | baja | hoja + texto |
| impulso-y-choques | choques-acoplados | 2D | bien | una recta | un solo reto; «dibujo sin escala» | baja | hoja + texto |
| impulso-y-choques | juego-restitucion | 2D | bien | caída vertical | en una mesa sobre cuánto rebota, el dibujo va «sin escala»: la altura que se ve no es la que se lee | baja | hoja + texto |
| impulso-y-choques | centro-posiciones | 2D | bien | una recta | un solo reto | baja | hoja + texto |
| oscilaciones | juego-aceleracion-al-centro | 2D | bien | una recta | un solo deslizador | baja | hoja + texto |
| oscilaciones | resorte-vivo | 2D | bien | una recta | ninguno a la vista | — | hoja + texto |
| oscilaciones | juego-resorte-vertical | 2D | bien | vertical | ninguno a la vista | — | hoja + texto |
| oscilaciones | juego-graficas-mas | 2D | bien | rueda y sombra en un plano | ninguno a la vista | — | hoja + texto |
| oscilaciones | pendulo-libre | 2D | bien | plano | se llama «Péndulo en tres lugares» y no hay péndulo: solo la gráfica T–L; «Marte» y «Tierra» quedan tachados por las curvas | baja | hoja + texto |
| oscilaciones | juego-energia-mas | 2D | bien | una recta | un solo deslizador | baja | hoja + texto |
| ondas-mecanicas | cinco-ondas | 3D | bien | el estanque (frentes circulares) y el resorte ganan con volumen; la soga no lo necesita | en «Estanque», girado, la etiqueta de f queda detrás de «v = 1 m/s»; el texto alternativo dice «aumentadas 1 veces» | baja | hoja + texto + 3 capturas con giro |
| ondas-mecanicas | guitarra | 2D | bien | gráfica y–x | la etiqueta del control «tensión» va en minúscula, sin símbolo | baja | hoja + texto |
| ondas-mecanicas | cuerda-fija | 2D | bien | gráfica | ninguno a la vista | — | hoja + texto |
| ondas-mecanicas | parlantes | 2D | bien | gráfica β–r | el «1» de la curva de un parlante queda tachado por la curva; no hay parlantes dibujados | baja | hoja + texto |
| fluidos | juego-presion | 2D | bien | ladrillo en perspectiva fija, basta | un solo deslizador | baja | hoja + texto |
| fluidos | buzo-libre | 2D | bien | corte vertical | ninguno a la vista | — | hoja + texto |
| fluidos | juego-vasos-comunicantes | 2D | bien | corte vertical | «aceite» pisa la pared del tubo, A y B quedan tachadas por la línea de nivel y junto a «h = 4 cm» hay un trazo suelto | baja | hoja + texto |
| fluidos | juego-prensa-hidraulica | 2D | bien | corte vertical | «F₂ = 3 000 N» cae sobre el rayado del aceite | baja | hoja + texto |
| fluidos | bloque-libre | 2D | bien | corte vertical | ninguno a la vista | — | hoja + texto |
| fluidos | juego-bernoulli | 2D | bien | manguera de lado | la consigna habla del dedo que achica la salida y el dedo no se ve | baja | hoja + texto |
| temperatura-y-calor | juego-escalas | 2D | bien | termómetro | un solo deslizador | baja | hoja + texto |
| temperatura-y-calor | calor-en-marcha | 3D | debería ser 2D | lo que enseña es la meseta de T mientras entra Q, y eso se ve en una curva T–Q al lado de la olla, que hoy no existe; girar la olla no añade nada | el reto «pausa cuando entra calor pero el termómetro sigue en 0 °C» se da por logrado sin pausar: basta elegir «Hielo» y esperar (la condición solo mira la fase) | media | hoja + texto + 3 capturas con giro + código del reto |
| temperatura-y-calor | riel-libre | 2D | bien | de lado | ninguno a la vista | — | hoja + texto |
| temperatura-y-calor | mezcla-libre | 2D | bien | de lado | ninguno a la vista | — | hoja + texto |
| temperatura-y-calor | juego-transferencia | 2D | bien | corte de pared | ninguno a la vista | — | hoja + texto |
| termodinamica | gas-libre | 2D | bien | cilindro y diagrama P–V | cilindro y diagrama salen chicos (medio lienzo vacío) | baja | hoja + texto |
| termodinamica | juego-trabajo-area | 2D | bien | igual | igual: figura chica | baja | hoja + texto |
| termodinamica | ciclo-libre | 2D | bien | diagrama P–V | cuatro deslizadores y un rectángulo: no se ve el gas | baja | hoja + texto |
| electrostatica | juego-electrizacion | 2D | bien | plano | un solo deslizador; al abrir no pasa nada (0 frotadas) | baja | hoja + texto |
| electrostatica | cargas-espacio | 3D | bien | las líneas de campo llenan el espacio y la sonda las recorre | ninguno a la vista (el triángulo lleva +4, −4, +4 nC y la neta de 22,5 μN cuadra) | — | hoja + texto + 3 capturas con giro |
| electrostatica | coulomb-libre | 2D | bien | una recta | flechas de fuerza de 10 px: no se compara nada a ojo | baja | hoja + texto |
| electrostatica | juego-campo-potencial | 2D | bien | una recta | ninguno a la vista | — | hoja + texto |
| electrostatica | juego-serie-paralelo | 2D | bien | circuito | ninguno a la vista | — | hoja + texto |
| electrostatica | placas-libre | 2D | bien | corte | figura de 130 px en un lienzo de 300 | baja | hoja + texto |
| corriente-y-circuitos | juego-no-se-gasta | 2D | bien | circuito | ninguno a la vista | — | hoja + texto |
| corriente-y-circuitos | juego-ohm-resistividad | 2D | bien | circuito | ninguno a la vista | — | hoja + texto |
| corriente-y-circuitos | focos-libres | 2D | bien | circuito | ninguno a la vista | — | hoja + texto |
| corriente-y-circuitos | juego-fem-y-medidores | 2D | bien | circuito | ninguno a la vista | — | hoja + texto |
| corriente-y-circuitos | juego-kirchhoff | 2D | bien | circuito | ninguno a la vista | — | hoja + texto |
| magnetismo | juego-iman-brujula | 2D | bien | mesa desde arriba | no hay líneas de campo: solo el imán, la brújula y un número | baja | hoja + texto |
| magnetismo | juego-oersted | 2D | bien | la vista desde arriba es la convención del examen; el 3D ya está en mano-derecha-3d | figura mínima (dos círculos y una cota) | baja | hoja + texto |
| magnetismo | juego-espira-solenoide | 2D | bien | corte | ninguno a la vista | — | hoja + texto |
| magnetismo | mano-derecha-3d | 3D | bien | F perpendicular a v y a B: sin girar no se distingue si F entra o sale | ninguno a la vista (no comprobé el sentido de F: en una captura fija no se distingue) | — | hoja + texto + 3 capturas con giro |
| magnetismo | juego-orbita | 2D | bien | círculo en el plano perpendicular a B | ninguno a la vista | — | hoja + texto |
| magnetismo | dos-cables | 2D | bien | vista de punta, convención de examen | figura mínima; las dos «F» se juntan en el centro | baja | hoja + texto |
| induccion-electromagnetica | espira-sombra-3d | 3D | bien | la inclinación de la espira respecto del campo se entiende girando | girada, la letra Φ se desvanece casi del todo | baja | hoja + texto + 2 capturas (una con giro; la mesa no tiene opciones) |
| induccion-electromagnetica | espira-gira | 2D | bien | la espira de canto es la figura del examen; repite la idea de la 3D | ninguno a la vista | — | hoja + texto |
| induccion-electromagnetica | flujo-tiempo | 2D | bien | gráfica Φ–t | «ε = −50 V» y «ε = +50 V» quedan atravesadas por la propia gráfica | baja | hoja + texto |
| induccion-electromagnetica | barra-libre | 2D | bien | rieles desde arriba | «ℓ = 0,6 m» cae sobre el foco y las cruces del campo; «ε = 1,08 V» cae sobre los números de la regla | media | hoja + texto |
| induccion-electromagnetica | juego-generador | 2D | bien | gráfica ε–t | «ε ef = 155,6 V» queda debajo del círculo que se arrastra; la espira que gira no se dibuja | baja | hoja + texto |
| induccion-electromagnetica | juego-transformador | 2D | bien | esquema | ninguno a la vista | — | hoja + texto |
| ondas-electromagneticas | onda-3d | 3D | bien | E y B perpendiculares entre sí y al avance | las letras E y B flotan en el borde, lejos de sus flechas (de frente y girada) | baja | hoja + texto + 2 capturas (una con giro; la mesa no tiene opciones) |
| ondas-electromagneticas | onda-larga | 2D | bien | perspectiva fija; tiene su par 3D | «avance» queda pisado por la onda; «E» pegada al círculo | baja | hoja + texto |
| ondas-electromagneticas | juego-todas-a-c | 2D | bien | gráfica d–t | ninguno a la vista | — | hoja + texto |
| ondas-electromagneticas | regla-continua | 2D | bien | una recta | los nombres de las bandas se pisan («gamma ultravioleta» pegados, «visible» sobre «ultravioleta», «infrarrojo» sobre una marca) y el control se llama «log λ», con valores como −6,25, que un alumno de 5.º no lee | media | hoja + texto |
| ondas-electromagneticas | cambio-medio | 2D | bien | gráfica E–x | la lectura escribe «λ = 700 / 1,6 = 429 nm» mientras la figura dice n = 1,63: 700 / 1,6 da 437,5, así que la cuenta que se lee no cuadra; «λ₀ = 700 nm» pisa la onda | media | hoja + texto |
| optica-geometrica | frontera-libre | 2D | bien | plano de incidencia | ninguno a la vista | — | hoja + texto |
| optica-geometrica | juego-espejo-plano | 2D | bien | plano | «6 cm» queda sobre el círculo de la vela | baja | hoja + texto |
| optica-geometrica | banco-libre | 2D | bien | banco óptico de lado | «objeto», «F» e «imagen» quedan sobre rayos y círculos | baja | hoja + texto |
| optica-geometrica | fabricante | 2D | bien | corte de la lente | un rayo atraviesa «f = 25 cm» | baja | hoja + texto |
| fisica-moderna | dos-metales | 2D | bien | gráfica | ninguno a la vista | — | hoja + texto |
| fisica-moderna | lampara-libre | 2D | bien | esquema de lado | ninguno a la vista | — | hoja + texto |
| fisica-moderna | juego-fotones | 2D | bien | esquema | con el reloj corriendo la lectura dice «en 0,02 s: 1,34 × 10¹⁴», y 5,36 × 10¹⁵ por 0,02 da 1,07 × 10¹⁴ (el tiempo se muestra con dos decimales y la cuenta usa 0,025) | baja | hoja + texto + código de la lectura |
| fisica-moderna | horno-estrella | 2D | bien | gráfica | «visible» pegado a «I relativa»; «Sol» sobre su curva | baja | hoja + texto |
| fisica-moderna | juego-rayos-x-laser | 2D | bien | gráfica | solo la curva: no hay tubo ni electrones | baja | hoja + texto |
| fisica-moderna | juego-relatividad | 2D | bien | gráfica | solo la curva γ: no hay nave ni relojes, aunque el título habla de relojes | baja | hoja + texto |
| fisica-moderna | juego-incertidumbre | 2D | bien | gráfica | solo la curva: no se ve la región que se achica | baja | hoja + texto |

## 2. Listas

### Las que cambiaría de dimensión

1. **`dos-sombras-3d` (movimiento parabólico), 3D → 2D.** El tiro ocurre en un plano y las dos sombras son las proyecciones sobre x e y. En 2D se ven la trayectoria y las dos hileras de marcas a la vez, con ejes y unidades; hoy hay que girar para ver una u otra y la escena está casi vacía.
2. **`cinco-orbitas` (gravitación), 3D → 2D.** Las órbitas son planas y la ley de áreas pide comparar sectores: la perspectiva los deforma. Vista desde arriba, con la elipse de Halley bien encuadrada, se entiende mejor que con cualquier giro.
3. **`calor-en-marcha` (temperatura y calor), 3D → 2D.** Girar la olla no enseña; lo que falta es la curva T–Q dibujándose al lado, con su meseta.
4. **`equilibrio-3d`, `fuerzas-3d` y `gira-3d`: «las dos».** Son problemas de un plano bien dibujados como objetos; no urge cambiarlos y sus unidades ya tienen el par 2D. Si se rehacen con el molde 2D, no se pierde nada.

No encontré ninguna 2D que pida 3D: donde el volumen importa (A × B, la mano derecha, la espira inclinada, E y B) ya existe la mesa 3D al lado.

### Las que fallan en sentido (media; no encontré ninguna alta)

1. **`calor-en-marcha`**: el reto «pausa cuando…» se cumple solo. `/tmp/claude-0/s/505738692566/scratchpad/bar/temperatura-y-calor-calor-en-marcha/01-hielo-que-se-funde.png` («Lo lograste · 1 de 5» con T = 26,7 °C y sin haber pausado). Condición en `contenido/teoria/fisica/temperatura-y-calor.js`, línea 2321.
2. **`cambio-medio`**: «700 / 1,6 = 429 nm» con n = 1,63 en la figura. `/tmp/claude-0/s/505738692566/scratchpad/barrido/fisica/ondas-electromagneticas.png` (sexta mesa).
3. **`cinco-orbitas`**, caso Halley: ilegible y con etiqueta cortada. `/tmp/claude-0/s/505738692566/scratchpad/bar/gravitacion-cinco-orbitas/05-cometa-halley.png` y `05-cometa-halley-giro.png`.
4. **`dos-sombras-3d`**: escena vacía, sin escala. `/tmp/claude-0/s/505738692566/scratchpad/bar/movimiento-parabolico-y-circular-dos-sombras-3d/04-60.png` y `02-45-giro.png`.
5. **`orbita-plano-3d`**: escena diminuta y g ilegible dentro del planeta. `/tmp/claude-0/s/505738692566/scratchpad/bar/gravitacion-orbita-plano-3d/00-2-r.png`.
6. **`rampa`**: rampa diminuta con los rótulos amontonados. `/tmp/claude-0/s/505738692566/scratchpad/barrido/fisica/trabajo-y-energia.png` (cuarta mesa).
7. **`regla-continua`**: bandas pisadas y control «log λ». `/tmp/claude-0/s/505738692566/scratchpad/barrido/fisica/ondas-electromagneticas.png` (quinta mesa).
8. **`barra-libre`** (inducción): ℓ y ε pisadas. `/tmp/claude-0/s/505738692566/scratchpad/barrido/fisica/induccion-electromagnetica.png` (cuarta mesa).

Un patrón que se repite en casi todas las 2D de piezas viejas (`flechas`, `ejes`, `fis-estatica`, `fis-banco-optico`): **los rótulos caen encima de la línea o del círculo que nombran**. Suelto es pulido; junto, es lo primero que se nota.

### Las más pobres como interacción (candidatas al molde 2D)

1. **Gravitación, los cuatro «juegos»** (`juego-cuadrado-inverso`, `juego-campo-gravitatorio`, `juego-energia-gravitatoria`, `juego-escape`): dos esquemas fijos y una lista de datos; nada se mueve.
2. **Impulso y choques, las seis mesas**: mismo estilo de ficha, «dibujo sin escala», un solo reto en tres de ellas, lenguaje de solucionario.
3. **Física moderna, las tres gráficas solas** (`juego-relatividad`, `juego-incertidumbre`, `juego-rayos-x-laser`): un deslizador y una curva, sin el objeto del que hablan.
4. **`pendulo-libre`**: un péndulo sin péndulo.
5. **`pista-libre`** (MRUV) y **`recta-vt`**: son la mitad de lo que ya hace la mesa nueva de MRU (pista por un lado, gráfica por otro). Candidatas naturales a fundirse en una «pista y su gráfica» de MRUV.
6. **`rueda`**, **`coulomb-libre`**, **`dos-cables`**, **`juego-oersted`**, **`suma-libre`**, **`productos-libre`**: figura de 80 a 130 px en un lienzo de 300; lo demás, vacío.
7. **`encuentro-libre`**: quedó superada por «Buses de frente» de la mesa nueva.

## 3. «La pista y su gráfica» (`pista-y-grafica-2d`): qué le falta para ser el 2D bello y muy interactivo

Lo que ya tiene, y es bastante: pista y gráfica en la misma figura, tres cosas que se arrastran (la pendiente, la distancia y el reloj), cinco situaciones, seis retos, rótulo de distancia que cambia de nombre según el caso («separación», «ventaja», «túnel»), números correctos en las cinco situaciones y el encuentro anunciado solo cuando ocurre. Es la mejor mesa 2D de física. Aun así, hoy es **correcta y ordenada, no bella**. Lo que le falta, de más a menos importante:

1. **La pista y la gráfica no están amarradas a la vista.** En la pista, x corre de izquierda a derecha; en la gráfica, x sube. El alumno tiene que girar la cabeza 90° para unir el bus con su punto, y la única ayuda son dos triangulitos de 5 px en el eje. La versión 3D lo resuelve porque la gráfica nace de la pista; aquí falta el equivalente: o la pista en vertical pegada al eje x de la gráfica, o una guía que baje del vehículo y doble hasta su punto.
2. **No se sabe qué recta es de quién.** Las dos rectas son violetas (una continua, otra punteada) y los buses son blanco y amarillo. La regla 4 del proyecto pide un color por variable; aquí falta además una marca por móvil (el color del bus en su recta, o un bus chiquito en la punta de cada recta).
3. **La gráfica usa poco su espacio.** En «Buses de frente» todo pasa en el tercio inferior (el eje llega a 240 m y a 30 s, y el encuentro es a 6,7 s y 67 m). Los ejes deberían ajustarse a la situación o dejar acercar.
4. **El escenario es una tira de 60 px.** Vehículos de 40 px, sin ruedas que giren, sin huella en la pista más que unos puntos, cerros planos. Para «bello» falta darle a la pista la mitad del alto que hoy tiene la gráfica, y vida: ruedas, estela, el túnel que oscurece al tren, el agua que se mueve.
5. **El momento clave no se celebra.** Cuando se encuentran o se alcanzan, aparece un texto; no hay pausa breve, ni destello en el cruce de las rectas, ni las coordenadas del cruce proyectadas a los ejes. Ese instante es toda la idea 4 de la unidad.
6. **Falta tocar la pista.** Se arrastran círculos en la gráfica y en la cota, pero no los vehículos. Lo natural en el celular es agarrar el bus y moverlo, y ver correr el punto en la gráfica (y al revés).
7. **Los retos no siguen a la situación.** En las cinco situaciones se lee el mismo reto de «Alcance»; debería ofrecer primero el de la situación elegida.
8. **Dos rótulos pisados**: «hasta el mercado: 120 m» y «hasta el muelle: 120 m» quedan debajo de su círculo (`/tmp/claude-0/s/505738692566/scratchpad/bar/movimiento-rectilineo-pista-y-grafica-2d/03-ida-y-vuelta.png` y `04-bote-en-el-ri-o.png`).
9. **«Bote en el río»**: el control dice «Velocidad 10 m/s» y la recta sube a 12 m/s (10 del bote más 2 de la corriente). Es correcto y es justo la idea de velocidad relativa, pero en ningún lado se ve la suma 10 + 2 = 12: se pierde lo que el caso venía a enseñar.

Con los puntos 1, 2 y 5 pasa de buena a muy buena; con el 4 y el 6 llega a lo que pide Gerson.

## 4. No miré

- Las cinco mesas de las piezas ya auditadas (`pista-y-grafica-3d`, `fotos-3d`, `energia-3d`, `onda-lugares-3d`, `foto-3d`).
- De cada mesa 2D solo vi la parte alta de la hoja (figura, lectura y comienzo del reto o de la leyenda): los controles los leí en el .txt, no en imagen. No moví ningún control de las 2D salvo en `pista-y-grafica-2d`.
- Tema oscuro: ninguna mesa.
- De las 3D abrí tres o cuatro capturas por mesa, no todas: no vi «Carrusel» ni «Bicicleta girada» (gira-3d); «Pescante» ni «Tablón» (equilibrio-3d); «Cajón» girado ni «Ascensor» (fuerzas-3d); «Estación Espacial», «Geoestacionario» ni «La Tierra y el Sol» (cinco-orbitas; sí leí sus lecturas); «Soga» y «Cuerda fija» (cinco-ondas); «Vaso caliente» (calor-en-marcha); «Dos cargas opuestas» ni «Placas» (cargas-espacio).
- No comprobé el sentido de F en `mano-derecha-3d` ni el de la corriente en `barra-libre`: en capturas fijas no se distingue.
- No recalculé: B del imán (`juego-iman-brujula`), los decibeles de `parlantes`, el campo de la sonda en `cargas-espacio` ni las curvas de `horno-estrella` y `juego-rayos-x-laser` más allá de su valor rotulado.
- No revisé si los demás retos de «pausa cuando…» (en `gira-3d`, `cinco-orbitas`, `onda-3d`) se cumplen sin pausar, como el de `calor-en-marcha`; en la captura de «Honda» el reto seguía sin cumplirse, así que ese al menos no.
- No leí pistas, leyendas completas ni los textos de «bien» de los retos.
