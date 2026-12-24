# Los cursos 2D dentro de la sala 3D

24 dic 2026. Molde para Aritmética, Álgebra, Trigonometría, Razonamiento matemático y Razonamiento verbal. Depende de `docs/sala.md`; los cursos 3D tienen el suyo.

**La regla:** lo que se lee va de frente, quieto y a su tamaño. La profundidad solo hace tres trabajos: **separa** lo que está encimado, **guarda** lo que ya pasó y lo **trae** para comparar. Si no hace uno de los tres, no va. Los cursos 2D no usan WebGL.

## Qué hace la profundidad en cada tipo

Las 518 ideas de los cinco cursos caen en uno de estos tipos según la pieza que las dibuja (`TIPOS` en `app/sala/plano.js`).

| Tipo | Ideas | Qué hace la profundidad | Qué sale solo |
| --- | --- | --- | --- |
| Gráfica | 181 | El dibujo se abre en láminas (ejes, curva, recta, cortes) y un hilo une cada punto con ellas | 115 traen tres capas o más; las otras 66 quedan de frente |
| Cantidades | 153 | El caso anterior queda detrás; «Comparar» pone los dos de frente | Todas las que cambian con controles |
| Lectura | 82 | La hoja no se mueve; solo se levanta la oración que sirve de prueba | 72 salen como hoja de texto; 10 quedan con su dibujo (gráfico, tabla u otra pieza) |
| Ecuaciones | 64 | Cada paso queda guardado detrás del que se lee; un botón los trae al frente | Todas, si el paso trae `ecuacion` |
| Suposiciones | 38 | Cada suposición es una tablilla; la que choca se hunde y se tacha | 5, de `rm-veraz`; las otras 33 quedan con su dibujo |

## Dónde no ayudó

- **Inclinar un texto o una ecuación:** se lee peor y no explica nada. Con las láminas abiertas, los rótulos se apagan y sus nombres van de frente, abajo.
- **Separar un conteo por colores:** rompe el «por cada», que es lo que hay que ver. Solo sirve comparar antes y ahora.
- **Pasar una tabla de casos a tarjetas sueltas:** se compara por columnas, así que siguen siendo filas alineadas.
- **Láminas en figuras con dos capas:** abrirlas no muestra nada nuevo. Por eso la palanca solo sale con tres o más.
- **Lectura larga:** la profundidad no la hace más fácil. Lo que ayuda es el papel claro, la letra de 18 px y tener la prueba al lado de la explicación.

## Cómo se aplica a una unidad

El contenido no se toca. `app/teoria.js` dibuja en dos sitios con `fig.innerHTML = P.dibujar(datos, estado)`: la función `dibujar` y `pintarJ`. Con la sala encendida, esos dos pasan a:

```js
const V = Plano.vista(fig);            // una vez por figura
V.pintar(P, dib.datos, dib.estado || {}); // en vez de fig.innerHTML = P.dibujar(…)
if (V.separable()) …                   // ofrece la palanca: V.separar(0..1)
Plano.rastro(el).pintar(pasos);        // pasos ya vistos: [{ rotulo, html }]
```

Así se conservan el avance, la medición, el glosario y el sonido, que ya viven en `app/teoria.js`. Las piezas con `montar` (vivas) siguen por su camino.

Si se crea una pieza nueva:

1. Ponla en su tipo en `TIPOS`. Sin tipo se ve de frente y la prueba avisa.
2. Si es gráfica y los nombres generales no le calzan, agrégala a `NOMBRES_DE` («Curva», «Cortes»).
3. Corre `node --test app/sala/plano.test.js`: revisa que las láminas tengan todo el dibujo una sola vez, que la hoja traiga todas las oraciones y que ninguna figura quede en blanco.

## Lo que se hace a mano

- Una tablilla para `rm-orden`, `rm-certeza`, `rm-flujo`, `alg-logica` y `arit-encomienda`: cada una guarda sus casos de otra forma y pide su adaptador.
- Los nombres de las láminas en las piezas que no están en `NOMBRES_DE`.
- Mirar la pantalla «Juega» si la idea tiene tres controles o más: en el celular van debajo del dibujo, porque fijos lo tapan.

## Cómo revisar

`app/sala/plano-muestra.html` recorre una unidad real por tipo. `node herramientas/sala/empaquetar-muestra.js salida.html` la junta en un archivo que se abre sin servidor. Con `#visor=360x780;u-0-2-mira-3;u-4-1-mira-3` se ven varias pantallas a la vez con su letra más chica, su peor contraste y si algo se sale del ancho; lo que sigue a cada `!` se toca antes de medir.

Medido el 24 dic en 360 × 780 y 1366 × 768: ninguna letra baja de 13 px y el texto corrido no baja de 16; el contraste no baja de 5:1. Queda fuera lo que la pieza apaga a propósito (las cajas ya quitadas de la balanza) y las miniaturas de la entrada, que son adorno.

**Sin comprobar:** un celular de verdad, un lector de pantalla y alumnos. Que la profundidad ayude a entender es una hipótesis: se prueba con la misma idea en 3D y en «Plano», y una pregunta nueva sin dibujo.
