# Laboratorio: el molde de la pantalla y su auditoría

22 de diciembre de 2026, rama `claude/laboratorio-pantalla`. Pedido de Gerson mirando «Caja de masa variable» de Estática en computadora: «manipulas las variables en una palanca que está abajo y arriba ya no viste nada». Este documento dice cómo es ahora la pestaña «Laboratorio» de la teoría, por qué, cómo se comprueba y qué falta. Vale para todas las unidades: es una sola pantalla (`laboratorio()` y `montarJuego()` en `app/teoria.js`, bloque «Laboratorio: banco de trabajo» al final de `app/estilos.css`).

## El molde

La pantalla es un banco de trabajo con tres zonas, en este orden de atención:

1. **Barra de la mesa** (`.lab-mesa`). Un renglón chico dice «Mesa 4 de 6 · Idea 3 · Rozamiento estático y cinético»; debajo, el nombre de la mesa con «Cambiar» y dos flechas para pasar a la mesa vecina. «Cambiar» abre la lista agrupada por idea (lo que pidió Gerson el 16 nov), pero cada mesa sale una sola vez: bajo su primera idea, con «también de las ideas 5 y 6» al lado. Una idea cuya mesa está bajo otra dice «Se juega en «…» (idea 2)», sin repetir el botón. El juego propio de una idea se llama «El juego de esta idea».
2. **La vista** (`.lab-vista`): el dibujo y, pegada debajo, su lectura. Queda fija mientras se mueven los controles: a la izquierda en pantalla ancha, arriba en celular y tableta. El alto máximo del dibujo (`--lab-fig`) lo calcula `medirVista()` para que dibujo, lectura y controles entren juntos; el alto reservado para la lectura solo crece, así el dibujo no baila al deslizar. Las escenas 3D leen ese mismo tope (`nucleo/kit/vivo3d.js`).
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

«Antes» es el árbol `b7d2705` medido con el mismo barrido. «Primera pantalla lista» = al entrar se ve el dibujo entero y el primer control completo.

Otros números (1366×768): botones por mesa, antes 10 a 45 (mediana 20); ahora 8 a 37 (mediana 15). Un solo botón principal en las 833. Mesas con algún control apagado en su caso inicial: 11; en algún caso, 19 (lista abajo).

Arrastre con dedo real (protocolo de Chrome) en 360, 390 y tableta, y con ratón en 1366: la manija sigue al dedo, la lectura cambia y la página no se desplaza. Regresión de lo que comparte estilos: «Lee» y «Juega» de cuatro unidades, la lista de ideas, Ejemplos y Glosario, comparados píxel a píxel contra el árbol anterior en 1366 y 360: iguales, salvo 2 px en «Juega» con arrastre (ver «De paso»).

Pruebas: `npm test` entero, 16 931 pasan y 2 fallan. Las dos fallas son de `contenido/teoria/animacion-quimica-a.test.js` (mol-y-composicion y reacciones-y-balance: «la lectura no se mueve con la animación») y ya fallaban igual en el árbol `b7d2705`, antes de este trabajo; son de contenido y no se tocaron.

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

Todas quedan resueltas por la pantalla, sin declarar nada en `contenido/`. Dos avisos para la auditoría de contenido («Laboratorio · auditoría de contenido y 2D o 3D»):

- En `fisica.dinamica` · `ascensor-libre`, el control animado `t` no cambia nunca el dibujo ni la lectura: la mesa tiene «Seguir» y «Velocidad» para una animación que no mueve nada. Ahora sale apagado.
- La prueba es un muestreo. Si un control solo importa cuando otros dos están a la vez lejos de su inicio, podría salir apagado por error; en ese caso se declara `actua` en el control. No encontré ninguno, pero no revisé las 19 mesas a mano.

## De paso

- El aviso «Arrastra los círculos de la figura…» (`p.te-pista`) heredaba por error el fondo verde y el borde del botón «Pista» del reto (misma clase). Corregido también en «Juega» (por eso los 2 px).
- `herramientas/revisar-teoria.js` elegía la mesa con el selector viejo; ahora abre «Cambiar».

## Lo que no quedó resuelto

- **Primera pantalla en celular de 360 px:** 37 mesas no muestran el primer control completo al entrar (consigna larga o dibujo alto); el dibujo sí se ve entero. En 390 px, 8.
- **Un control que deja de actuar se pliega** y lo que está debajo sube. Pasa solo al cambiar de caso, que es una acción del alumno; no se midió si confunde.
- **Opciones sueltas** que no aplican dentro de un control que sí actúa: la prueba mira el control entero, no cada opción.
- **El resaltado por color en el dibujo** no alcanza a las piezas que pintan con clases o estilos en vez de atributos `stroke`/`fill`, ni a las escenas 3D.
- **Casos guardados y mascota** quedan debajo del banco: en computadora, «Guardar» avisa en el panel, pero la miniatura del caso aparece abajo y hay que bajar para verla.
- **No se probó** con personas, en un teléfono físico, en Safari ni Firefox (solo Chromium), con lector de pantalla, ni con el teclado en pantalla abierto. El 3D se vio con SwiftShader (sin GPU).
- «Juega» y «Mira» de cada idea tienen la misma falla que tenía el laboratorio (ver abajo). No se tocaron.

## Fallas vistas en las otras pestañas (para la etapa siguiente)

Sin arreglar; capturas en la página de entrega.

1. **«Juega» de cada idea, computadora:** el dibujo va en la columna derecha sin fijar; al usar el último control de «Rozamiento» (Estática) quedó de −35 a 253 px, cortado arriba. Es la misma falla del laboratorio.
2. **«Juega», celular:** el dibujo fijo tapa la lectura (lectura de 142 a 194 px, debajo del dibujo de 6 a 229 px).
3. **Cabecera del tema en celular:** «Estática: equilibrio y torque» ocupa tres renglones y unos 110 px en todas las pestañas.
4. **Ideas, computadora:** la tarjeta se queda en 860 px de ancho aunque sobre pantalla, y el dibujo sale chico al lado del texto; en celular, la píldora «Sigue aquí» parte el título en tres renglones.
5. **Ejemplos:** con las ideas sin predecir, la pestaña abre casi vacía, con seis fichas «tras predecir» y un botón que manda a otro lado.
6. **Ejercicios, computadora:** la tarjeta «Práctica» ocupa media pantalla y deja la otra mitad vacía; «Más mesas del tema» usa «mesas» para los módulos de ejercicios, la misma palabra del laboratorio.
7. **«Predice», computadora:** en el dibujo del ropero, «P = 500 N» pisa «el piso frena: ?» (es de contenido; va para la otra auditoría).
8. El aviso «Las palabras con puntos debajo se tocan» reaparece en cada momento hasta cerrarlo y empuja el contenido.
