# El holograma: ideas, ejemplos, ejercicios, lecturas, glosario y laboratorio

25 dic 2026. Reemplaza a las láminas flotantes del 24 dic, que se descartaron: parecían cartas suspendidas. Depende de `docs/sala.md` y de `docs/aula-plano.md`.

**La regla:** la figura sale de un proyector que está sobre la mesa del curso y lo que se lee va delante, de frente, quieto y sin caja. Una lámina con borde que flota no es un holograma.

## Tres planos

| Plano | Qué es | Archivo |
| --- | --- | --- |
| La mesa | El aula de verdad, quieta, vista desde la cámara de `CAMARAS`. Mientras baja, o si no hay WebGL, una foto de esa misma vista | `aula.js` (parada `holo`) y `app/sala/holo/<curso>-<celular o pc>.webp` |
| La luz | Un lienzo 2D con un motor 3D propio (sin WebGL), que usa la misma cámara del render: el haz, los cuerpos y sus letras, siempre de frente | `app/sala/holo.js` |
| El texto | El HTML de siempre de `app/teoria.js`, `app/practica.js` y `app/lectura.js`, vestido por `app/sala/holo-sala.js` y `holo.css` | |

Esos tres archivos de la app siguen llevando contenido, avance, medición y glosario. Aquí no se escribe contenido ni se calcula ninguna respuesta.

El lienzo solo se repinta cuando algo cambia. Con `html[data-quieto]` nada se traslada: lo que cambia se funde en su sitio.

## Dónde explica la profundidad

Una escena se hace solo si la profundidad dice algo que el dibujo plano no podía decir. Si no, la figura de la unidad se para en la luz tal como es.

| Escena | Qué dice la profundidad |
| --- | --- |
| `balanza` (Álgebra, primer grado) | Lo que quitas de cada platillo queda delante, punteado y a la misma distancia: se ve de un golpe si salió lo mismo de los dos lados |
| `familia` (ejercicio de raíz doble) | La profundidad es k. Cada corte es una parábola de la familia; al acercarse a k, los dos cortes con el piso se juntan |
| Lectura | El texto sube del libro abierto. Al pasar a las preguntas, el libro sube y el texto queda a un toque |

Antes de responder, `familia` solo muestra el corte k = 0, que ya está en el enunciado (`holo.test.js` lo revisa).

### El molde

Hay dos maneras de poner una figura en la luz:

- **Escena de una pieza** (`app/sala/holo-escenas.js`, `E['id-de-la-pieza'] = { sirve, cuerpos, toque }`): vale para cualquier unidad que use esa pieza. Así están `balanza` y `familia`.
- **Escena propia de una unidad** (`contenido/escenas/<curso>/<unidad>.js`, puesta en el `requiere` de la teoría): la que se usa desde el 26 dic. Una función `(q, M) => escena | null`; con `null` queda la figura de siempre.

`q` trae `{ idea, momento, pieza, datos, estado, valores, apuesta, real, paso }`: los números y los textos salen de ahí o de la unidad, nunca se inventan en la escena. `M` es el taller (`app/sala/holo-taller.js`): cajas, varas, flechas, sólidos, cotas, letras. La escena devuelve `{ cuerpos, caja: [medio ancho, medio fondo, alto], ancho, alto, vuelca, giro, dura, aire, libre, toque, dice }` en sus propias unidades (metros del terreno, cuadros, newtons); `holo.js` la encuadra.

Una explicación tiene cuatro golpes, y cada uno es algo que pasa:

1. **Juega.** El alumno jala la escena (`M.asa`) o mueve los controles.
2. **Apuesta.** Al elegir una opción, la escena muestra qué está diciendo esa opción, sin decir si está bien.
3. **Pasa de verdad.** El resultado ocurre encima, y la apuesta queda escrita (`M.apuesta`) para comparar.
4. **Mira.** El botón no dice «Siguiente»: dice lo que va a pasar (`mira.haz`, un texto de hasta 32 caracteres por cada paso que viene). En el paso que lleva la idea central se pregunta antes de mostrar (`mira.busca: { '<paso>': { pregunta, opciones: [{ id, texto, si | no }] } }`).

Reglas:

- `k` es la clave del cuerpo y no se repite. Si está en dos estados, viaja de uno a otro. El mismo objeto conserva su `k` en toda la idea: así se ve que la pieza que sobra es la misma que se quitó.
- `t`: `caja`, `cil`, `barra`, `linea`, `lamina`, `punto`, `letra`, `poli`, `esfera`, `capsula`, `flecha`, `helice`, `torno` o `asa`.
- `c` es el color de la variable (`o i h d f`) o `t` para lo neutro. El color del curso nunca entra a una escena.
- Las letras van de frente. Con `fija: true` una letra no gira con la escena (rótulos al pie). Con `cabe` crece y se achica con la hoja en que está escrita.
- `viene`, `arco`, `cuando` y `sale` dicen por dónde y en qué tramo se mueve un cuerpo. Con movimiento reducido no se traslada nada: lo que cambia se apaga y aparece en su sitio. El estado final se entiende solo.

### Objetos de verdad

Si la explicación nombra una cosa que existe (agua, sal, un caramelo, el mercado), se dibuja esa cosa. Una caja pintada no dice de qué se habla y obliga a leer el rótulo. La caja se queda cuando la forma es el tema: un cubo de arista a, una franja de área, un poliedro.

- **Color.** Los colores vivos son de las variables. La cosa lleva su material, `m`, en lugar de `c`: `madera`, `carton`, `papel`, `vidrio`, `agua`, `hierro`, `acero`, `cobre`, `adobe`, `teja`, `pasto`… (lista en `MATERIAL`, `app/sala/holo.js`). Son tonos apagados para que no se confundan con una variable, y `holo.test.js` lo mide. Si un cuerpo lleva `c` y `m`, manda `c`.
- **Objetos ya hechos.** `M.cosas` (`app/sala/holo-objetos.js`): vaso, plato, botella, salero, bolsa, tizas, pesa, olla, termómetro, caño, peine, huevo, árbol, casa, mercado, colegio, paradero, plaza, dron, combi, manzana, bici, caramelo, caja de cartón, cajón, queso, cuy, tornillo, libro, camino, balsa, balanza, balanza de cocina, probeta, lingote, medalla, piedra, ladrillo, dinamómetro, jarra, hornilla, balón de gas, cubito, polo, clavo, hueso, gotas, buzo, auto, mano, balde, cilindro graduado, matraz aforado, erlenmeyer, bureta, bolsa de suero, jeringa, manómetro, rueda, inflador, globo, pelota, tanque de buceo, extintor, cuchara, bloque de hielo, vaso roto, mechero, tubo de ensayo, frasco con rótulo, horno de cal, alto horno, pila, cohete, foco, cronómetro, tubo de ensayo con líquido, gradilla, pantalla de osciloscopio, encendedor, cerro de energía, medio limón, jabón, medidor de pH y `recipiente`, que se llena por capas. Antes de dibujar uno nuevo se busca ahí.
- **Laboratorio.** `Holo.lab` (`app/sala/holo-lab.js`, va en `requiere` antes de la escena) lleva a la mesa los datos de `quim-particulas` y `ejes`: las moléculas dentro de un vaso, una jeringa o un globo (`dentro`), en una lupa que sale de la cosa (`lupa`), con su clave al pie (`clave`), y las gráficas en una pizarra (`grafica`), con sus áreas. `vasos` arma uno, dos o tres recipientes completos, con título, clave y un aro en lo que sobra. `repisa` es una recta numérica de madera y `reglon` pone encima los datos de la pieza «recta»: bolitas, estacas y saltos. `modelo` arma los datos de `quim-molecula` en bolas y varillas (los azúcares son anillos, los aminoácidos cuentas y las bases fichas que encajan). `platillos` es la balanza que compara los dos lados de una ecuación: pesa sus átomos y se nivela sola cuando está balanceada. Cuenta y ubica las mismas partículas que la figura plana. `adentro: true` marca lo que guarda un recipiente de vidrio: se pinta antes que él.
- **Taller de mecánica.** `Holo.mecanica` (`app/sala/holo-mecanica.js`, también en `requiere`) arma en 3D los datos de la pieza `fis-estatica`: carritos con su carga, costales, roperos, personas, resortes, poleas, rampas, toboganes, edificios. No calcula física: pone cada cosa donde la figura la puso. El DCL es una vitrina con la misma cosa adentro. Una escena de Física suele ser una línea, `me()(M, q).escena()`; `px` reacomoda los datos si en la mesa conviene otro orden.
- **Taller de la avenida.** `Holo.avenida` (`app/sala/holo-avenida.js`, también en `requiere`) arma en 3D las piezas de movimiento (`fis-combi` en su vista «avenida», `fis-xt`, `fis-pista`, `fis-ventana`, `fis-rio`, `fis-mruv`): la combi y el mototaxi en la pista con sus metros en la vereda, una combi tenue en cada segundo, la pista del colegio, el río, la regla que cae y el patio. `o.movil` dice quién acompaña a una gráfica suelta.
- **Taller del lanzamiento.** `Holo.tiro` (`app/sala/holo-tiro.js`, también en `requiere`) arma en 3D la pieza `fis-tiro`: la peña del lago con su regla parada y su regla en el agua, la patada en el patio, la manguera del huerto y el dron sobre las calles, con la plaza en el origen. Lo que vuela y las dos reglas van en un mismo plano, al frente, para que las guías salgan derechas. `o.asas` pone la manija en la punta de la flecha.
- **Taller del giro.** `Holo.giro` (`app/sala/holo-giro.js`, después de `holo-tiro.js`) arma en 3D la pieza `fis-giro`: la rueda de la fortuna, el ventilador contra el techo, el carrusel, el óvalo de la moto y la cadena de la bicicleta. Lo que gira parado se mira de frente; lo que gira echado, desde arriba.
- **Taller del vaivén.** `Holo.vaiven` (`app/sala/holo-vaiven.js`, después de `holo-tiro.js` y `holo-lab.js`) arma en 3D la pieza `fis-mas`: el carrito con su resorte sobre la repisa, la pesa colgada del marco, los péndulos y la rueda con su linterna y su sombra en la pared.
- **Taller de las ondas.** `Holo.onda` (`app/sala/holo-onda.js`, en el mismo lugar) arma en 3D la pieza `fis-cuerda`: la soga con su alumna y su poste o su polea, el resorte tendido en el piso, la guitarra con su vibrador y el parlante con quien mide.
- **Taller de circuitos.** `Holo.circuito` (`app/sala/holo-circuito.js`, en el mismo lugar) arma en 3D la pieza `fis-electrico`. El dibujo de «objeto» es el circuito armado sobre un tablero inclinado: pilas en su caja, batería, focos, amperímetro, interruptor de cuchilla y cables. El de «esquema» es la hoja del examen en un tablero con clip, con los símbolos en el mismo sitio.
- **Taller de los imanes.** `Holo.iman` (`app/sala/holo-iman.js`, después de `holo-tiro.js`; con gráficas o focos, también de `holo-lab.js` y `holo-circuito.js`) arma en 3D la pieza `fis-iman` y las de inducción. Lo que la figura mira desde arriba se echa sobre un tablero; lo que mira de frente se para. Cada cosa va en los centímetros de la figura. Tiene armazones propias para el experimento de Ørsted, el tubo del televisor, la ampolla entre dos bobinas, el alambre colgado, la mano de la regla, la espira con su sombra, la barra en sus rieles, el generador y el transformador.
- **Taller de la electricidad.** `Holo.electro` (`app/sala/holo-electro.js`, después de `holo-circuito.js`) arma en 3D la pieza `fis-electro`: la chompa en su percha y el globo, el papelito de cerca, las esferas de metal sobre su regla, las placas y el condensador por dentro. Un circuito con condensadores va al tablero de `Holo.circuito`.
- **Taller del cielo.** `Holo.cielo` (`app/sala/holo-cielo.js`, después de `holo-tiro.js`) arma en 3D la pieza `fis-gravitacion`: el planeta con sus tierras, la estrella y la sonda con sus paneles. Un ensayo frente a su planeta se mira de costado, y dos ensayos van uno encima del otro, con lo que tienen distinto junto a su nombre y lo que comparten una sola vez al pie. Una órbita se mira desde arriba, con el astro en el centro o en el foco. Las distancias son las de la figura; solo cuando la figura dice que no está a escala, el planeta se agranda para que quepa su letra.
- **Taller de la óptica.** `Holo.optica` (`app/sala/holo-optica.js`, después de `holo-tiro.js`) arma en 3D la pieza `fis-optica`: la pecera de agua o el bloque de vidrio con el láser y la linterna, y el banco con la vela, la lupa, el espejo y la pantalla en sus soportes. La luz es una varilla amarilla y todos los rayos van en un mismo plano, así que un ángulo dibujado mide lo que dice. La imagen virtual es una vela transparente de borde punteado; la real, de borde continuo.
- **Taller de las medidas.** `Holo.medida` (`app/sala/holo-medida.js`, después de `holo-tiro.js` y `holo-avenida.js`) arma en 3D `fis-medida` (el poste de luz con sus tres reglas), `fis-area` (losetas que se cuentan, y el cubo de un litro junto a una caja de leche a su escala) y `fis-balanza-dim` (la balanza que pesa dimensiones). La combi de `fis-combi` sin vista usa la avenida.
- **Taller de la luz.** `Holo.luz` (`app/sala/holo-luz.js`, después de `holo-lab.js`) arma en 3D `fis-fotones` (el banco con la lámpara o el láser, los paquetes de luz y la placa o el detector) y `fis-onda-em` (los dos campos cruzados entre una antena y un satélite). Una gráfica lleva al lado la cosa de la que habla: la estrella del color de su pico, el tubo de rayos X, la nave con los dos relojes (mientras el de Beto da una vuelta, el de Nadia da 1/γ), el electrón entre dos paredes separadas Δx o la antena con su señal. El espectro es una regla con un aparato por banda: tocar una banda la elige.
- **Taller del puesto.** `Holo.puesto` (`app/sala/holo-puesto.js`, también en `requiere`) arma en 3D las piezas de Aritmética que cuentan cosas: el puesto de caramelos de doña Juana con su cuaderno (`arit-puesto`), sus bandejas y repisas, la rifa, las cintas sobre su tablero, las monedas, los queques, el móvil de los factores, la calculadora y la hoja del cuaderno. Cada caramelo, boleto o trozo de los datos se dibuja; el taller solo decide dónde va.
- **Taller de la tienda.** `Holo.tienda` (`app/sala/holo-tienda.js`, también en `requiere`) apila las sub-escenas de una pieza (`datos.escenas`), cada una con su alto y su objeto: sacos, jarras, olla y bidón que se llenan a su nivel, el aspa, el balancín con el precio medio en el apoyo, las aulas de Porcentajes, los rollos de monedas y la boleta. Cada tema le agrega sus objetos con `{ bloques }`: `Holo.feria` (`holo-feria.js`, `arit-magnitudes`: la balanza, los tanques, la cuadrilla y su muro, los sobres con billetes a escala y los quesos), `Holo.azar` (`holo-azar.js`, `arit-azar` y `arit-conteo`: dados, bolsas de fichas, tarjetas de alumnos, árbol, ruleta, bandejas, candado, podio, mesas redondas y equipos), `Holo.oficina` (`holo-oficina.js`, `arit-interes` y `arit-encomienda`: la libreta con su pila de monedas a escala, la letra de cambio, el calendario, y las cajas con su etiqueta, su sello y su cinta), `Holo.kermes` (`holo-kermes.js`, `arit-feria` y `arit-venn`: tómbola, loncheras, credenciales, carta y aros), `Holo.censo` (`holo-censo.js`, `arit-datos`: papelitos, lámina de barras, torta, cajas por día, fila de alumnos, sube y baja, regla, camino y losetas), `Holo.bazar` (`holo-bazar.js`, `arit-proporcion`, `arit-razona` y `arit-talonario`: jarras con medida, vasos, útiles, ramos, cintas, corral, hoja de respuestas, monederos, chanchito y la rifa con su bandeja de boletos) y `Holo.coliseo` (`holo-coliseo.js`, Potenciación y Sucesiones: bandeja de caramelos, cubos de chocolate, calculadora, regla con chinches, gradería, pilas de monedas, cadena de avisos y barra de chocolate). La `pizarra` de la tienda dibuja las tablas de `arit-tabla`. Las sub-escenas con `zona` se turnan en un mismo sitio para que nada salte al cambiar de paso.
- **Taller de geometría.** `Holo.plano` (`app/sala/holo-plano.js`, en `requiere`) pone en 3D cualquier figura plana sin perder nada de lo que dice: lee los trazos que ya dibuja la pieza y los levanta a la misma escala. Un segmento es una varilla de su color, un ángulo una cuña, un punto una bolita, y cada rótulo queda donde la figura lo puso. Lo que la figura marca con `data-objeto` se cambia por el objeto de verdad, que sale de esos mismos trazos: `Holo.maqueta` (`app/sala/holo-maqueta.js`) tiene la carretera, el tira y afloja, los relojes, la tranquera, los rieles, el tijeral, la cartulina, la plaza, el compás, la lámpara, el parque, las vigas, la escalera, las escuadras, el terreno, el geoplano, el canal, el tanque echado, la bandeja con su plato, la pileta con faroles, el jardín con veredas, la chacra, la cometa, la rampa, el poste con su sombra, la mesa con sillas, la sombrilla, el tronco, la wincha, la pelota, la rueda, la carretilla, la torta y el parabrisas, y dice cómo se mira cada figura (`DE`: de pie o acostada, el suelo, cuánto se inclina). Un objeto nuevo es una función `(T) → cuerpos` en `OBJETOS`. Las manijas del juego son las mismas de la figura plana (`arrastres`): el dedo se devuelve en px de la figura y ella decide qué control cambia, así que una unidad no declara nada más. `hoja: 'papel'` (o agua, pasto, yute…) imprime la cuadrícula en una hoja de verdad; `antes: T => …` pone cosas en los puntos de la figura (`T.puntos()`), como la lancha, la cabra o la casa de Geometría analítica; `letra` cambia un rótulo (`clavada` en las tarjetas del concurso).
- **Taller de la obra.** `Holo.obra` (`app/sala/holo-obra.js`, después de `holo-plano.js`) pone en 3D las figuras de Trigonometría con el mismo criterio: el columpio y el abanico de un arco, la bicicleta y su cadena, la escalera en la pared, y los que miran un cerro, un globo o un letrero desde el suelo. `barrido` y `cota` corren un rótulo sin tapar su línea.
- **Taller de la noria.** `Holo.noria` (`app/sala/holo-noria.js`, después de `holo-plano.js`) pone en 3D las figuras de ángulos sobre un círculo: la rueda de la fortuna, la bicicleta, la veleta vista desde arriba, el reloj, el ventilador, el reflector con su pared y la plaza del pueblo. Cada punto de color sobre el aro es una canastilla, un foco o un reflector puesto en su ángulo exacto. `aparta` corre los rótulos que caerían sobre el aro hasta dejarlos enteros de un lado. La escena de una unidad es `Holo.plano(M, q, Holo.noria.de(q)).escena()`. Si la figura no trae objeto (el banderín, el ropero), se reconoce por su idea en `IDEAS`.
- **Taller de la ronda.** `Holo.ronda` (`app/sala/holo-ronda.js`, después de `holo-plano.js` y `holo-noria.js`) tiene los objetos de la circunferencia de radio 1 (el carrete de hilo, el plato con su pedal, la pileta, el molino y la ventana redonda), las baldosas de sen x + cos x y los que se desenrollan en una gráfica (`GRAFICA`: la rueda, la bicicleta con su cadena, la lámpara y el pan). La gráfica va en una pizarra parada al lado del objeto y a su misma altura, así que la raya punteada que los une sigue horizontal. `CORRE` mueve, por idea, los rótulos que caerían sobre una línea. `Holo.ronda.de(q)` usa `Holo.noria.de(q)` para lo que no es suyo.
- **Taller de la traza.** `Holo.traza` (`app/sala/holo-traza.js`, después de `holo-plano.js`) tiene las cosas con que se mide y se traza: la laptop, el terreno, la plaza, la chacra y la cometa (áreas); la estaca con su cuerda, el plato de la antena, los clavos con su lápiz, las torres, el aro con su regla y la bandeja (cónicas); la grúa, el dron, la foto, el caracol y la rueda (polares); y las calles, la pista con su paradero, las gradas, la regla y los rieles (rectas). Donde la figura trae `objeto`, la cosa sale de sus datos (`OBJETOS`); donde solo hay líneas y puntos, sale de los trazos que ya se ven (`IDEAS`), así que no adelanta la respuesta. `Holo.traza.de(q)` dice, por idea, la hoja, el piso y la mirada.
- **Taller del pupitre.** `Holo.pupitre` (`app/sala/holo-pupitre.js`, después de `holo-plano.js`) tiene las cosas con que se hace álgebra: las losetas, tiras y cuadraditos de Rubén con su pasadizo, la balanza con cajas y pesas, el casillero, las fichas de letras, el depósito, la hoja doblada, los biohuertos y la caja; y lo de todas las unidades: el tablero de corcho con una tarjeta por casilla (`alg-tabla`), el cuaderno de espiral, la hoja cuadriculada con su alambre (`ejes`) y la regla de madera con sus banderitas (`recta`). No pregunta de qué unidad viene: mira la pieza y su `data-objeto`. Una casilla vacía queda sin tarjeta y la que se pregunta va en papel amarillo; un extremo que no cuenta es una argolla vacía. La calculadora sale de `Holo.puesto`.
- **Taller de la vereda.** `Holo.vereda` (`app/sala/holo-vereda.js`, después de `holo-pupitre.js`) tiene lo que hay en la calle y en las tiendas y trae un límite o una cuenta: los termómetros de pared, el aviso con su regla, los letreros, las balanzas de mostrador, la cinta métrica, el ascensor, el poste de estatura, la pelota junto a la pared, la lámina que se vuelve caja, los volantes, el paradero con sus dos micros, las losetas, el terreno, la varilla con sus sombras, las boletas, la pizarra, las monedas, el corral, las cenefas y la caja de cartón con sus tres medidas. Va por pieza y objeto (`Holo.vereda[pieza][objeto] = { f, ve, mueve }`) y se le pasa al pupitre: `pupitre.de(q, vereda)`. La caja se para de esquina para que se vean largo, ancho y alto a la vez.
- **Taller del barrio.** `Holo.barrio` (`app/sala/holo-barrio.js`, después de `holo-vereda.js`) tiene los objetos de las siete unidades de Álgebra que faltaban: el mapa de las cuadras, el molinete, el cerro y su reflejo, el radar, la rueda de la fortuna, el aspersor, el anaquel de la bodega, el pedido de pan, las bolsas de mezcla, la casa de cambio, el tablero con las tarjetas de una matriz, los carteles de la biblioteca, los aros de los conjuntos, la cadena de avisos, la torta partida, el año en hojas, las pilas de fichas, la jarra, el calco, el delfín, el puente, el cerro con su bicicleta, los casilleros, el tanque y el carrito de emoliente. Va por pieza y objeto, como la vereda, y se le pasa al pupitre: `pupitre.de(q, barrio)`. Las gráficas van en papel cuadriculado sobre la mesa.
- **Taller del recreo.** `Holo.recreo` (`app/sala/holo-recreo.js`, después de `holo-plano.js`) tiene los objetos con que se juega a razonar: los engranajes con sus dientes contados, las poleas con su faja abierta o cruzada, la bicicleta con su cadena y el torno con sus cajones; la soga, el aro, la guillotina y la balanza de dos platillos con fruta, sacos, montones y pesas; la tómbola, el cajón de guantes, el bombo, las cartas, el corcho de cumpleaños y los candados; el dominó, los dados y los fósforos; las calles del barrio, los pueblos, la reja de juegos de la hormiga, las fichas de letras, la pila de cajas y el cartón que se dobla. Elige por pieza y escena: `plano(M, q, recreo.de(q)).escena()`. Donde la figura plana ya fingía la profundidad (los dados, la pila, la reja, el cartón), cada punto conserva su sitio en la hoja y recibe su profundidad de verdad, y su número va con él (`letra` puede devolver `p`).
- **Taller del patio.** `Holo.patio` (`app/sala/holo-patio.js`, después de `holo-plano.js`) tiene lo que se cuenta, se mide o se mueve en un colegio: la repisa con sus campanas, pastillas, combis, parlantes, luces y gotas, y la radio con su dial (sucesos); el tubo de la jornada, el reloj de pared, el calendario de argollas, los días en fila y el tablero con los años (relojes); el bote con sus asientos, el montacargas, la pizarra de votos, el terreno con su malla, la boletería con sus tiras, el tablero de dominó y el río con su sendero (máximos y mínimos); la reja, el cuaderno, el alambre con su hormiga, el mural, la huerta y la guirnalda (trazos); y la mesa con su hoja cuadriculada, la chinche, el espejo, la foto, la moneda y el ropero que se vuelca (figuras). Elige por pieza y escena: `plano(M, q, patio.de(q)).escena()`. Cada asiento, bolsa, voto o planta es uno de los que cuenta la figura, nunca un relleno.
- **Taller del fichero.** `Holo.fichero` (`app/sala/holo-fichero.js`, después de `holo-patio.js`) tiene los objetos con que se ordenan datos: la bandeja con sus fichas, la cruz y el marco de tarjetas y el muro de adobe (casillas); la pizarra blanca con sus tarjetas de imán, el frasco de monedas, la libreta de espiral, la máquina y la perilla (flujo); la banca del campeonato, el edificio con sus ventanas, la formación por talla, los sobres, las tarjetas de edades y la mesa con sus sillas y sus platos (orden); y el tanque con sus caños, las bancas llenas, la pizarra de las edades, la carretera con sus combis y el estante (enunciado). Elige por pieza y escena: `plano(M, q, fichero.de(q, patio)).escena()`. Las rayas que tachan un orden o un caso se quedan: son la respuesta, no adorno. Lo que gasta el tanque conserva su borde punteado.
- **Taller del aniversario.** `Holo.aniversario` (`app/sala/holo-aniversario.js`, después de `holo-fichero.js`) tiene los objetos con que se deduce y se prueba: la banca con las pelotas y el tablero, la combi de la comparsa con quena, charango y bombo, los compañeros, el patio con sus aros y la calle con su cisterna, y la pared de fotos de la familia (deducción); los fósforos, la torta con sus velitas, las chapitas, las latas, la calculadora con su cinta y la pulsera, cada cuenta de su color (patrones); el cuaderno, la pizarra y el afiche, con los cajones de quinua y cañihua como barras (datos); y quien habla con su globo y su tarjeta, la ventana rota, las mochilas, el mural y el podio (verdades). Elige por pieza y escena: `plano(M, q, aniversario.de(q, fichero)).escena()`; las herramientas de dibujo son las de `fichero.util`. Las figuras más altas se reacomodan antes de medirlas con `acomoda(trazos, pieza)`: el cuadro de tres entradas lleva sus nombres en gradas y a los compañeros en el rincón vacío, y quienes hablan van de dos en dos. Nada de lo que dice la figura se quita.
- **Taller de los sólidos.** `Holo.espacio` (`app/sala/holo-espacio.js`, en `requiere`) pone en 3D de verdad las figuras de `geo-figura` que ya traen profundidad (`tresD`), y las que son el corte de un cuerpo. No lee trazos: lee los datos (puntos, segmentos, regiones, sólidos, curvas, ángulos y rótulos) y los pone en su lugar del espacio, a su escala y con el mismo giro. La escena de la unidad solo dice, por idea, qué objeto es cada cosa: `objetos: T => [[nombre, cuerpos], …]` con `T.P(id)`, `T.F(x, y, z)`, `T.bloque`, `T.losa` y `T.torno`; `quita` retira lo que el objeto ya dice (el piso, una silueta), nunca una medida, un nombre ni un color. `tapa` dibuja lo punteado por delante de un cuerpo opaco; `mueve` corre un rótulo que en 3D caería sobre una línea. Una región `discontinua` es un plano que atraviesa el cuerpo: contorno punteado y un velo claro, para que se vean varios a la vez.
- **El objeto no quita información.** Lo que el esquema plano decía (una ecuación, un factor, la proporción entre dos bobinas) sigue en la escena. Si el objeto no deja sitio, se corrige el objeto.
- **Tamaño.** Si el tamaño dice algo, se calcula: en «Mol y masa molar» el volumen sale de la masa entre la densidad. Si no dice nada, el objeto no lleva cifra.
- **Formas nuevas.** `torno` gira un perfil (vasos, ollas, pesas). `esfera` con `lazo: 1` es un caramelo envuelto. `junto: 'nombre'` pinta varios cuerpos como un solo objeto, para que el fondo de una caja no tape lo que guarda.
- **Sombra.** Cada cuerpo deja su sombra en el piso sin pedirla. Es lo que despega un objeto de la hoja; un cuerpo que flota se nota por la distancia a la suya. Si la figura está parada en su propio piso, ese piso lleva `piso: z` (la altura de su cara de arriba) y la sombra cae ahí, no en la mesa.
- **Rótulos.** Ningún rótulo toca a otro ni a una línea. `acomodar` (en `holo.js`) mira dónde cae cada letra y corre lo mínimo la que está pisada; mientras se arrastra o se gira conserva su sitio. Las letras escritas en una cara (`dentro`, `fija`, `cabe`) y las que llevan `clavada: true` (las cifras de una cuenta, los números de un eje) no se corren. Antes de entregar una escena se la diseña con sitio para sus rótulos: `acomodar` corrige un roce, no un amontonamiento. En un celular bajo, `tallaDe` (`holo-sala.js`) cuenta los que se pisan: si son más que en uno de 780 px, baja el disco, y al leer hacia abajo las letras se achican junto con la figura.
- El objeto acompaña y no compite: va detrás o al costado del texto que se lee, y no lleva letras.

### Objetos con señal

Una escena puede decir de qué objetos está hecha, para que un personaje los haga aparecer uno por uno mientras explica. La unidad la arma con `M.actos([['la olla', cuerpos], ['la lupa 1', cuerpos]])` y agrega su `caja`. Ya lo hacen Materia y energía, Fluidos, Soluciones, Gases, Líquidos y sólidos, Reacciones y balance, Estequiometría, Enlace químico, Cinética, Equilibrio, Ácidos y bases, Estructura atómica, Tabla periódica, Propiedades periódicas, Electroquímica, Ambiente, Biomoléculas, Funciones orgánicas, Hidrocarburos, Nomenclatura inorgánica, Recursos naturales, Dinámica, Estática, Trabajo y energía, Impulso y choques, Temperatura y calor, Termodinámica, Movimiento rectilíneo, MRUV y caída libre, Movimiento parabólico y Movimiento circular, Oscilaciones, Ondas mecánicas, Corriente y circuitos, Magnetismo, Inducción, Electrostática, Gravitación, Óptica, Magnitudes, Física moderna, Ondas electromagnéticas, Mezclas, Porcentajes, Magnitudes proporcionales, Probabilidades, Análisis combinatorio, Interés y descuento, Lógica proposicional, Conjuntos, Estadística, Razones y proporciones, Razonamiento numérico, Potenciación y radicación, Sucesiones y series, y las once primeras unidades de Geometría, en todos sus momentos.

| Llamada | Qué hace |
| --- | --- |
| `Holo.actos()` | Los nombres de los objetos de la escena puesta, en orden |
| `Holo.guarda(n)` | Guarda uno, por nombre o por número. Sin nada, guarda todos y la mesa queda vacía |
| `Holo.saca(n)` | Lo hace aparecer. Sin nada, sale el que sigue. Devuelve su nombre, o `null` si no queda ninguno |

- Se llama después de poner la escena. Cada escena nueva (otro paso, otra idea, el alumno que mueve un control) vuelve con todo a la vista: si quien dirige se calla, no falta nada.
- El encuadre se calcula con la escena completa, así que nada salta de tamaño cuando entra otro objeto.
- Lo que no pertenece a ningún objeto se ve siempre. Los nombres no se repiten (`holo-cuento.test.js`).

Qué dice la profundidad en cada unidad hecha:

| Unidad | Qué dice la profundidad |
| --- | --- |
| Álgebra, productos notables | El área y el volumen que falta contar: las franjas y la esquina son piezas que se separan |
| Aritmética, numeración | Juntar: sueltos en bolsas, bolsas en cajas. La cifra cuenta lo que quedó fuera |
| Geometría, poliedros | Lo que el papel tapa: el sólido se abre, se corta y se mide por dentro |
| Trigonometría, ángulo trigonométrico | El recorrido del giro: cada vuelta queda delante de la anterior, y 270° no se confunde con −90° |
| Física, vectores | El plano se acuesta y el producto vectorial sale de él |
| Física, fluidos | Dónde está el líquido y qué sostiene: el buzo se hunde, la piedra desplaza agua y el aceite empuja los dos émbolos |
| Química, materia y energía | Lo que se ve y lo que no: la cosa en la mesa y, en la lupa que sale de ella, sus partículas |
| Química, soluciones | Lo disuelto está en todo el líquido y no en una cara: las mismas bolitas en más agua quedan más separadas |
| Química, gases | Un gas llena su recipiente también hacia el fondo; cada globo y cada émbolo tienen su volumen a escala |
| Química, líquidos y sólidos | Moléculas que se tocan, se ordenan o se separan en un cuerpo entero, con la cosa al lado |
| Química, geometría molecular | La molécula deja el papel: los ángulos reales solo caben en el espacio |
| Química, orgánica y biomoléculas | La molécula se puede armar con las manos, y al lado está lo que la trae: el vinagre, la manteca, el huevo |
| Química, nomenclatura | La carga pesa: lo positivo en un platillo y lo negativo en el otro, y la fórmula está lista cuando la balanza queda a nivel |
| Razonamiento matemático, traslados | Lo que se deshace: el tramo contrario se monta sobre el que anula |
| Razonamiento verbal, tema e idea principal | Qué sostiene a qué: la frase se posa sobre el texto y se ve si le queda chica o grande |

### El cuento

El compañero del curso cuenta un ejercicio completo, frase por frase, y cada frase mueve algo en la mesa. Está en `#/unidad/<u>/teoria/cuento` y se entra por la primera línea de la lista de ideas. Solo existe en el holograma.

- `contenido/cuentos/<curso>/<unidad>.guion.js`: el guion. Se trae con `node herramientas/cuentos/traer.mjs <carpeta de guiones> <curso.unidad>` y **no se edita a mano**: si la escena no calza, cambia la escena.
- `contenido/cuentos/<curso>/<unidad>.js`: la puesta en escena, `{ pasos, escena }`. `pasos[idFrase]` es una lista de cambios de estado: el primero al empezar la frase y los demás en las señales `[a]`, `[b]`… del guion. `escena(s, M)` dibuja el estado. El estado se acumula, así que ir y volver da siempre el mismo dibujo; las respuestas a una opción lo cambian solo mientras se leen.
- En pantalla hay una frase a la vez. En una pregunta quedan la frase y sus opciones; al elegir, queda lo que responde el compañero y lo que pasa en la mesa. Si no era, el botón dice «Elegir otra vez».
- **El sitio del compañero** es `.hc-dice > .mascota[data-mascota][data-curso]`, con `data-expresion` y `Mascota.pose` puestos según el campo `c` del guion. Quien lo anime no toca nada más.
- **La voz** (todavía no hay audio): cada frase lanza `cuento:frase` en `.hc` con `{ unidad, i, cara, voz, marcas, conVoz }`. Quien la reproduzca llama `ev.detail.conVoz()` y después `Holo.cuento.senal('a')` en cada marca y `Holo.cuento.dicho()` al terminar. Sin eso, la frase avanza por tiempo de lectura.

`app/sala/holo-cuento.test.js` recorre todas las frases, señales, apuestas, resultados y pasos: sin claves repetidas, sin textos vacíos y con al menos nueve de cada diez frases moviendo algo.

## Dónde va cada estación

| Estación | En la luz | Debajo (celular) o a la derecha (PC) |
| --- | --- | --- |
| Una idea | La figura del momento | Consigna, controles, alternativas, regla. La acción que sigue, siempre en el mismo lugar |
| Ideas, Ejemplos | La figura de lo que tienes delante; cambia al bajar | La lista, sin tarjetas |
| Ejercicio | La escena, la figura o, si no hay, el enunciado | Pregunta y alternativas; «Comprobar» y «Otro problema» en la barra |
| Lectura | El libro | El texto sobre él; después, las preguntas |
| Glosario | La palabra y su definición simple | Buscador, definición completa, ejemplos y «Ya me la sé» |
| Laboratorio | La mesa 2D o la escena 3D | Mesas, consigna, controles, retos y casos |

### Cuando la figura es alta

`caber()` decide con el alto y el ancho de la figura. Primero baja el disco hasta la mitad de la pantalla. Si ni así su letra llega a 10,5 px, deja de estar de pie: corre con el texto, a todo el ancho, como una hoja que sale del proyector (`h-larga`). Así se leen las hojas de Razonamiento verbal. El `svg` mide justo lo que mide su dibujo: los arrastres de la app convierten px a unidades con su caja.

### El marco de los laboratorios 3D

`nucleo/kit/vivo3d.js` ya pinta sin fondo. El marco es el proyector: el lienzo llena la zona de la figura y se ve sobre la mesa, sin recuadro. Los avisos y «Volver a la vista inicial» van debajo del disco. Un solo lienzo WebGL a la vez: el del holograma es 2D.

## La mesa de cada curso

Es la del salón: el proyector está sobre la mesa de su módulo y detrás se ven sus objetos. `aula.js` corre el encuadre (no la perspectiva) para que la lente caiga donde `Holo.camara` la pide, así que la figura queda de pie sobre el disco y no hay dos imágenes que casar. **Si cambia `CAMARAS`, cambia sola la parada del salón**; las fotos se rehacen con `xvfb-run -a sh herramientas/aula3d/fotos.sh`.

De día la figura es tinta de color sobre un haz blanco. Los colores son los de variable del tema claro y todos pasan 4,5:1 sobre el haz (`holo.test.js`).

## Con el salón

- `Holo.mirar(ctx, curso)` al entrar a `unidad`, `practica`, `lectura` o `camino`; `Holo.apagar()` al salir. Los llama `app/sala/cascara.js`.
- La cámara termina frente al disco: en celular, centrado y al 40 % del alto; en PC, al 37 % del ancho y 72 % del alto. Cuando llega, la cáscara llama a `Holo.llego()` y recién ahí se prende la figura. El texto se puede leer desde antes.
- Si la figura pide el disco más arriba o más abajo, `aula.disco(y)` corre el salón con ella.
- La posición del disco queda en `--h-x`, `--h-y` y `--h-r`.

## Modo plano

El interruptor está en Perfil → Aula → «Pantalla plana». Pone `html[data-pantalla="plana"]`: el holograma no se monta y la app queda con las estaciones de `app/sala/estaciones.js`, con las mismas funciones y sin mesa ni haz. Vale desde la siguiente pantalla.

`html[data-aula="plana"]` es otra cosa: el salón 3D se apaga solo cuando falta WebGL 2 o el equipo es lento. El holograma sigue, porque es un lienzo 2D que se pinta solo cuando algo cambia.

## Sin probar

Celular real de gama baja, equipos con WebGL dentro de este marco, lector de pantalla y alumnos.
