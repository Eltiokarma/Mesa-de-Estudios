# Los ocho módulos del aula (25 dic 2026)

> Desde el 1 ene 2027 hay nueve sitios más, «En preparación»: los hace `modulos/pendiente.py`, en una sola malla de hasta 6 000 triángulos, sin temas. Un `modulos/<curso>.py` los reemplaza solo. Ver `docs/aula-mas-cursos.md`.

Cada curso es un lugar con sus muebles, y **cada unidad del catálogo es un objeto de ese lugar**. Todo sale de código propio (`herramientas/aula3d/modulos/<curso>.py`, Blender por `pip install bpy`): no hay modelos ni texturas de archivo. Las medidas, los sitios y la luz son los de `docs/aula-plano.md`.

## Qué lugar es cada uno

| Curso | De lejos se ve | Dónde están los temas |
| --- | --- | --- |
| Aritmética | Puesto de mercado: toldo a rayas, ábaco gigante, naranjas y monedas contadas | Cajones del puesto, en tres gradas |
| Álgebra | Balanza enorme en equilibrio (x + 2 = 5) y cajas cerradas con letra; el piso es (a + b)² | Casilleros |
| Razonamiento matemático | Escenario redondo sobre piso de ajedrez: cubo armable, laberinto con una sola ruta y engranajes | Casillas del escenario, en dos anillos |
| Razonamiento verbal | Libro abierto de pie del que salen letras, pilas de libros gigantes, sillón y lámpara | Encima de los libros |
| Geometría | Compás gigante que traza su circunferencia, regla, escuadra | Panal de celdas hexagonales |
| Trigonometría | Rueda de feria: la altura del radio es el seno, y una bolita la copia en la onda de al lado; el piso es un transportador | Cabinas de la rueda |
| Física | Pista con lazo y fila de cinco péndulos de acero | Mesa curva de laboratorio, en dos niveles |
| Química | Tabla periódica completa y matraz gigante | Mesón de laboratorio, en dos niveles |

**Los tres de números son parientes y no se confunden.** Comparten las naranjas: en Aritmética se cuentan, en Álgebra equilibran una caja cerrada. Aritmética y Álgebra comparten el mesón de carpintero; Razonamiento matemático y verbal, la mesa redonda. Pero Aritmética es lo que se cuenta y se vende, Álgebra lo que está escondido en una caja y Razonamiento matemático lo que se descubre jugando.

Para sumar un curso entero: `docs/aula-mas-cursos.md`.

## Cuando crece un curso

1. Escribe la función que arma el objeto y agrégala a `TEMAS` (o `FILAS`) con el identificador corto de la unidad. Cabe en 0,30 × 0,28 m.
2. El sitio se reparte solo por rama. Hay lugar para unas tres unidades más por curso sin apretar; si no alcanza, se alarga una fila (la separación entre centros no baja de 0,30 m).
3. Vuelve a hornear ese curso. `app/sala/aula-modulo.test.js` falla si el catálogo y el módulo no coinciden.

## Cómo se hace

```
python herramientas/aula3d/ver.py <curso> foto.png --vista curso,izq,rama0      # mirar antes de hornear
python herramientas/aula3d/horno_modulo.py <curso> app/sala/aula --muestras 36   # hornear: unos 5 minutos con 4 núcleos, más dos la primera vez para armar el salón
```

- Se hornea con el salón entero y los otros cursos alrededor (`luz.py`), así que cada sombra es de algo que está ahí.
- Al final sale también la versión de lejos: menos caras y su propia textura.
- `dejado(curso)` pone lo que alguien olvidó en la mesa del curso. Todo mide menos de 3 cm para no tapar el holograma.
- El horno quita las caras que no se ven desde donde puede estar el alumno, junta todo en una malla y hornea luz y color en una textura.
- El vidrio no se hornea: se dibuja aparte, con su reflejo en vivo. Los metales llevan su reflejo horneado desde la cámara del curso.
- `movil(nombre, pivote, eje)` marca una parte que se mueve; cómo se mueve está en `ModuloMueve` (`app/sala/aula-modulo.js`). `APARTAR` la corre mientras se hornea, para que no deje su sombra pegada.

## Formato

- `.json`: `min` y `esc` (posición = min + entero · esc), `vertices`, `indices`, `opaco` (hasta qué índice llega lo que no es vidrio), `partes`, `temas` (`i`, `id`, `rama`, `centro`, `radio`, `medida`), `camaras` y, si hay, `rutas` (puntos y horas de una pieza que recorre una pista).
- `.bin`: gzip. Siete columnas de enteros por vértice (x, y, z, u, v, tema + 1, grupo móvil) y los índices; cada una en diferencias zigzag, primero los bytes bajos y después los altos. En el vidrio, `u` y `v` guardan la normal.
- `.webp` de 1024 px. `lejos` en el `.json`, con `-lejos.bin` y `-lejos.webp` de 512, es la misma ficha para la malla liviana.

## Límites conocidos

- Necesita `DecompressionStream` (Chrome 80, Safari 16.4). Sin eso el módulo no carga y queda el modo plano.
- El reflejo del metal no cambia al caminar: está horneado desde el frente.
