# Barrido del laboratorio: trigonometría (22 dic 2026)

Barrido ligero de las mesas del laboratorio de trigonometría que no usan las 52 piezas ya auditadas. Son **96 mesas** en 19 unidades (las hojas traen 102; se saltan 6: `giro-3d`, `posicion-3d`, `polares-3d`, `ondas-3d`, `triangulo-escondido-3d` y `pendiente-3d`). De las 96, 92 son 2D y 4 son 3D de tandas anteriores (`torre-campo`, `helice-sombra`, `torre-rumbos`, `cono-corte`).

- **(j)** marca los juegos de idea («El juego: …»), que `mesas.tsv` no lista. Su título es el de la idea, no el de la mesa.
- Hojas: `/tmp/claude-0/s/505738692566/scratchpad/barrido/trigonometria/<unidad>.png` y `.txt`. Para verlas a tamaño real las partí en tramos de tres mesas: `/tmp/claude-0/s/505738692566/scratchpad/bar/trig-hojas/<unidad>-<n>.png` (las rutas de abajo que dicen `trig-hojas/…` son de esa carpeta).
- Capturas de las 3D: `/tmp/claude-0/s/505738692566/scratchpad/bar/trig-<unidad>-<id>/`.
- «recálculo» quiere decir que rehice a mano el número de la lectura inicial con los valores de los controles. Todos los que rehice coinciden; no encontré ningún error de ciencia.
- Ninguna hoja trae «ERRORES», «NaN» ni «undefined», y las cuatro capturas con `capturar.js` salieron sin errores de consola.

## Tabla

| unidad | mesa (id) | hoy | dimensión | motivo | problema de sentido | gravedad | qué miré |
|---|---|---|---|---|---|---|---|
| angulo-trigonometrico | dos-giros | 2D | bien | un timón visto de frente: el giro vive en su plano | la lectura no entra en el ancho y se corta: «θ = 120° + (−210°) = −90°: 1/4 de vuel» | media | hoja + texto + recálculo |
| angulo-trigonometrico | juego-tres-sistemas (j) | 2D | bien | transportador de vuelta entera, plano | ninguno a la vista | — | hoja + texto |
| angulo-trigonometrico | juego-minutos-decimales (j) | 2D | bien | una regla de minutos bajo la lupa, es una recta | ninguno a la vista; interacción corta (dos deslizadores y una fracción) | baja | hoja + texto |
| angulo-trigonometrico | tres-escalas | 2D | bien | mismo transportador de dos escalas | ninguno a la vista | — | hoja + texto + recálculo |
| angulo-trigonometrico | arco-sale | 2D | bien | la rueda de frente: arco y radio en un plano | ninguno a la vista | — | hoja + texto + recálculo |
| angulo-trigonometrico | juego-formula-general (j) | 2D | bien | una calculadora con tres renglones; no hay nada espacial | la figura es una calculadora con teclas vacías: un deslizador y tres números; la lectura visible solo da S/9 y C/10 (R queda fuera del primer pantallazo) | baja | hoja + texto |
| angulos-en-posicion-normal | seis-razones | 2D | bien | plano cartesiano | ninguno a la vista | — | hoja + texto + recálculo |
| angulos-en-posicion-normal | mismo-lado | 2D | bien | plano cartesiano | ninguno a la vista | — | hoja + texto + recálculo |
| angulos-en-posicion-normal | juego-cuadrantales (j) | 2D | bien | veleta vista desde arriba: es el plano | al abrir, la marca de P tapa el rótulo «este» | baja | hoja + texto |
| angulos-en-posicion-normal | juego-giro-horario (j) | 2D | bien | reloj de frente | el minutero y P tapan el «4» del reloj, que es justo el número que nombra la lectura | baja | hoja + texto |
| angulos-en-posicion-normal | juego-coterminales-negativos (j) | 2D | bien | rueda de frente | ninguno a la vista | — | hoja + texto + recálculo |
| angulos-en-posicion-normal | giro-y-opuesto | 2D | bien | plano cartesiano | ninguno a la vista | — | hoja + texto + recálculo |
| arcos-compuestos | juego-seno-suma (j) | 2D | bien | rueda de la fortuna de frente | ninguno a la vista | — | hoja + texto + recálculo |
| arcos-compuestos | suma-diferencia | 2D | bien | rueda de frente | ninguno a la vista | — | hoja + texto + recálculo |
| arcos-compuestos | tangente-fina | 2D | bien | lámpara y pared vistas de lado: un plano | ninguno a la vista | — | hoja + texto + recálculo |
| arcos-compuestos | juego-tres-angulos (j) | 2D | bien | un banderín plano | ninguno a la vista; mesa corta: dos deslizadores y dos números iguales | baja | hoja + texto + recálculo |
| arcos-compuestos | ondas-libres | 2D | bien | el ropero gira sobre una arista: de lado es un rectángulo | el ropero es un rectángulo con una raya, cuesta reconocerlo; el arco del ángulo x casi no se ve a 10° y la «x» queda suelta dentro del mueble; «a sen x» y «b cos x» sin decir en la figura cuál es a y cuál b | baja | hoja + texto + recálculo |
| arcos-multiples | doble-y-mitad | 2D | bien | rueda de frente | ninguno a la vista | — | hoja + texto + recálculo |
| arcos-multiples | dos-lados | 2D | bien | rueda de frente | abre en x = 0°, donde los dos lados dan 0 y la figura casi no muestra nada (P sobre el eje) | baja | hoja + texto |
| arcos-multiples | juego-degradacion (j) | 2D | bien | rueda de frente | la lectura da dos números (0,06 y 0,94) sin decir qué los une (suman 1); se entiende solo con el texto de la idea | baja | hoja + texto + recálculo |
| areas-y-lineas-notables | lados-y-angulo | 2D | bien | triángulo plano | el rótulo «h = 5,2» queda pegado encima de la manija de B; el triángulo sale chico, con media figura vacía | baja | hoja + texto + recálculo |
| areas-y-lineas-notables | heron-sin-cierre | 2D | bien | triángulo plano | ninguno a la vista; el triángulo sale chico | baja | hoja + texto + recálculo |
| areas-y-lineas-notables | juego-area-y-radios (j) | 2D | bien | triángulo y circunferencias en el plano | «S = p · r = 21 · 4 ≈ 84» lleva «≈» y es exacto | baja | hoja + texto + recálculo |
| areas-y-lineas-notables | bisectriz-o-mediana | 2D | bien | triángulo plano | los rótulos «bisectriz» y «mediana» están corridos de sus pies (para no pisarse) y «D» queda pegado a «bisectriz»: no se sabe cuál punteada es cuál | baja | hoja + texto + recálculo (Stewart) |
| areas-y-lineas-notables | juego-area-cuadrilatero (j) | 2D | bien | cuadrilátero plano | ninguno a la vista; un deslizador y un número | baja | hoja + texto + recálculo |
| circunferencia-trigonometrica | numero-sin-tope | 2D | bien | la circunferencia en su plano | ninguno a la vista (texto alternativo: «1 vueltas») | baja | hoja + texto + recálculo |
| circunferencia-trigonometrica | seis-lineas | 2D | bien | circunferencia trigonométrica | ninguno a la vista | — | hoja + texto |
| circunferencia-trigonometrica | dos-arcos | 2D | bien | circunferencia trigonométrica | ninguno a la vista | — | hoja + texto + recálculo |
| circunferencia-trigonometrica | juego-areas-ct (j) | 2D | bien | ventana redonda de frente | ninguno a la vista; un deslizador | baja | hoja + texto |
| conicas | foco-y-directriz | 2D | bien | parábola en el plano cartesiano | la manija de F tapa el «1» del eje y el rótulo «P» queda dentro de la manija | baja | hoja + texto + recálculo |
| conicas | cuerda-libre | 2D | bien | elipse en el plano | los números del eje se meten entre los focos («−4 F₁ −2», «2 F₂ 4») | baja | hoja + texto + recálculo |
| conicas | juego-hiperbola (j) | 2D | bien | hipérbola en el plano | mismo amontonamiento de números del eje con F₁ y F₂ | baja | hoja + texto + recálculo |
| conicas | recta-y-parabola | 2D | bien | plano cartesiano | ninguno a la vista | — | hoja + texto + recálculo (Δ) |
| conicas | juego-rotacion-ecuacion-general (j) | 2D | bien | ejes girados en el plano | «15°» queda encima del eje x′ y el «1» del eje bajo la recta | baja | hoja + texto + recálculo (B′) |
| conicas | cono-corte | 3D | bien | las cónicas salen de cortar un cono con un plano: hay que girar para ver la inclinación del plano contra la generatriz | ninguno a la vista | — | hoja + texto + 2 capturas (frente y girada) |
| coordenadas-polares-y-complejos | radio-negativo | 2D | bien | plano polar | ninguno a la vista | — | hoja + texto + recálculo |
| coordenadas-polares-y-complejos | cuatro-cuadrantes | 2D | bien | plano complejo | el rótulo «|z| = 2,24» cae sobre el eje real negativo y tapa sus números: con la rayita del eje se lee «−|z| = 2,24»; «206,57°» queda sobre el arco (texto alternativo: «−2 + −1i») | media | hoja + texto + recálculo |
| coordenadas-polares-y-complejos | producto-cociente | 2D | bien | plano complejo | z y w salen cortas en un plano de −4 a 4: sus rótulos, las dos manijas y los números ±1 del eje se amontonan junto al origen; «w» casi no se lee | media | hoja + texto + recálculo |
| coordenadas-polares-y-complejos | juego-exponencial (j) | 2D | bien | plano complejo | «π/3» pegado a la flecha; mesa corta (r, θ y un número) | baja | hoja + texto |
| ecuaciones-trigonometricas | juego-cortes-recta (j) | 2D | bien | rueda de frente con una cinta | ninguno a la vista | — | hoja + texto |
| ecuaciones-trigonometricas | tres-funciones | 2D | bien | rueda de frente | abre en u = 1,2: «sin solución», con la recta fuera de la rueda; la primera vista es el caso vacío | baja | hoja + texto |
| ecuaciones-trigonometricas | juego-solucion-general (j) | 2D | bien | rueda y gráfica en el papel | la gráfica aprieta de −2π a 4π en media pantalla; el eje va en π y la lectura en grados (la leyenda lo aclara) | baja | hoja + texto |
| ecuaciones-trigonometricas | franja-libre | 2D | bien | gráfica en el papel | el eje va en π y la lectura y el control b en grados, sin puente a la vista | baja | hoja + texto + recálculo |
| ecuaciones-trigonometricas | juego-argumento (j) | 2D | bien | bicicleta de lado y gráfica | ninguno a la vista | — | hoja + texto |
| ecuaciones-trigonometricas | factor-fuera | 2D | bien | rueda de frente | ninguno a la vista | — | hoja + texto + recálculo |
| funciones-trigonometricas-inversas | juego-rama-arcoseno (j) | 2D | bien | rueda de frente | ninguno a la vista; la regla de alturas es muy angosta | baja | hoja + texto |
| funciones-trigonometricas-inversas | juego-tres-ramas (j) | 2D | bien | rueda de frente | ninguno a la vista | — | hoja + texto |
| funciones-trigonometricas-inversas | juego-arcotangente (j) | 2D | bien | lámpara vista desde arriba: un plano | el rótulo «30°» está lejos del arco que mide, junto a T | baja | hoja + texto |
| funciones-trigonometricas-inversas | cuatro-ramas | 2D | bien | rueda de frente | ninguno a la vista | — | hoja + texto + recálculo |
| funciones-trigonometricas-inversas | tres-reflejos | 2D | bien | gráfica y su reflejo en y = x | ninguno a la vista | — | hoja + texto + recálculo |
| funciones-trigonometricas-inversas | cancela-o-no | 2D | bien | rueda de frente | ninguno a la vista | — | hoja + texto + recálculo |
| funciones-trigonometricas | helice-sombra | 3D | bien | la hélice es circunferencia de frente y onda de costado: sin girar se pierde justo la idea | la pared no tiene ejes ni marcas: la «altura de P: 0» y el periodo se leen solo en el texto; la llave «T» es muy chica | baja | hoja + texto + 2 capturas (frente y girada) + recálculo |
| funciones-trigonometricas | onda-completa | 2D | bien | gráfica en el papel | ninguno a la vista | — | hoja + texto |
| funciones-trigonometricas | suma-de-ondas | 2D | bien | gráfica en el papel | ninguno a la vista | — | hoja + texto + recálculo |
| funciones-trigonometricas | cuatro-funciones | 2D | bien | gráfica en el papel | «sec(π/3) ≈ 2» lleva «≈» y es exacto | baja | hoja + texto |
| funciones-trigonometricas | juego-rango-tramo (j) | 2D | bien | rueda y gráfica | ninguno a la vista | — | hoja + texto |
| identidades-fundamentales | juego-pitagoricas (j) | 2D | bien | rueda de frente | ninguno a la vista | — | hoja + texto + recálculo |
| identidades-fundamentales | tres-triangulos | 2D | bien | lámpara entre dos paredes, vista de lado | a 50°, los rótulos «cot x», «sec x», «csc x», «P» y «Q» caen uno sobre otro en el centro de la figura: no se sabe qué tramo es cada uno | media | hoja + texto + recálculo |
| identidades-fundamentales | dos-miembros | 2D | bien | rueda de frente | abre en x = 0° con los dos lados en 1: la igualdad falsa (sen x + cos x = 1) parece cierta al abrir | baja | hoja + texto |
| identidades-fundamentales | juego-auxiliares (j) | 2D | bien | un vitral cuadrado: áreas en el plano | ninguno a la vista | — | hoja + texto + recálculo |
| longitud-de-arco-y-sector | arco-columpio | 2D | bien | el columpio se mece en un plano | «θ = 0,6 rad» queda encima del parante del columpio | baja | hoja + texto + recálculo |
| longitud-de-arco-y-sector | sector-completo | 2D | bien | abanico plano | ninguno a la vista | — | hoja + texto + recálculo |
| longitud-de-arco-y-sector | limpia-libre | 2D | bien | el vidrio es el plano | «h = 20 cm» cruza el borde del parabrisas | baja | hoja + texto + recálculo |
| longitud-de-arco-y-sector | rodea | 2D | bien | dos ruedas en un plano | ninguno a la vista | — | hoja + texto + recálculo |
| longitud-de-arco-y-sector | faja-libre | 2D | bien | transmisión vista de lado | la figura ocupa un cuarto del lienzo; no se ve que la rueda 1 haya girado 180° | baja | hoja + texto + recálculo |
| razones-trigonometricas-agudas | tres-razones | 2D | bien | triángulo plano | ninguno a la vista (texto alternativo: «con los puntos ;», lista vacía) | baja | hoja + texto + recálculo |
| razones-trigonometricas-agudas | semejantes | 2D | bien | triángulos planos | la lectura usa «≈» entre fracciones exactas (1/2 ≈ 2/4); mismo texto alternativo con lista vacía | baja | hoja + texto |
| razones-trigonometricas-agudas | juego-notables (j) | 2D | bien | señal y loseta planas | el rótulo «20√3 cm» se parte en dos renglones sobre la altura | baja | hoja + texto |
| razones-trigonometricas-agudas | juego-aproximados (j) | 2D | bien | vista desde arriba | ninguno a la vista | — | hoja + texto + recálculo |
| razones-trigonometricas-agudas | complemento-libre | 2D | bien | triángulo plano | ninguno a la vista | — | hoja + texto + recálculo |
| recta-en-el-plano | juego-distancia (j) | 2D | bien | plano cartesiano | el rótulo «d ≈ 4,24» pisa a «Δy = 3»: se lee «4,24Δy = 3» y la Δ queda tapada | media | hoja + texto + recálculo |
| recta-en-el-plano | juego-division (j) | 2D | bien | plano cartesiano | la manija de B tapa el «2» del eje y M tapa el «−2»; la mesa solo muestra el punto medio (los «pesos» del título de la idea no se pueden tocar) | baja | hoja + texto + código (título de la idea) |
| recta-en-el-plano | triangulo-libre | 2D | bien | plano cartesiano | aparece un punto «G» que la consigna y la lectura no nombran; Q y R tapan el «4» de cada eje | baja | hoja + texto + recálculo (det) |
| recta-en-el-plano | dos-puntos | 2D | bien | plano cartesiano | «M» queda sobre el «2» del eje y | baja | hoja + texto + recálculo |
| recta-en-el-plano | juego-ecuaciones (j) | 2D | bien | plano cartesiano | ninguno a la vista; solo dos deslizadores y una ecuación | baja | hoja + texto + código (título de la idea) |
| recta-en-el-plano | recta-y-punto | 2D | bien | plano cartesiano | ninguno a la vista | — | hoja + texto + recálculo |
| reduccion-al-primer-cuadrante | juego-angulo-referencia (j) | 2D | bien | veleta desde arriba | ninguno a la vista | — | hoja + texto |
| reduccion-al-primer-cuadrante | cualquier-giro | 2D | bien | plano cartesiano | ninguno a la vista | — | hoja + texto + recálculo |
| reduccion-al-primer-cuadrante | siete-relaciones | 2D | bien | plano cartesiano | ninguno a la vista | — | hoja + texto |
| transformaciones-trigonometricas | rombo-entero | 2D | bien | rueda de frente | ninguno a la vista | — | hoja + texto + recálculo |
| transformaciones-trigonometricas | juego-cocientes (j) | 2D | bien | rueda de frente | ninguno a la vista | — | hoja + texto |
| transformaciones-trigonometricas | juego-producto-suma (j) | 2D | bien | rueda de frente | ninguno a la vista | — | hoja + texto |
| transformaciones-trigonometricas | cadena-larga | 2D | bien | rueda de frente | ninguno a la vista | — | hoja + texto + recálculo |
| transformaciones-trigonometricas | muchos-dobles | 2D | bien | rueda de frente | ninguno a la vista | — | hoja + texto + recálculo |
| triangulos-oblicuangulos | juego-ley-de-senos (j) | 2D | bien | triángulo inscrito, plano | ninguno a la vista | — | hoja + texto + recálculo |
| triangulos-oblicuangulos | compas-libre | 2D | bien | construcción con compás en el plano | «a = 4,5» toca el arco del compás; hay una marca suelta junto a «b = 6» | baja | hoja + texto + recálculo |
| triangulos-oblicuangulos | torre-rumbos | 3D | bien | la torre es vertical y el triángulo de los rumbos está en el piso: dos planos distintos que una vista fija aplasta | al abrir, el rótulo «AB» tapa «10 m» (se lee «10 r») y lo mismo pasa girada y con otros rumbos; el norte no queda arriba ni se rotulan S y O, y la escena ocupa poco; las elevaciones (38,7° y 53,1°) solo están en el texto alternativo | media | hoja + texto + 3 capturas (frente, girada y S…O) + recálculo |
| triangulos-oblicuangulos | cosenos-libre | 2D | bien | triángulo plano | ninguno a la vista | — | hoja + texto + recálculo |
| triangulos-oblicuangulos | viaje-libre | 2D | bien | mapa visto desde arriba | las manijas tapan los rótulos «C» y «B», «70°» va en carmín sobre la punta carmín de la flecha y «A» queda bajo la línea del norte | media | hoja + texto + recálculo |
| triangulos-oblicuangulos | juego-proyecciones-tangentes (j) | 2D | bien | triángulo plano | ninguno a la vista | — | hoja + texto + recálculo |
| triangulos-rectangulos | cometa-libre | 2D | bien | escena de lado | ninguno a la vista (texto alternativo genérico, sin números) | baja | hoja + texto + recálculo |
| triangulos-rectangulos | juego-cateto-y-angulo (j) | 2D | bien | escena de lado | ninguno a la vista | — | hoja + texto |
| triangulos-rectangulos | torre-campo | 3D | debería ser 2D | el triángulo de la visual está entero en un plano vertical y la mejor vista es la de costado; girar no enseña nada y la misma unidad ya lo resuelve en 2D (`instrumento`, `faro`) | girada, «visual» tapa «12 m» y en el faro «24 m» queda detrás del faro; el reto sigue diciendo «En la torre…» con otro objeto elegido; en «Faro y lancha» la escena queda muy chica | media | hoja + texto + 4 capturas (torre girada, cometa, faro de frente y girado) + recálculo |
| triangulos-rectangulos | instrumento | 2D | bien | escena de lado | «ojo: 1,5 m» toca el piso rayado | baja | hoja + texto + recálculo |
| triangulos-rectangulos | faro | 2D | bien | escena de lado | ninguno a la vista | — | hoja + texto + recálculo |
| triangulos-rectangulos | letrero-cerca | 2D | bien | escena de lado | ninguno a la vista | — | hoja + texto + recálculo |

## Las que cambiaría de dimensión

- **triangulos-rectangulos · torre-campo (3D → 2D).** El triángulo de elevación y depresión vive en un plano vertical. De frente ya es un 2D, y al girar solo se enciman los rótulos. Es el mismo caso que `pendiente-3d` en el informe de las 52. Lo que sí vale la pena conservar es el paseo automático (θ sube al acercarte) y los cinco objetos: caben en una escena de lado.

Las otras tres 3D antiguas están bien donde están: `cono-corte` (el corte de un cono), `helice-sombra` (circunferencia de frente, onda de costado) y `torre-rumbos` (torre vertical sobre un triángulo en el piso). No propongo pasar ninguna 2D a 3D: todas dibujan algo que vive en un plano (rueda de frente, plano cartesiano, gráfica, triángulo, escena de lado).

## Las que fallan en sentido (media; no hay ninguna alta)

1. **coordenadas-polares-y-complejos · cuatro-cuadrantes**: «|z| = 2,24» sobre el eje real negativo se lee «−|z| = 2,24». `trig-hojas/coordenadas-polares-y-complejos-1.png` (tercera mesa).
2. **triangulos-oblicuangulos · torre-rumbos**: «AB» tapa «10 m» al abrir y el norte no está arriba. `/tmp/claude-0/s/505738692566/scratchpad/bar/trig-triangulos-oblicuangulos-torre-rumbos/00-n-e.png` (también `00-n-e-giro.png` y `03-s-o.png`).
3. **identidades-fundamentales · tres-triangulos**: «cot x», «sec x», «csc x», «P» y «Q» encimados. `trig-hojas/identidades-fundamentales-1.png` (segunda mesa).
4. **angulo-trigonometrico · dos-giros**: la lectura se corta en «1/4 de vuel». `trig-hojas/angulo-trigonometrico-1.png` (segunda mesa).
5. **coordenadas-polares-y-complejos · producto-cociente**: z, w, sus manijas y los números del eje amontonados en el origen. `trig-hojas/coordenadas-polares-y-complejos-2.png` (primera mesa).
6. **triangulos-oblicuangulos · viaje-libre**: rótulos «C», «B», «A» y «70°» tapados. `trig-hojas/triangulos-oblicuangulos-2.png` (segunda mesa).
7. **recta-en-el-plano · juego-distancia (j)**: «d ≈ 4,24» pisa «Δy = 3». `trig-hojas/recta-en-el-plano-1.png` (primera mesa).
8. **triangulos-rectangulos · torre-campo**: girada, se tapan «12 m» y «24 m». `/tmp/claude-0/s/505738692566/scratchpad/bar/trig-triangulos-rectangulos-torre-campo/00-torre-giro.png` y `04-faro-y-lancha-giro.png`.

Un patrón que se repite en gravedad baja y conviene arreglar de una vez en la pieza `trig-plano`: las manijas y los rótulos de punto caen encima de los números del eje (cónicas, recta en el plano, polares).

## Las más pobres como interacción

Candidatas a rehacerse con el molde 2D; casi todas son juegos de idea de un deslizador y un número:

- **angulo-trigonometrico · juego-formula-general (j)**: una calculadora con teclas vacías que no se tocan; un deslizador y tres números.
- **recta-en-el-plano · juego-ecuaciones (j)**: m, b y una ecuación; la recta no invita a nada.
- **areas-y-lineas-notables · juego-area-cuadrilatero (j)**: un deslizador de θ y un área.
- **arcos-compuestos · juego-tres-angulos (j)**: un banderín que apenas cambia y dos números iguales.
- **coordenadas-polares-y-complejos · juego-exponencial (j)**: r, θ y un número; repite lo que ya hace `radio-negativo`.
- **angulo-trigonometrico · juego-minutos-decimales (j)**: una regla bajo la lupa y una fracción.
- **longitud-de-arco-y-sector · faja-libre**: figura chica y quieta; no se ve girar nada.
- **areas-y-lineas-notables · heron-sin-cierre** y **lados-y-angulo**: triángulos chicos en medio lienzo vacío.

En cambio, las de rueda de la fortuna, la lámpara y la pared, el vitral y las gráficas con manijas (`onda-completa`, `franja-libre`, `tres-reflejos`) ya están cerca del «2D bello, muy interactivo».

## No miré

- Solo vi el **estado inicial** de cada mesa 2D (el de la hoja): no moví controles, no arrastré manijas, no probé retos ni pistas, ni el tema oscuro, ni pantalla grande.
- De cada mesa vi los primeros 640 px: lo que queda más abajo (leyendas largas, controles, botones del reto) solo lo leí en el `.txt`.
- De las cuatro 3D antiguas abrí: `torre-campo` 4 de 10 capturas (no abrí poste ni edificio, ni torre y cometa de frente o girada según el caso); `torre-rumbos` 3 de 12 (no abrí N…O, S…E ni las cuatro de «B hacia»); `helice-sombra` y `cono-corte`, sus 2 capturas cada una (solo el estado inicial: no vi parábola, hipérbola ni circunferencia en el cono, ni otros A y B en la hélice).
- No leí el código de ninguna mesa, salvo dos grep en `contenido/teoria/trigonometria/recta-en-el-plano.js` para confirmar que el título de los juegos es el de la idea.
- No recalculé las mesas que en la tabla dicen solo «hoja + texto».
- No revisé las 6 mesas de las 52 piezas (están en `herramientas/auditoria-lab/informes/trigonometria.md`).
