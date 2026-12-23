# Laboratorio: el molde de la pantalla y su auditoría

22 de diciembre de 2026, rama `claude/laboratorio-pantalla`. Pedido de Gerson mirando «Caja de masa variable» de Estática en computadora: «manipulas las variables en una palanca que está abajo y arriba ya no viste nada». Este documento dice cómo es ahora la pestaña «Laboratorio» de la teoría, por qué, cómo se comprueba y qué falta. Vale para todas las unidades: es una sola pantalla (`laboratorio()` y `montarJuego()` en `app/teoria.js`, bloque «Laboratorio: banco de trabajo» al final de `app/estilos.css`).

## El molde

La pantalla es un banco de trabajo con tres zonas, en este orden de atención:

1. **Barra de la mesa** (`.lab-mesa`). Un renglón chico dice «Mesa 4 de 6 · Idea 3 · Rozamiento estático y cinético»; debajo, el nombre de la mesa con «Cambiar» y dos flechas para pasar a la mesa vecina. «Cambiar» abre la lista agrupada por idea (lo que pidió Gerson el 16 nov), pero cada mesa sale una sola vez: bajo su primera idea, con «también de las ideas 5 y 6» al lado. Una idea cuya mesa está bajo otra dice «Se juega en «…» (idea 2)», sin repetir el botón. El juego propio de una idea se llama «El juego de esta idea».
2. **La vista** (`.lab-vista`): el dibujo y, pegada debajo, su lectura. Queda fija mientras se mueven los controles: a la izquierda en pantalla ancha, arriba en celular y tableta. El alto máximo del dibujo (`--lab-fig`) lo calcula `medirVista()` para que dibujo, lectura y controles entren juntos; el alto reservado para la lectura solo crece, así el dibujo no baila al deslizar. Las escenas 3D leen ese mismo tope (`nucleo/kit/vivo3d.js`). En una columna la letra manda (23 dic): el alto parte en 42 % de la pantalla, sube hasta la mitad si con eso la letra más chica llega a 11 px, y no cede ante el control más de lo que la letra aguanta. La cuenta está en `banco()` de `app/teoria.js`; los `42dvh` de los estilos son solo el valor de arranque.
3. **El panel** (`.lab-panel`): la consigna, el aviso de arrastre, los controles, la leyenda de símbolos, el reto y, al final, «Guardar este caso» (el único botón principal) con «Volver al inicio» al lado. Los casos guardados y la mascota van debajo del banco.

Reglas del molde:

- **Dos columnas** desde 1080 px de ancho (y en un celular echado); debajo de eso, una columna con la vista fija arriba. La media es la misma en el CSS y en `ANCHA_LAB` (`app/teoria.js`).
- **Primera pantalla.** En pantalla ancha el banco entra sin desplazar la página. En celular y tableta, al entrar la página baja sola hasta la barra de la mesa (la cabecera del tema y las pestañas ocupan más de 200 px a 360 px de ancho); si aun así el primer control no entra, el dibujo cede alto, hasta 200 px o tres cuartos de su alto (una escena 3D, hasta 220 px de lienzo).
- **Un control que no actúa no se muestra como activo.** `Teoria.actuan(mesa, valores)` (`nucleo/teoria.js`, prueba `nucleo/teoria-actuan.test.js`) prueba cada control con las opciones como están y los deslizadores en su inicio, su mínimo y su máximo, y además con cada uno de los otros recorriendo su rango: si moverlo no cambia el dibujo, la lectura ni una manija en ninguna de esas situaciones, el control queda en un renglón apagado con «No cambia nada en este caso.». Depende solo del caso elegido, así que no salta mientras se desliza. Un control puede decirlo él mismo con `actua: valores => boolean`, que manda sobre la prueba (el validador exige que sea función). Hoy ninguna mesa lo declara: la prueba automática alcanza y no hubo que tocar `contenido/`.
- **Un color por variable, a la vista.** El control con `color` pinta su barra y su valor de ese color (`--cv`), el mismo de la letra en la lectura y del trazo en el dibujo. Mientras se usa ese control, el dibujo resalta lo que lleva ese color (`.te-labo[data-var]`; funciona en las piezas que escriben `stroke="var(--c-…)"` o `fill="var(--c-…)"`). En la lectura, el trozo que cambió lleva un borde que se apaga en 0,9 s; no se marca lo que mueve la animación sola.
- **Arrastres.** Las manijas laten tres veces al abrir la mesa, hasta el primer arrastre (no con movimiento reducido), y el aviso «Arrastra los círculos…» va arriba de los controles.
- **Muchos controles.** Con cinco deslizadores o más, en dos columnas cada uno va en un renglón (nombre, −, barra, +, valor). Si igual no entran, la página se desplaza y la vista sigue fija: no se esconde ningún control.
- Lo que un dibujo deja salir de su marco se recorta a 24 px (`overflow:clip`): antes un rectángulo invisible de la figura podía tapar un botón del panel.

Por qué esta solución y no otra: el problema no era el `sticky` que faltaba en computadora, era que la pantalla no tenía un lugar fijo para lo que se mira. Fijar la vista y medir su alto contra la pantalla resuelve las 833 mesas con una sola regla, sin regiones con desplazamiento propio (que en el celular atrapan el dedo) y sin tocar el contenido.

## Auditoría: qué se midió

Herramientas en `herramientas/laboratorio/` (sirve la app con `python3 -m http.server 4174` desde la raíz):

- `barrer.js` abre las 833 mesas de las 158 unidades en cada pantalla. Para cada cosa que se toca (cada deslizador con sus − y +, cada botón de un grupo de opciones) la lleva a la vista como lo haría una persona (lo mínimo; si queda tapada, centrada) y comprueba que el dibujo entero, la lectura y ese control estén dentro de la pantalla y sin nada encima (descontando la barra de navegación del celular). Anota también la primera pantalla, los botones y los controles apagados.
- `capturar.js` usa toques reales de Playwright (ratón en computadora, dedo en celular) sobre doce mesas de muestra: entrada, último control y una tira de seis cuadros moviéndolo.

Punto 1 del encargo, mesas que pasan de 833:

| Pantalla | Antes | Ahora | Primera pantalla lista, ahora |
| --- | --- | --- | --- |
| Computadora 1366×768 | 24 | 833 | 833 |
| Computadora 1333×790 | 33 | 833 | 833 |
| Computadora 1920×1080 | 457 | 833 | 833 |
| Tableta echada 1180×820 | 40 | 833 | 833 |
| Tableta 820×1180 | 524 | 833 | 833 |
| Celular 390×844 | 89 | 833 | 825 |
| Celular 360×780 | 36 | 833 | 796 |

«Antes» es el árbol `b7d2705` medido con el mismo barrido. Segunda etapa (834 mesas, tras los cambios de contenido y con los huecos más apretados en una columna): pasan 834 de 834 en las siete pantallas; primera pantalla lista, 834 en computadora y tabletas, 827 en 390×844 y 802 en 360×780. «Primera pantalla lista» = al entrar se ve el dibujo entero y el primer control completo.

Otros números (1366×768): botones por mesa, antes 9 a 43 (mediana 19); ahora 8 a 37 (mediana 15). Un solo botón principal en las 833. Mesas con algún control apagado en su caso inicial: 11; en algún caso, 19 (lista abajo).

Arrastre con dedo real (protocolo de Chrome) en 360, 390 y tableta, y con ratón en 1366: la manija sigue al dedo, la lectura cambia y la página no se desplaza. Regresión de lo que comparte estilos: «Lee» y «Juega» de cuatro unidades, la lista de ideas, Ejemplos y Glosario, comparados píxel a píxel contra el árbol anterior en 1366 y 360: iguales, salvo 2 px en «Juega» con arrastre (ver «De paso»).

Pruebas de la segunda etapa: la suite entera en tres trozos paralelos sobre el commit `8658fe9`, 16 947 pasan y 0 fallan (después solo cambiaron documentos y la herramienta de barrido). Primera etapa: `npm test` entero, 16 931 pasan y 2 fallan. Las dos fallas son de `contenido/teoria/animacion-quimica-a.test.js` (mol-y-composicion y reacciones-y-balance: «la lectura no se mueve con la animación») y ya fallaban igual en el árbol `b7d2705`, antes de este trabajo; son de contenido y no se tocaron.

## Mesas con controles que no actúan en algún caso

`node herramientas/laboratorio/inactivos.js` recorre todos los casos (las combinaciones de opciones) de las 1349 mesas y juegos. Salen 19, entre ellas las cuatro que nombró Gerson:

- `algebra.exponenciales-y-logaritmos` · `pasos-3d`: b (2 de 4 casos)
- `aritmetica.magnitudes-proporcionales` · `parejas-3d`: h (3 de 4 casos)
- `aritmetica.probabilidades` · `tres-dados`: s (4 de 8 casos)
- `fisica.dinamica` · `ascensor-libre`: t (nunca actúa)
- `fisica.electrostatica` · `cargas-espacio`: r (1 de 5 casos)
- `fisica.gravitacion` · `juego-orbita-circular`: t (3 de 4 casos)
- `fisica.induccion-electromagnetica` · `juego-lenz`: t (2 de 6 casos)
- `fisica.vectores` · `flechas-espacio`: b (4 de 8 casos)
- `geometria.geometria-del-espacio` · `varilla-diedro-3d`: phi (1 de 2 casos), p (1 de 2 casos), a (1 de 2 casos), L (1 de 2 casos)
- `geometria.longitud-y-areas-circulares` · `redondos-3d`: R (3 de 5 casos)
- `geometria.poligonos-regulares` · `poligonos-3d`: k (3 de 4 casos)
- `geometria.simetria` · `dos-espejos`: t (1 de 2 casos), d (1 de 2 casos)
- `quimica.equilibrio-quimico` · `juego-le-chatelier`: m (2 de 6 casos)
- `quimica.materia-y-energia` · `juego-sustancia-mezcla`: t (3 de 5 casos)
- `quimica.mol-y-composicion` · `moles-3d`: m (20 de 25 casos), t (15 de 25 casos), n (15 de 25 casos)
- `quimica.recursos-naturales` · `plantas-3d`: w (2 de 4 casos), r (2 de 4 casos), T (3 de 4 casos)
- `razonamiento-matematico.juegos-recreativos` · `dados-y-cerillas-3d`: n (1 de 4 casos)
- `razonamiento-matematico.traslados-y-puntos-cardinales` · `ruta-en-la-maqueta`: e (3 de 12 casos), n (3 de 12 casos), k (3 de 12 casos)
- `trigonometria.coordenadas-polares-y-complejos` · `polares-3d`: m (6 de 9 casos), n (6 de 9 casos), r (3 de 9 casos)

Todas quedan resueltas por la pantalla, sin declarar nada en `contenido/`. Revisión (segunda etapa): `node herramientas/laboratorio/inactivos.js --verificar` recorre la grilla de cada mesa con las opciones del caso fijas y busca un punto donde el control apagado sí cambie algo: no encontró ninguno. Además, la misión y los retos cuentan: un control que solo decide si se cumplen, actúa. Dos avisos para la auditoría de contenido («Laboratorio · auditoría de contenido y 2D o 3D»):

- En `fisica.dinamica` · `ascensor-libre`, el control animado `t` no cambia nunca el dibujo ni la lectura: la mesa tiene «Seguir» y «Velocidad» para una animación que no mueve nada. Ahora sale apagado.
- La prueba es un muestreo. Si un control solo importa cuando otros dos están a la vez lejos de su inicio, podría salir apagado por error; en ese caso se declara `actua` en el control. La verificación sobre la grilla no encontró ninguno (en grillas de más de 3000 puntos recorre una muestra pareja).

## De paso

- El aviso «Arrastra los círculos de la figura…» (`p.te-pista`) heredaba por error el fondo verde y el borde del botón «Pista» del reto (misma clase). Corregido también en «Juega» (por eso los 2 px).
- `herramientas/revisar-teoria.js` elegía la mesa con el selector viejo; ahora abre «Cambiar».

## «Juega» y «Mira» de cada idea (segunda etapa, 22 dic)

Los dos momentos usan el mismo banco (`banco()` en `app/teoria.js`, compartido con el laboratorio; clase `te-banco`). El orden de los momentos y la regla 3 (jugar, predecir, ver) no cambiaron.

- Al entrar a «Juega» o «Mira», la caja de la figura queda fija (arriba en una columna; en su columna derecha desde 900 px) y la lectura se muda adentro de ella; al salir vuelve a su sitio. Los otros momentos no cambian: comparados píxel a píxel en cuatro unidades, la única diferencia es el orden al azar de las alternativas.
- La tarjeta sube al borde de la pantalla al entrar. En «Mira», si el texto del primer paso no entra sobre la barra «Atrás / Siguiente», sube un poco más; y si el texto de un paso es más alto que el hueco bajo el dibujo, el dibujo cede (`caber()`), con los mismos pisos del laboratorio.
- «Juega» recibe lo mismo que el laboratorio: controles que no actúan apagados, color de la variable en el control, resaltado en el dibujo y en la lectura, manijas que laten. En una columna la leyenda de símbolos baja después de los controles.
- Un solo botón principal: el de avanzar.

Barrido (`node herramientas/laboratorio/barrer.js --que juega|mira`), ideas que pasan de 847. «Juega»: dibujo, lectura y cada control juntos. «Mira»: en cada paso, dibujo, texto del paso y botón de avanzar juntos.

| Pantalla | «Juega» antes | «Juega» ahora | «Mira» antes | «Mira» ahora |
| --- | --- | --- | --- | --- |
| Computadora 1366×768 | 803 | 847 | 705 | 847 |
| Computadora 1333×790 | 815 | 847 | 756 | 847 |
| Computadora 1920×1080 | 847 | 847 | 842 | 847 |
| Tableta echada 1180×820 | 819 | 847 | 811 | 847 |
| Tableta 820×1180 | 740 | 847 | 604 | 847 |
| Celular 390×844 | 195 | 847 | 0 | 847 |
| Celular 360×780 | 71 | 847 | 0 | 846 |

En el celular, «Juega» empieza con la consigna y la misión (hay que leerlas antes de tocar nada), así que el primer control casi nunca entra en la primera pantalla; el dibujo queda fijo apenas se baja. La única que no pasa es «Mira» de `trigonometria.arcos-multiples` · `tangente-doble` en 360×780: el texto de su último paso mide 371 px, más que el hueco bajo el dibujo, y hay que bajar un poco para terminar de leerlo. En «Mira», «antes» da 0 en los celulares porque el texto del primer paso nunca entraba en la primera pantalla.

## Lo que no quedó resuelto

- **Primera pantalla del laboratorio en celular de 360 px:** eran 37 mesas sin el primer control completo al entrar; con los huecos más apretados quedan 32 (consigna larga o dibujo alto; el dibujo ya cedió lo que puede). En 390 px, 7.
- **Un control que deja de actuar se pliega** y lo que está debajo sube. Pasa solo al cambiar de caso, que es una acción del alumno; no se midió si confunde.
- **Opciones sueltas** que no aplican dentro de un control que sí actúa: la prueba mira el control entero, no cada opción.
- **El resaltado por color en el dibujo** no alcanza a las piezas que pintan con clases o estilos en vez de atributos `stroke`/`fill`, ni a las escenas 3D.
- **Casos guardados y mascota** quedan debajo del banco: en computadora, «Guardar» avisa en el panel, pero la miniatura del caso aparece abajo y hay que bajar para verla.
- **No se probó** con personas, en un teléfono físico, en Safari ni Firefox (solo Chromium), con lector de pantalla, ni con el teclado en pantalla abierto. El 3D se vio con SwiftShader (sin GPU).

## Las otras pestañas

La auditoría de Ideas, Ejemplos, Glosario y los ejercicios, con lo que se arregló y las propuestas para Gerson, está en `docs/pantallas.md`.

## Lo guardado en un juego que salió del laboratorio (22 dic)

Cuando una mesa nueva ocupa una idea, el juego de esa idea sale del laboratorio. Si el alumno guardó casos ahí, el juego le vuelve a aparecer, solo a él, con sus casos; los demás ven el laboratorio de siempre. Vale para cualquier unidad y no hay que escribir nada al agregar una mesa.

- El juego de una idea se guarda como `<idea>` o como `juego-<idea>`: los dos ids cuentan como el mismo juego, también con `laboratorioJuegos: 'id-de-idea'`. Si una mesa propia de la unidad usa ese id, el id es de la mesa.
- No se reescribe lo guardado. La regla está en `Avance.juegosGuardados` (`nucleo/avance.js`) y `mesasDelAlumno` (`app/teoria.js`); la prueba, en `nucleo/juegos-guardados.test.js`.
- Los juegos no traen retos. Una mesa **propia** que sale (con su id y sus retos) sí necesita su línea de `mesaRetirada` en `nucleo/avance.js`, y solo pasan los retos que en la mesa nueva valen lo mismo.
