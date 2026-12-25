# El plano del aula (versión 1, 25 dic 2026)

Lo que comparten el salón, los ocho módulos y el holograma. La fuente es `herramientas/aula3d/plano.py`; `python3 herramientas/aula3d/plano.py` escribe `app/sala/aula/plano.json`, que lee la app.

## Medidas y ejes

- 1 unidad = 1 metro. En la app: **y arriba, el frente de cada módulo hacia +z, origen en el piso al centro de su planta.** En Blender es lo mismo con z arriba y el frente hacia −y: `(x, y, z)` de Blender es `(x, z, −y)` en la app.
- Salón: 13,6 de ancho, 29 de largo y 4,8 de alto. La puerta está en el sur (y = 0 en Blender); al fondo va la pizarra del avance.
- Módulo: **4,4 de ancho × 3,4 de fondo × 3,0 de alto como máximo**, con tarima de 6 cm. El piso, las paredes, el techo y el letrero colgante con el nombre del curso son del salón.
- Pasillo central libre: unos 3,7 m. Entre módulos vecinos queda un paso libre.

## Sitios

Dos hileras de cuatro. Cada módulo mira al pasillo y 20° hacia la puerta, para que se vea al entrar.

| Fila (distancia a la puerta) | Oeste (izquierda) | Este (derecha) |
| --- | --- | --- |
| 8,2 m | Aritmética | Geometría |
| 13,6 m | Álgebra | Trigonometría |
| 19,0 m | Razonamiento matemático | Física |
| 24,4 m | Razonamiento verbal | Química |

La izquierda va de los números al razonamiento; la derecha, de las figuras a las ciencias. Los vecinos son parientes. La mesa del alumno está a 3,6 m de la puerta, al centro.

## Paleta

Son las cinco de la tarde. El sol entra bajo por las ventanas del oeste, a 24° de altura, y deja la forma de cada ventana en el pasillo; cada curso tiene su foco, a la vista en el tijeral; la pizarra del fondo es lo más claro, porque hacia allá se camina. En la sombra manda el azul del cielo. Todas las luces están en `herramientas/aula3d/luz.py`, con su razón.

| Curso | Mampara | Mueble | Acento | Luz | Comparte |
| --- | --- | --- | --- | --- | --- |
| Aritmética | `#a8541f` | roble `#c99a5f` | `#f2b13c` | `#f5c56f` | mesón de carpintero con Álgebra |
| Álgebra | `#1f4f86` | roble `#c99a5f` | `#4f9be8` | `#9ccbff` | mesón con Aritmética |
| Razonamiento matemático | `#6e6a1c` | `#b98a52` | `#d9cf3f` | `#e8dc7a` | repisa con Razonamiento verbal |
| Razonamiento verbal | `#12595c` | nogal `#7d5233` | `#37b7bd` | `#86dbe0` | repisa con Razonamiento matemático |
| Geometría | `#99405a` | haya `#d9b98c` | `#ee7f95` | `#ffb3bd` | mesa de dibujo y latón con Trigonometría |
| Trigonometría | `#a84a2a` | haya `#d9b98c` | `#f08a52` | `#ffb58a` | mesa de dibujo y latón con Geometría |
| Física | `#3f3a8a` | tablero negro `#3a3530` y acero | `#8f86f0` | `#b9b4ff` | mesa de laboratorio con Química |
| Química | `#1c6146` | tablero negro `#3a3530` y acero | `#45c48f` | `#93dcb8` | mesa de laboratorio con Física |

El color del curso vive en el mueble y en su lámpara; nunca entra a un dibujo que enseña (regla 4 de `CLAUDE.md`).

## Módulos

- Se acepta el formato propuesto por quien los hace: `<curso>.json` (partes móviles, sitios de temas, cámaras), `<curso>.bin` (malla cuantizada) y `<curso>.webp` (color con luz horneada); una llamada de dibujo, más una si hay vidrio. Van en `app/sala/aula/`.
- Cargador `app/sala/aula-modulo.js`: `Modulo.cargar(curso) → Promise<{ grupo, temas: [{ i, centro, radio }], resaltar(i | -1), mover(t) }>`. `i` es el orden de la unidad en el catálogo. `mover(t)` recibe segundos y solo se llama si hay movimiento permitido y el módulo está cerca. `grupo` viene en ejes locales: el salón lo pone en su sitio.
- **Tope por módulo: 32 000 triángulos y 350 KB en total** (`.bin` 200 y `.webp` de 1024 px 150). De lejos, `<curso>-lejos.bin` y `-lejos.webp`: 8 000 triángulos y 135 KB en la primera fila, que se mira desde la mesa; 5 200 en la segunda y 4 200 en las dos del fondo.
- **Tope a la vista: 80 000 triángulos y 100 llamadas de dibujo** en el salón entero.
- **Carga.** Al entrar baja el salón y los ocho módulos en su versión de lejos (el alumno ve el aula completa); la fina baja al visitar un curso, o a menos de 7 m si se anda suelto. Solo un curso a la vez se dibuja fino. Total de la primera pantalla: 2,5 MB como máximo; queda en caché para usarse sin conexión.
- Cada tema del catálogo es un objeto propio del módulo, agrupado por rama, con un volumen de toque de radio 0,14 m o más. Tiene que poder señalarse con el dedo desde la vista cercana: separación entre centros de 0,30 m o más.
- **Mesa del curso:** tablero a 0,90 m, con sitio libre para el proyector en `(−1,15; 0,92; 1,00)` local, en ejes de la app. Medio metro de radio libre alrededor y nada encima hasta 2 m. El disco del proyector lo pone el salón, igual en todos.
- **Cámaras** (en el `.json`, ejes locales): `curso` = `{ de, a }`, la vista completa desde unos 4,6 m; `ramas` = una `{ de, a }` por rama, a 1,3–2 m de sus objetos. Se arman para una pantalla vertical de 360 × 780 con 66° de campo vertical; en PC el salón las abre solo.
- **Luz:** la misma para todos. `luz.mundo(kit, curso)` pone el salón entero alrededor, con los otros siete cursos, las lámparas y la cámara del horneado; `horno.curva(x)` pasa de luz lineal a color final. Metal y vidrio se hornean vistos desde la cámara `curso` (`bake.view_from = 'ACTIVE_CAMERA'`).

## Holograma

- Siempre sale del disco de un proyector: el de la mesa del curso, o el de la mesa del alumno para «Tu lección».
- En una unidad y dentro de ella, la cámara se queda frente a la mesa del curso y el salón deja de moverse: es una imagen quieta y apagada detrás del contenido. No hay dos lienzos 3D trabajando a la vez.
- El salón avisa dónde está el disco, en px de la pantalla: `--proy-x`, `--proy-y` y `--proy-r` (radio) en `:root`, y el evento `aula-proyector` en `window` cuando cambian. En celular queda centrado, a unos 128 px del borde de abajo (encima de la barra); en PC, centrado y a unos 120 px. El haz y la base del holograma se dibujan desde ahí.
- La luz del curso está en `--luz` (y `--luz-tinta` para texto encima). `html[data-quieto]` manda sobre todo movimiento.
- Contrato de montaje sin cambios: `SalaPiezas.<nombre> = { sirve, montar }` (`docs/sala.md`).
- Sin WebGL o en modo plano no hay disco: `--proy-r` vale `0px` y el contenido se ve completo igual.

## Modo plano

`html[data-aula="plana"]`: sin lienzo 3D, con todas las funciones en listas. Se elige en Perfil, o entra solo si no hay WebGL 2 o el equipo no llega a 20 cuadros por segundo.
