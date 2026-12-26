# La mesa nueva: cómo se pasa una escena 3D

24 dic 2026. Es la estación «Laboratorio» de Física, Química y Geometría dentro de la sala (`docs/sala.md`). El objeto va al centro sobre un plato que gira; la consigna, la lectura y los retos, en paneles alrededor; los controles, grandes y abajo. La mesa es de día, con la ventana al costado, como todo el salón.

## Qué se adapta solo

Una mesa del laboratorio ya es dato: `{ id, titulo, pieza, consigna, controles, dibujo, lectura, invitaciones }`. La cáscara la lee tal como está, así que **no se reescribe nada de la unidad, del motor ni de la pieza**.

| Lo que trae la mesa | En qué se convierte |
| --- | --- |
| `controles` con `opciones` | Un tambor que se gira |
| `controles` con `auto` | La perilla del tiempo, con el botón de seguir y pausar |
| `controles` con número | Una perilla con − y +, en el color de su variable |
| `lectura(v)` | La placa de datos: arriba en celular, a la derecha en PC |
| `consigna`, `invitaciones` | Paneles; en celular, hojas que suben |
| `pieza` con `montar` | El objeto en 3D, con luz, sombra, reflejo, mesa y plato |
| `pieza` sin `montar` | Su dibujo plano, en el mismo lugar |

La luz entra por `op.estudio` de `nucleo/kit/vivo3d.js`. Quita el piso y la pared pintados que algunas piezas traen, mide la figura, le hace un plato de su tamaño y la encuadra en lo que dejan libre los paneles.

## Cómo va el resto

El catálogo tiene 152 mesas 3D: 29 de Física, 28 de Química, 23 de Geometría y 72 de otros cursos. Todas se dibujaron con la luz nueva sin tocar sus archivos. De las 80 de los tres cursos:

- **76 quedan bien como están.** Entre ellas, unas diez traen su propio escritorio o pared (osciladores, tablero de focos, pilas y cubas, banco del pH, banco del laboratorio, prisma con corte…). Son más grandes que el encuadre, así que van directo sobre la mesa, sin plato. Se ven bien; si se quiere una sola mesa, se les quita el escritorio.
- **4 pidieron mano** y ya se retocaron el 25 dic (solo se nota en la mesa nueva, con `h.estudio` o `spec.mesa`):

| Mesa | Qué se hizo |
| --- | --- |
| `fisica.movimiento-parabolico-y-circular/patio-3d` | Piso claro, pelota más grande y sin telón de cielo |
| `fisica.ondas-electromagneticas/onda-lugares-3d` | El cerro y el terreno cuentan para el tamaño del plato (`mesa: { copias: true }`) |
| `quimica.estructura-atomica/atomo-dentro` | El núcleo, un 20 % más grande |
| `geometria.solidos-de-revolucion/region-gira-3d` | La cámara abre más cerca (`mesa: { cerca: 0.74 }`) |

## Cómo pasar una escena

1. Ábrela en el banco de prueba: `app/sala/mesa3d.html?u=<unidad>&m=<mesa>`. Con `&antes=1` sale como hoy.
2. Mírala a 360×780 y a 1366×768. Tres preguntas: ¿el objeto es lo más grande y lo más claro?, ¿algún rótulo tapa lo que explica?, ¿la sombra lo sienta en la mesa?
3. Si trae su propio piso, escritorio o fondo con luz, quítalo solo cuando haya estudio. Los planos pintados sin luz ya se van solos.
4. Más de cuatro controles: revisa que en celular la figura conserve al menos un tercio de la pantalla. 33 de las 152 mesas tienen cinco o más.
5. Una pieza nueva pide sus materiales con `material(color, { shininess, transparent, opacity })`: opacidad menor que 0,75 es vidrio; brillo de 60 o más, metal; el resto, mate. No pone luces ni sombras.

## Presupuesto

`docs/3d.md` pide 20 000 triángulos y 60 llamadas de dibujo por escena. La sombra de verdad dibuja la escena dos veces, así que el tope vale para la escena sin sombra y la mesa nueva baja sola de escalón si se atrasa:

| Escalón | Nitidez | Sombra | Cuándo |
| --- | --- | --- | --- |
| 2 | hasta 2×, 3,6 millones de puntos | 1024 | Solo si se pide (`calidad: 2`) |
| 1 | hasta 1,5×, 1,2 millones | 512 | Al entrar |
| 0 | hasta 1,25×, 0,9 millones | pintada | Si más del 40 % de los cuadros pasa de 27 ms, o con «Ahorro» encendido |

Contando la pasada de sombra: el tanque usa 1 546 triángulos y 29 llamadas; el cilindro, 12 480 y 58; el torno, 12 080 y 87. Las más pesadas de las 152 son `maqueta-tendencias` (30 588 triángulos), `separar-3d` (26 396) y `onda-3d` (113 llamadas).

Medido en una PC con Intel Iris Xe, a 1260×671 y pantalla de 2×: al girar la figura se dibuja a unos 50 cuadros por segundo, y con la animación corriendo, a unos 37 a 45; el peor cuadro, entre 34 y 83 ms (la PC estaba en uso y las medidas varían). El escalón 2 cuesta más y a simple vista casi no se nota la diferencia: por eso se entra en el 1. **No se midió en un celular.** La página de prueba muestra los cuadros por segundo del equipo que la abre (panel «Qué hacer aquí»).

## Fluidez: qué mirar además del promedio

El promedio engaña: la primera versión marcaba 60 cuadros por segundo y se sentía a saltos. `mesa3d-medir.js` cuenta los dibujos distintos, el peor cuadro y los trabajos largos. Lo que se encontró en el tanque y cómo quedó:

| Qué se sentía | Causa | Arreglo |
| --- | --- | --- |
| Un congelamiento de unos 117 ms en cada paso de una perilla | Al rearmar la figura se soltaban los materiales y three.js recompilaba el sombreado | `vivo3d.js` los suelta después de dibujar los nuevos. Vale también para las pantallas de siempre |
| El objeto saltaba de 2 en 2 cm | Los controles van por pasos y la figura iba con ellos | La figura sigue al valor en cada cuadro; los números y los retos usan solo valores del control |
| La animación iba a menos de 30 dibujos por segundo | La cáscara dibujaba uno de cada dos cuadros | Dibuja todos; los textos, 12 veces por segundo |
| Al animar, los cuadros tardaban el doble que al girar | Cada cambio del aro de una perilla repintaba la consola entera (41 ms por cuadro; sin la consola, 20) | El aro, la muesca y el número van en capas propias, y el aro se redibuja solo si se nota. Quedó en unos 24 ms |
| La pantalla se congelaba unos 300 ms al abrir una mesa | El sombreado se compilaba de a un programa | Se compila en paralelo, con la escena apagada mientras tanto |

Regla para una pieza: si una medida obliga a rearmar (`forma` cambia), que `construir` sea barato: sin pintar lienzos que la mesa nueva no muestra (`h.estudio` avisa) y sin crear texturas en cada paso. Mejor todavía, que `mover` la resuelva. Un conteo entero sin unidad no fluye: cambia de golpe, porque «5,4 lados» no existe.

Aparte: con «reducir movimiento» encendido en el sistema, nada arranca solo ni sigue girando al soltarlo. Es a propósito.

## Archivos

`app/sala/mesa3d.js` (la cáscara), `mesa3d-luz.js` (luz, mesa y encuadre), `mesa3d-controles.js` (tambor y perillas), `mesa3d-sala.js` (el enchufe; guarda retos y casos donde los guarda `app/teoria.js`), `mesa3d.css`, `mesa3d.html` (banco) `mesa3d-medir.js` (fluidez) y `mesa3d-empacar.js` (arma una página suelta de un solo archivo).

## Pendiente

- Las ideas sin mesa propia aportan su juego al laboratorio de siempre; en la mesa nueva todavía no salen.
- Poner nombre a un caso guardado y deshacer cuando se quita.
- Las mesas planas pierden los arrastres sobre la figura.
