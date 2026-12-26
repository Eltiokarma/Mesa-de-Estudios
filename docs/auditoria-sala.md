# Auditoría de la sala en 3D (25 dic 2026)

El salón, los ocho cursos y el holograma, contra los criterios de oficio de Gerson sobre lugares en 3D, cámara, luz, páginas con 3D y aprendizaje. Aquí van la falla, el arreglo y cómo se comprobó. Los criterios viven en su repositorio de skills y no se copian.

**Antes de esta auditoría el salón se hizo sin esos criterios.** Se usaron los de interfaz y movimiento; el de mundos en 3D no estaba en la cuenta.

## Cómo se miró

`herramientas/aula3d/correr.js` corre `app/sala/aula.js` con el mismo three.js, los mismos sombreadores y los mismos archivos que baja el alumno, sobre WebGL 2 por software y sin navegador. Dice cuántos triángulos y llamadas de dibujo cuesta cada vista. No mide fluidez: el procesador de esa máquina no es una tarjeta de video. Reemplaza a `mirar.py`, que imitaba el salón en Blender: por eso nadie vio antes la falla 1.

## Lo que se encontró

Gravedad para el alumno: **alta**, no ve o no llega; **media**, se cansa o se confunde; **baja**, se ve menos cuidado.

| # | Falla | Gravedad | Arreglo |
| --- | --- | --- | --- |
| 1 | En «Todo el salón», el piso de seis cursos salía negro: la sombra de contacto se dibujaba encima de la tarima | Alta | Esa capa se quitó. La sombra de cada mueble viene en la luz del piso |
| 2 | 192 mil triángulos y 59 llamadas de dibujo en la primera vista; el tope de partida para un celular modesto es 80 mil y 100 | Alta | De lejos, cada curso es una malla de 4 a 8 mil triángulos con su propia textura; la fina se dibuja solo en el curso que se visita. Queda en 77 mil y 51 |
| 3 | La luz no tenía dueño: atardecer en las ventanas y ni un rayo adentro; todo parejo, sin sombras largas | Alta | Un solo sol, a 24° y desde el oeste, para el salón y los ocho cursos; cada curso con su foco a la vista (`luz.py`) |
| 4 | En gris y en chico, cerca, medio y fondo eran la misma mancha | Media | Piso oscuro adelante, cursos en claro, pizarra iluminada al fondo y aire que aclara lo lejano |
| 5 | Cada curso se horneaba en un cuarto de mentira, con sombras que no eran de sus vecinos | Media | Se hornea con el salón entero alrededor |
| 6 | La caminata más larga iba a unos 8 m/s y duraba 2,6 s; a pie, a 3,2 m/s y frenando en seco | Media (marea) | Viajes de 1,4 a 4,8 s que frenan más lento de lo que arrancan; un toque los termina. A pie, 1,4 m/s, y hasta 2,8 si se mantiene la tecla |
| 7 | El haz del proyector era un cono amarillo macizo: tapaba el pasillo | Media | Medio metro de alto y mucho más tenue |
| 8 | Las banderolas usaban los colores de los cursos como adorno | Media | Cada una lleva el color del curso que tiene debajo; al centro, papel crema |
| 9 | El piso era una lámina naranja sin brillo | Baja | Madera gastada por donde se camina, que refleja ventanas, pizarra y campanas |
| 10 | El salón podía ser de cualquier parte y por las ventanas no había nada | Baja | Un cerro y azoteas con fierros en espera y tanques. Es un barrio inventado del altiplano |
| 11 | Las mesas de los cursos estaban vacías, como de catálogo | Baja | Un cuaderno abierto y una cosa de ese curso, sin tapar el holograma |
| 12 | Nada se movía en el aire | Baja | Motas de polvo solo dentro de los rayos de sol; quietas con «reducir movimiento» |
| 13 | Se veía el vacío entre la pared del fondo y el techo | Baja | El tímpano miraba para afuera |
| 14 | En celular, la vista de la pizarra la cortaba por los dos lados | Media | La cámara se aleja hasta que entra entera |
| 15 | En la pizarra, «Razonamiento matemático» pisaba su barra y un 100 % en la segunda columna se salía del marco | Media | Barras más cortas y un ancho tope para el nombre y el porcentaje |

## Antes y después

| | Antes | Ahora |
| --- | --- | --- |
| Triángulos en la primera vista | 192 689 | 76 645 |
| Llamadas de dibujo | 59 | 51 |
| Lo que baja al entrar | 2 285 KB | 1 544 KB |
| Gris medio de lo cercano, a 168 px (0 a 255) | 122 | 71 |
| Gris medio de los cursos | 119 | 103 |

## Realidad virtual y aumentada

- **Lentes de realidad virtual: no.** La evidencia que hay es que sumergir no mejora lo que se aprende por sí solo (efecto mediano −0,10 en nueve comparaciones), y los alumnos entran con el celular.
- **Realidad aumentada: solo donde el tamaño real o darle la vuelta explica algo.** Candidatos: los sólidos de Geometría y las moléculas de Química. Es una propuesta: no está hecha. En iPhone pide otro formato de archivo que en Android.
- Lo que sí se aplicó de ese criterio: primero el texto y el dibujo; el 3D llega después, y quien no puede con él ve la pantalla plana con las mismas funciones.

## Lo que queda

- Ver el salón en un navegador y en un celular reales, y medir su fluidez ahí.
- Que alguien que no conoce la app diga, con los letreros tapados, qué curso es cada módulo.
- *(26 dic)* La mesa del holograma era de noche y el salón de tarde: ya son la misma imagen, y de día. Las cifras de gris de arriba son de la versión de tarde.
