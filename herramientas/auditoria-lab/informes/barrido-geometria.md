# Barrido del laboratorio de geometría (22 dic 2026)

Barrido ligero de las mesas de geometría que no entraron en la auditoría de las 52 piezas 3D. Las hojas muestran **97 mesas** en 18 unidades (incluidas las de «El juego: …», que `mesas.tsv` no lista; van marcadas con **(j)**). Se saltaron las 9 mesas de piezas ya auditadas (`geo-puntosnotables-3d`, `geo-circunferencia-3d`, `geo-semejanza-3d`, `geo-metricas-3d`, `geo-poligonos-3d`, `geo-objetos-simetria-3d`, `geo-areas-3d`, `geo-redondos-3d`, `geo-analitica-3d`). Quedan **88 mesas**: 81 en 2D y 7 en 3D de tandas anteriores. No se corrigió nada.

Rutas: las hojas están en `/tmp/claude-0/s/505738692566/scratchpad/barrido/geometria/<unidad>.png` (abajo, «hoja»); las capturas, en `/tmp/claude-0/s/505738692566/scratchpad/bar/geo-<unidad>-<id>/`; los montajes y ampliaciones que armé para mirar, en `/tmp/claude-0/s/505738692566/scratchpad/bar/geo-zoom/`. Ninguna hoja faltó ni trajo «ERRORES»; ninguna captura dio errores de consola. No apareció «NaN» ni «undefined» en ninguna lectura.

Los números de las lecturas que se podían recalcular a mano se recalcularon (unas 60 mesas); cuadran todos, salvo el redondeo de `juego-heron` que se anota.

Tres cosas que se repiten y no van fila por fila:

- **La figura ocupa poco.** En casi todas las mesas 2D de `geo-figura` y `geo-objeto` el dibujo usa entre un cuarto y un tercio del lienzo de 300 px, y los rótulos de los puntos que se arrastran (A, B, C, D, P) quedan debajo de su propio círculo. Es pulido, pero es lo que más separa estas mesas del «2D bello» de la unidad de geometría analítica, que sí llena su cuadrícula.
- **La pista «Arrastra los círculos de la figura, o usa − y +» sale partida en tres columnas** («Arrastra los | círculos | de la figura, o usa − y +») en las unidades donde «círculos» es término del glosario: se ve en `triangulos` (bisagra-libre), `puntos-notables` (seis-areas, cuatro-centros, juego-excentro, euler-libre), `relaciones-metricas` (euclides-libre, juego-stewart, juego-heron) y `solidos-de-revolucion` (juego-cilindro, juego-esfera, pappus-libre). Gravedad baja; es de la cáscara, no de cada mesa.
- **El punto medio «·» como separador dentro de una lectura con cuentas** se lee como multiplicación, porque en la misma app «3 · 180° = 540°» sí multiplica. Donde la lectura sale en una sola línea queda una igualdad falsa a la vista («b = 4 · h = 3 · S = 6»). Va anotado en cada fila.

## 1. Tabla

| unidad | mesa (id) | hoy | dimensión | motivo | problema de sentido | gravedad | qué miré |
|---|---|---|---|---|---|---|---|
| segmentos-y-angulos | punto-libre | 2D | bien | tres puntos en un plano | la letra B queda debajo del círculo que se arrastra | baja | hoja + texto |
| segmentos-y-angulos | juego-punto-medio (j) | 2D | bien | una soga: una recta | las letras B y M salen pegadas («BM») cuando el pañuelo está en la raya | baja | hoja + texto |
| segmentos-y-angulos | juego-abertura (j) | 2D | bien | un reloj de frente | ninguno a la vista | — | hoja + texto |
| segmentos-y-angulos | juego-bisectrices (j) | 2D | bien | ángulos en un plano | el título promete bisectriz y la mesa abre solo con complemento y suplemento | baja | hoja + texto |
| segmentos-y-angulos | secante-y-giro | 2D | bien | rectas en un plano | ninguno a la vista (60°, 50°, 130°: cuadran) | — | hoja + texto |
| segmentos-y-angulos | quiebre | 2D | bien | rectas en un plano | la lectura dice «x = 70 y a + b = 40 + 30» sin el signo de grados; en la figura los ángulos sí lo llevan | baja | hoja + texto |
| triangulos | triangulo-libre | 2D | bien | triángulo plano | A y C debajo de sus círculos | baja | hoja + texto |
| triangulos | juego-angulo-exterior (j) | 2D | bien | plaza vista desde arriba | la lectura no entra en una línea: el «=» final toca el borde de la tarjeta y el 130° baja solo a la línea siguiente | baja | hoja + texto |
| triangulos | juego-isosceles (j) | 2D | bien | compás sobre la hoja | **la lectura se corta en el borde derecho**: «…BC ≈ 8,2 cm» pierde el final | media | hoja + texto |
| triangulos | bisagra-libre | 2D | bien | lámpara de perfil | dice «x ≈ 70 cm» cuando es 70 justo; C debajo del círculo | baja | hoja + texto |
| triangulos | bisectrices | 2D | bien | parque visto desde arriba | **la lectura se sale de la tarjeta**: «…= 125°; m∠A = 70°» queda cortada después de «m∠A» | media | hoja + texto |
| congruencia | compas-lla | 2D | bien | compás en el plano | «7 cm» queda atravesado por la circunferencia punteada y C₁ debajo de su círculo | baja | hoja + texto |
| congruencia | juego-partes-correspondientes (j) | 2D | bien | banderines sobre la mesa; «dar vuelta» es un reflejo en el plano | ninguno a la vista | — | hoja + texto |
| congruencia | pozo | 2D | bien | mapa | ninguno a la vista | — | hoja + texto |
| congruencia | base-libre | 2D | bien | triángulo plano | el rótulo «4 m» de MN queda tapado por el círculo de A y las marcas de los lados | baja | hoja + texto |
| congruencia | c-libre | 2D | bien | triángulo plano | el texto alternativo dice «C en (3; 4)» sin decir que se mide desde M (con A en el origen no daría 90°) | baja | hoja + texto |
| congruencia | escuadras | 2D | bien | escuadras de frente | ninguno a la vista | — | hoja + texto |
| puntos-notables | seis-areas | 2D | bien | triángulo plano | «área 13,5 · cada uno 2,25»: sin unidades y con «·» de separador | baja | hoja + texto |
| puntos-notables | cuatro-centros | 2D | bien | triángulo plano | **figura de unos 110 px con H, I, G y O amontonados** (letras encima de los puntos); la lectura «acutángulo · fuera: ninguno» no se entiende sin saber que habla de los centros | media | hoja + texto + ampliación |
| puntos-notables | juego-excentro (j) | 2D | bien | parque visto desde arriba | P y r quedan debajo del círculo de la glorieta | baja | hoja + texto |
| puntos-notables | euler-libre | 2D | bien | triángulo plano | **la lectura «GH : OG = 2 · R/2 = 1,68» se lee como una sola cuenta** (2 · R/2 = 1,68); en la figura H, G, N y O se pisan con la circunferencia de nueve puntos | media | hoja + texto + ampliación |
| poligonos-y-cuadrilateros | juego-suma-de-angulos (j) | 2D | bien | terreno visto desde arriba | ninguno a la vista | — | hoja + texto |
| poligonos-y-cuadrilateros | juego-angulos-exteriores (j) | 2D | bien | plaza vista desde arriba | ninguno a la vista | — | hoja + texto |
| poligonos-y-cuadrilateros | juego-diagonales (j) | 2D | bien | geoplano | ninguno a la vista | — | hoja + texto |
| poligonos-y-cuadrilateros | cuadrilatero-libre | 2D | bien | cuadrilátero plano | C y D debajo de sus círculos | baja | hoja + texto |
| poligonos-y-cuadrilateros | paralelogramo-libre | 2D | bien | paralelogramo plano | «se cruzan a 116°» da el ángulo obtuso (lo usual es el agudo, 64°); el cruce no lleva rótulo en la figura | baja | hoja + texto |
| poligonos-y-cuadrilateros | trapecio-libre | 2D | bien | trapecio plano | **la lectura y la consigna hablan del tramo PQ, pero P y Q no tienen letra en la figura** (solo un trazo grueso entre las diagonales) | media | hoja + texto + ampliación |
| circunferencia | dos-libres | 2D | bien | dos círculos en un plano | la figura no rotula r₁, r₂ ni d; solo O₁ y O₂ | baja | hoja + texto |
| circunferencia | inscrito-libre | 2D | bien | pileta vista desde arriba | ninguno a la vista | — | hoja + texto |
| circunferencia | juego-interior-exterior (j) | 2D | bien | plaza vista desde arriba | ninguno a la vista | — | hoja + texto |
| circunferencia | cuadrilatero-libre | 2D | bien | pileta vista desde arriba | el texto alternativo dice «cuatro faroles en el borde» con D adentro; «D, del centro: 2,4» sin unidad | baja | hoja + texto |
| proporcionalidad-y-semejanza | corte-libre | 2D | bien | triángulo plano | ninguno a la vista | — | hoja + texto |
| proporcionalidad-y-semejanza | bisectriz-libre | 2D | bien | triángulo plano | figura chica; B debajo de su círculo | baja | hoja + texto |
| proporcionalidad-y-semejanza | estirar | 2D | bien | rectángulos en cuadrícula | los rótulos «2» y «6» quedan encima de los bordes del rectángulo; la lectura «área × 2: no semejante» es muy seca | baja | hoja + texto |
| proporcionalidad-y-semejanza | juego-ceva-menelao (j) | 2D | bien | terreno visto desde arriba | el título dice Ceva y Menelao; al abrir solo se ve Ceva | baja | hoja + texto |
| relaciones-metricas | euclides-libre | 2D | bien | triángulo plano | «63°» pisa el lado AB; C debajo de su círculo | baja | hoja + texto |
| relaciones-metricas | juego-stewart (j) | 2D | bien | chacra vista desde arriba | «20 m» queda tapado por el círculo de D | baja | hoja + texto |
| relaciones-metricas | juego-heron (j) | 2D | bien | terreno visto desde arriba | la lectura escribe «12 · 6,61 ÷ 2 ≈ 39,69»: con 6,61 sale 39,66 (el 39,69 es el exacto, √1575) | baja | hoja + texto + recálculo |
| relaciones-metricas | potencia-libre | 2D | bien | circunferencia en el plano | A y P debajo de sus círculos | baja | hoja + texto |
| relaciones-metricas | ptolomeo-libre | 2D | bien | circunferencia en el plano | D debajo de su círculo | baja | hoja + texto |
| poligonos-regulares | inscritos-con-radio | 2D | bien | polígono plano | ninguno a la vista | — | hoja + texto |
| poligonos-regulares | poligono-libre | 2D | bien | polígono plano | ninguno a la vista | — | hoja + texto |
| poligonos-regulares | corte-libre | 2D | bien | una wincha: una recta | ninguno a la vista | — | hoja + texto |
| simetria | espejo-que-gira | 2D | bien | reflexión en el plano cartesiano | ninguno a la vista | — | hoja + texto |
| simetria | dos-espejos | 2D | bien | reflexiones en el plano | ninguno a la vista | — | hoja + texto |
| simetria | planos-3d | 3D | bien | el plano de simetría de un sólido solo se comprueba girando | en la vista inicial el plano verde se corta contra el borde derecho; en el tetraedro girado «plano» y «reflejo» se pisan | baja | hoja + texto + 4 capturas (2 con giro) |
| simetria | reflejo-plano | 2D | debería ser 3D | es la simetría respecto de un plano: en la vista oblicua fija no se puede ver que PP′ sea perpendicular al espejo ni que H sea su punto medio | figura de 170 px con un punto y su reflejo; un deslizador y un número. La mesa `planos-3d` de la misma unidad ya tiene el plano en 3D | baja | hoja + texto + ampliación |
| areas-poligonales | triangulo-libre | 2D | bien | triángulo plano | **la lectura «b = 4 · h = 3 · S = 6» se lee como una cadena de productos**; h, A y H se pisan con el círculo de A | media | hoja + texto |
| areas-poligonales | juego-razon-de-areas (j) | 2D | bien | terreno visto desde arriba | ninguno a la vista | — | hoja + texto |
| areas-poligonales | puntos-medios-libres | 2D | bien | cuadrilátero plano | «ABCD = 35,5 · medios = 17,75»: «·» de separador y sin unidades | baja | hoja + texto |
| areas-poligonales | punto-p-libre | 2D | bien | plaza vista desde arriba | «90 + 210 = 300 · \|90 − 210\| = 120 · dentro»: tres cosas en una línea con «·» de separador | baja | hoja + texto |
| longitud-y-areas-circulares | sector-libre | 2D | bien | sector plano | figura de 70 px en un lienzo de 300; dos deslizadores y tres números | baja | hoja + texto |
| longitud-y-areas-circulares | corona-y-trapecio | 2D | bien | corona plana | ninguno a la vista | — | hoja + texto |
| longitud-y-areas-circulares | lunulas-libres | 2D | bien | figura plana | la figura no rotula los catetos ni las lúnulas; la lectura trae cuatro datos seguidos | baja | hoja + texto |
| geometria-del-espacio | juego-recta-perpendicular (j) | 2D | debería ser 3D | la idea es que la varilla forme 90° con todas las rectas del piso: en el dibujo oblicuo fijo el 90° con n no se ve recto y el 60° con m tampoco mide 60° en pantalla | solo el 60° va rotulado; el 90° con n no aparece en la figura | media | hoja + texto |
| geometria-del-espacio | varilla-diedro-3d | 3D | bien | sombra y diedro: al girar se ve la altura real y el ángulo plano del diedro | el piso de «varilla y sombra» es casi del color del fondo; el reto de la sombra sigue en pantalla en la escena «diedro»; la figura usa φ y las mesas 2D de al lado, α | baja | hoja + texto + 4 capturas (2 con giro) |
| geometria-del-espacio | sombra-libre | 2D | debería ser 3D | **tiene un deslizador «cámara»**: imita el giro 3D en un dibujo plano. Es la misma escena, con los mismos 30°, que «varilla y sombra» de la pieza 3D | duplica la mesa 3D de la misma unidad, con menos | media | hoja + texto |
| geometria-del-espacio | tres-perpendiculares-libre | 2D | debería ser 3D | el teorema dice que PB sale perpendicular a ℓ: en la vista oblicua fija ese ángulo recto no se puede comprobar, hay que creerle a la marca | P debajo de su círculo; «3» y «3,61» pegados | baja | hoja + texto |
| geometria-del-espacio | diedro-abierto | 2D | debería ser 3D | el diedro se dibuja oblicuo y α = 120° no mide 120° en pantalla; la escena «diedro» de la pieza 3D ya lo muestra girando (o, si se queda en 2D, va de perfil, donde el ángulo es verdadero) | «3,46» pisa las líneas punteadas; P debajo de su círculo | baja | hoja + texto |
| geometria-del-espacio | juego-rectas-cruzadas (j) | 2D | debería ser 3D | dos rectas que se cruzan sin tocarse: en un dibujo fijo parecen cortarse; solo al girar se ve que una pasa por encima | ninguno más a la vista (30° y 3 m rotulados) | media | hoja + texto |
| geometria-del-espacio | juego-triedro (j) | 2D | las dos | las tres caras abiertas sobre la mesa van bien en 2D (se ve la suma y el hueco); «cierra en punta» solo se vería plegándolas, como en `desarrollo-3d` | la lectura promete «cierra en punta» y la mesa no lo muestra | baja | hoja + texto |
| poliedros | desarrollo-3d | 3D | bien | el desarrollo que se pliega solo existe en 3D | todas las caras del mismo verde; el reto pide el octaedro con el cubo a la vista | baja | hoja + texto + 4 capturas (2 con giro) |
| poliedros | familias | 2D | debería ser 3D | **es un alambre con un deslizador «girar el sólido»**: imita el 3D. Con la base de 12 lados o la bipirámide, las aristas de atrás y las de adelante se confunden y contar C, V y A es adivinar | las aristas ocultas van punteadas, pero en la bipirámide casi todas quedan punteadas | media | hoja + texto + 3 capturas |
| poliedros | vertice | 2D | bien | las piezas están planas sobre la mesa: el hueco se ve en 2D | dice que «se pueden doblar en punta» y no se ve (eso vive en `desarrollo-3d`) | baja | hoja + texto |
| poliedros | cinco-regulares | 2D | debería ser 3D | **alambre con deslizador «girar»**: en el dodecaedro y el icosaedro no se pueden contar los lados por cara ni las caras por vértice, que es lo que pide la consigna. `desarrollo-3d` ya trae los cinco en 3D | el dodecaedro es una maraña de líneas llenas y punteadas | media | hoja + texto + 5 capturas |
| poliedros | juego-medidas (j) | 2D | las dos | la caja pide 3D para ver dónde va la varilla; la cuenta (d = a√2) vive en la cara del fondo vista de frente, donde es un cuadrado de verdad | un deslizador y dos números; cambiar la arista solo reescala; el título dice «Diagonales y alturas» y hay una sola diagonal de cara | baja | hoja + texto |
| prisma-y-piramide | piramide-en-prisma | 2D | debería ser 3D | la cúspide se arrastra «a lo ancho» y «a lo hondo» sobre la tapa: en un dibujo oblicuo fijo no se distingue hacia dónde se movió | los dos «4» quedan encima de aristas; tres círculos amontonados arriba | baja | hoja + texto |
| prisma-y-piramide | juego-paralelepipedo (j) | 2D | debería ser 3D | la diagonal AG cruza por dentro de la caja: en la vista fija se confunde con la diagonal de una cara | **«5,83», «5», G y C se pisan con los círculos; y la lectura usa «A = 66» para el área cuando A es un vértice de la figura** | media | hoja + texto |
| prisma-y-piramide | tres-piramides-3d | 3D | bien | las tres pirámides solo se distinguen girando y separando | con «separar» en 0 % los rótulos «V = 2,67» se pisan entre sí y con «cúspide»; de frente solo se ven dos de las tres | baja | hoja + texto + 4 capturas (2 con giro) |
| prisma-y-piramide | tronco-libre | 2D | bien | la idea es una cuenta (volumen contra promedio); el tronco se lee en una vista oblicua | figura chica; los números 2, 4 y 6 sin letra que diga qué miden | baja | hoja + texto |
| prisma-y-piramide | juego-tronco-de-prisma (j) | 2D | bien | tres aristas verticales: se leen en una vista oblicua | «B = 10» pisa una arista | baja | hoja + texto |
| prisma-y-piramide | escala | 2D | bien | corte paralelo a la base: una vista oblicua alcanza | ninguno a la vista | — | hoja + texto |
| prisma-y-piramide | prisma-corte | 3D | bien | la forma de la sección solo se entiende girando | el plano lila se corta contra los bordes del lienzo; «área 4» sin unidades | baja | hoja + texto + 4 capturas (2 con giro) |
| solidos-de-revolucion | juego-cilindro (j) | 2D | bien | el tronco de cilindro se lee de perfil | el radio (trazo naranja punteado) no lleva rótulo | baja | hoja + texto |
| solidos-de-revolucion | cono-libre | 2D | bien | el cono se lee de perfil (triángulo r, h, g) | la lectura da «sector 216°» y el desarrollo del cono no está dibujado; «3» debajo del círculo | baja | hoja + texto + ampliación |
| solidos-de-revolucion | juego-esfera (j) | 2D | bien | esfera en su cilindro: de perfil alcanza | figura de 80 px; un deslizador y tres números; cambiar R solo reescala | baja | hoja + texto |
| solidos-de-revolucion | zona-libre | 2D | bien | es el corte de la esfera: justo la vista que sirve | ninguno a la vista | — | hoja + texto |
| solidos-de-revolucion | region-gira-3d | 3D | bien | el sólido que barre la región solo se ve en 3D | el sólido ocupa un cuarto del lienzo; «centroide» queda medio tapado por el sólido; el semicírculo a 90° de giro parece un huevo | baja | hoja + texto + 4 capturas (2 con giro) |
| solidos-de-revolucion | pappus-libre | 2D | bien | la región y el eje viven en el plano del corte; el sólido ya está en `region-gira-3d` | «2» y G se pisan con los dos círculos | baja | hoja + texto |
| geometria-analitica | reparto-libre | 2D | bien | plano cartesiano | dice «AB ≈ 10» cuando es 10 justo | baja | hoja + texto |
| geometria-analitica | recta-y-punto | 2D | bien | plano cartesiano | A debajo de su círculo | baja | hoja + texto |
| geometria-analitica | elipse-libre | 2D | bien | plano cartesiano | F₁ queda debajo del círculo del vértice izquierdo | baja | hoja + texto |
| razonamiento-con-figuras | baldosas-libres | 2D | bien | piso visto desde arriba | ninguno a la vista | — | hoja + texto |
| razonamiento-con-figuras | juego-series-y-analogias (j) | 2D | bien | cenefa plana | ninguno a la vista | — | hoja + texto |
| razonamiento-con-figuras | juego-distribucion (j) | 2D | bien | tarjetas planas | «regla: a + b + c» sale dos veces (arriba de la figura y en la lectura) | baja | hoja + texto |
| razonamiento-con-figuras | abanico-libre | 2D | bien | figura plana | figura desnuda: un triángulo con rayas, sin nada que marque el triángulo que se cuenta | baja | hoja + texto |
| razonamiento-con-figuras | ventana-libre | 2D | bien | ventana de frente | ninguno a la vista | — | hoja + texto |
| razonamiento-con-figuras | cubo-abierto-3d | 3D | bien | los cubitos de adentro solo se ven abriendo y girando | ninguno a la vista | — | hoja + texto + 4 capturas (2 con giro) |

## 2. Listas

### Las que cambiaría de dimensión (12)

Ninguna 3D debería bajar a 2D: las siete 3D de tandas anteriores están donde les toca. Todo el cambio va de 2D a 3D, y casi todo en tres unidades de sólidos.

**Debería ser 3D (10):**

- `geometria-del-espacio` · **sombra-libre**: trae un deslizador «cámara» para girar un dibujo plano, y repite la escena «varilla y sombra» de `varilla-diedro-3d`. Sobra o se funde con la 3D.
- `geometria-del-espacio` · **juego-recta-perpendicular (j)**: el 90° con todas las rectas del piso no se ve recto en una vista oblicua fija.
- `geometria-del-espacio` · **tres-perpendiculares-libre**: el ángulo recto entre PB y ℓ, que es el teorema, no se puede comprobar sin girar.
- `geometria-del-espacio` · **diedro-abierto**: el ángulo del diedro se ve deformado; la escena «diedro» de la pieza 3D ya lo hace (o va de perfil, si se queda en 2D).
- `geometria-del-espacio` · **juego-rectas-cruzadas (j)**: rectas alabeadas dibujadas en plano parecen cortarse.
- `poliedros` · **familias** y **cinco-regulares**: alambres con deslizador «girar el sólido»; en el dodecaedro, el icosaedro y las bases de muchos lados no se puede contar lo que la consigna pide contar.
- `prisma-y-piramide` · **piramide-en-prisma**: la cúspide se mueve en profundidad sobre un dibujo fijo.
- `prisma-y-piramide` · **juego-paralelepipedo (j)**: la diagonal interior AG se confunde con una de cara.
- `simetria` · **reflejo-plano**: reflejo en un plano con un solo punto; cabe como una escena más de `planos-3d`.

**Las dos (2):** `geometria-del-espacio` · **juego-triedro (j)** (abierto en 2D está bien; falta verlo cerrar en punta) y `poliedros` · **juego-medidas (j)** (la caja en 3D y la cara del fondo de frente).

Con eso, la unidad `geometria-del-espacio` quedaría con una sola pieza 3D de varias escenas (varilla, tres perpendiculares, diedro, rectas cruzadas), que es lo que el tema pide.

### Las que fallan en sentido, gravedad media (12; ninguna alta)

- `triangulos` · juego-isosceles: lectura cortada en el borde. Hoja `…/barrido/geometria/triangulos.png`, tercera mesa.
- `triangulos` · bisectrices: lectura fuera de la tarjeta. Misma hoja, quinta mesa.
- `puntos-notables` · cuatro-centros: figura mínima con cuatro letras amontonadas. `…/bar/geo-zoom/z1.png` (segunda figura) y hoja `puntos-notables.png`, tercera mesa.
- `puntos-notables` · euler-libre: lectura que se lee como «2 · R/2 = 1,68». `…/bar/geo-zoom/z1.png` (tercera figura) y hoja `puntos-notables.png`, quinta mesa.
- `poligonos-y-cuadrilateros` · trapecio-libre: P y Q sin letra. `…/bar/geo-zoom/z1.png` (primera figura).
- `areas-poligonales` · triangulo-libre: «b = 4 · h = 3 · S = 6». Hoja `areas-poligonales.png`, segunda mesa.
- `geometria-del-espacio` · juego-recta-perpendicular, sombra-libre y juego-rectas-cruzadas: el problema es la dimensión (arriba). Hoja `geometria-del-espacio.png`, mesas 1, 3 y 6.
- `poliedros` · cinco-regulares: dodecaedro e icosaedro ilegibles. `…/bar/geo-zoom/m-poli2d.png` y `…/bar/geo-poliedros-cinco-regulares/04-dodecaedro.png`.
- `poliedros` · familias: bipirámide casi toda punteada. `…/bar/geo-poliedros-familias/02-bipira-mide.png`.
- `prisma-y-piramide` · juego-paralelepipedo: rótulos amontonados y la letra A con dos sentidos. Hoja `prisma-y-piramide.png`, segunda mesa.

### Las más pobres como interacción (candidatas al molde 2D)

- `longitud-y-areas-circulares` · sector-libre: un sector de 70 px, dos deslizadores, tres números.
- `solidos-de-revolucion` · juego-esfera (j): cambiar R solo reescala el dibujo.
- `poliedros` · juego-medidas (j): un deslizador que reescala y una razón que no cambia.
- `simetria` · reflejo-plano: un punto y su reflejo.
- `puntos-notables` · cuatro-centros y euler-libre: la idea es buena y la figura no la deja ver; son las que más ganarían con el lienzo lleno.
- `circunferencia` · dos-libres: dos círculos sin rótulos de radio ni distancia.
- `razonamiento-con-figuras` · abanico-libre: no resalta ningún triángulo de los que se cuentan.
- `solidos-de-revolucion` · cono-libre: nombra el sector del desarrollo y no lo dibuja; con el desarrollo al lado sería otra mesa.

Como referencia de lo que sí está bien en 2D dentro del curso: `geometria-analitica` (reparto-libre, recta-y-punto, elipse-libre), `simetria` (espejo-que-gira, dos-espejos) y `segmentos-y-angulos` (secante-y-giro, quiebre).

## 3. No miré

- Las 9 mesas de las piezas ya auditadas (se saltaron a propósito).
- De las 81 mesas 2D solo vi el estado inicial que trae la hoja (360 × 640): no moví deslizadores ni arrastré puntos, ni vi lo que queda debajo del pliegue (controles de abajo, leyendas largas, la pista del reto). Las excepciones son `poliedros` · cinco-regulares y familias, que recorrí opción por opción con `capturar.js`.
- De las 7 mesas 3D abrí cuatro capturas de cada una (dos de frente y dos giradas), no todas las opciones: de `planos-3d` no abrí ortoedro, prisma cuadrado, prisma hexagonal ni pirámide cuadrada; de `desarrollo-3d` no abrí tetraedro, octaedro, prismas ni pirámides; de `region-gira-3d` no abrí el triángulo; de `cubo-abierto-3d` no abrí «3 caras» ni «1 cara». Ninguna la vi con el pliegue, la separación, el corte o el giro a medio camino ni al final (solo en su valor inicial).
- No abrí ninguna mesa en tema oscuro ni en pantalla grande.
- No leí el código de ninguna mesa; no comprobé si algún reto sale cumplido al abrir más allá de lo que muestra la hoja (todos dicen «0 de n»).
- No comprobé los retos (si se pueden cumplir) ni las pistas.
