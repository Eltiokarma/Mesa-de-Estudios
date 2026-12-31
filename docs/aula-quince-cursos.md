# De ocho a quince cursos: qué se toca y cómo se reparte el aula

31 dic 2026 · **propuesta, nada de esto está construido.** Gerson pidió sumar Biología (con botánica y anatomía), Lenguaje, Literatura, Historia, Economía, Filosofía y Psicología. Lámina: `interfaz-3d/aula/aula-con-quince-cursos.jpg`, en los archivos del proyecto.

## En corto

- **Dos salones y un patio.** El de hoy queda para ciencias, con Biología en el sitio de Razonamiento verbal. El nuevo, gemelo, es de letras y sociedad. Entran 15 cursos y sobra un sitio.
- **Entrar pesa lo mismo que hoy** (1,4 MB): solo baja el salón al que entras. El otro baja mientras cruzas el patio.
- **Antes de cualquier curso nuevo falta una pieza:** el sitio provisional. Hoy, un curso que está en el catálogo y no en `plano.json` rompe la cámara al entrar (`app/sala/aula.js`, funciones `sitio` y `local`) y hace fallar `aula-modulo.test.js`.

## Por qué no alargar el salón

| | Hoy, 8 | 15 en una hilera | Dos salones |
| --- | --- | --- | --- |
| Largo | 29 m | 50,6 m | 29 m cada uno |
| El último curso, desde tu mesa | 21 m | 42 m | 21 m |
| Baja al entrar | 1,4 MB | 2,1 MB | 1,4 MB |
| Triángulos a la vista (tope: 88 000) | 70 000 | 108 000 | unos 70 000 |

La columna de hoy está medida; las otras dos son esa medida llevada a 15 cursos, sin los personajes. Otras salidas que no convencen: tres o cuatro salones chicos obligan a elegir puerta antes de ver nada, y un segundo piso esconde la mitad de los cursos.

## El reparto

Mismas medidas, mismas filas y mismo giro de `docs/aula-plano.md`. Izquierda y derecha son las de quien entra.

| Fila | Ciencias, izquierda | Ciencias, derecha | Letras, izquierda | Letras, derecha |
| --- | --- | --- | --- | --- |
| 8,2 m | Aritmética | Geometría | Razonamiento verbal | Historia |
| 13,6 m | Álgebra | Trigonometría | Lenguaje | *Libre* |
| 19,0 m | Razonamiento matemático | Física | Literatura | Economía |
| 24,4 m | **Biología** | Química | Filosofía | Psicología |

- **En ciencias cambia un solo curso.** Biología queda frente a Química, que ya enseña biomoléculas. Razonamiento verbal se va con sus parientes. Es un salón que Gerson aprobó: el cambio lo decide él. Si prefiere no tocarlo, Biología va al sitio libre de letras y ya no sobra ninguno.
- **En letras,** la izquierda va de las palabras a las ideas; la derecha, de los hechos a las personas. El sitio libre es para el curso que falte (Geografía o Educación Cívica, según lo que diga el mapa de los exámenes).
- **Botánica y anatomía son ramas de Biología,** no cursos: así comparten sitio y personaje. El patio puede ser su jardín: las plantas de verdad están afuera.
- **Un curso número diecisiete** abriría un tercer salón al mismo patio. No se aprietan nueve en uno.

## Cómo se vive

- **Tu mesa está en los dos salones,** en el mismo lugar. Entras al del último curso que estudiaste.
- **Cruzar es caminar por la puerta.** Son unos 15 m entre mesa y mesa. Si el otro salón todavía no bajó, su puerta sigue cerrada con el aviso «Preparando el salón de letras».
- **«Cursos» lleva directo a cualquiera,** de cualquier salón, con un fundido corto y sin caminar. En la lista van en dos grupos.
- **La pizarra del fondo** muestra el avance de los cursos de ese salón: hoy tiene lugar para ocho.
- **Con el salón en modo plano** solo cambia la lista, que ya se arma del catálogo.

## Qué hay que tocar para sumar un curso

### 1. Que exista (sin esto no hay curso)

| Qué | Dónde |
| --- | --- |
| Ramas, unidades y universidades | `catalogo/cursos/<curso>.json`, y luego `herramientas/construir-catalogo.js` |
| Teoría, ejemplos y práctica | `contenido/teoria/<curso>/`, con `docs/molde-unidad.md` |
| Ícono y colores de la app de siempre | `app/ilustraciones.js`, `nucleo/pegatina.css`, `app/dibujos/comun.js` y `app/dibujos/<curso>.js` |
| Voz del compañero en la teoría | `nucleo/teoria.js` |

### 2. Su sitio en el aula

| Qué | Dónde |
| --- | --- |
| Fila, lado y paleta (mampara, madera, acento y luz) | `herramientas/aula3d/plano.py`: `ORDEN`, `PALETA` y `PERSONAJE`; escribe `plano.json` |
| Letrero colgante | Nada: `app/sala/aula.js` lo dibuja con el nombre del catálogo y la luz de la paleta. Se mira que entre en una línea |
| Muebles y un objeto por unidad | `herramientas/aula3d/modulos/<curso>.py`. Primero, qué lugar es (la tabla de `docs/aula-modulos.md`); de lejos se reconoce por una sola cosa grande |
| Lo que alguien dejó en la mesa | `modulos/base.py`, función `dejado` |
| Hornear | `horno_modulo.py <curso>`; después, los dos vecinos y el salón, que reciben su sombra |
| Lo que se mueve y su pose quieta | `app/sala/aula-modulo.js`: `ModuloMueve` y `ModuloPose` |
| Color de la interfaz, con contraste de 4,5:1 | `app/sala/sala.css`, `app/sala/mesa3d.css` y la lista de la tiza en `app/sala/cascara.js` |
| Holograma de cada unidad | `app/sala/holo-*.js`; en `holo-sala.js`, la lista `CON_MESA` y sus dos fotos de `app/sala/holo/` |
| Objeto chico para las listas y Avance | `herramientas/sala3d/objetos.py` |

### 3. Su compañero

| Qué | Dónde |
| --- | --- |
| Modelo, colores, carácter y gesto propio | `herramientas/personajes3d/elenco/<id>.js`, y luego `armar.js` y `sitios.js` |
| A qué curso acompaña | `app/sala/aula-personajes.js` (`DE`) y `app/mascotas/registro.json` |
| Respaldo dibujado | `app/mascotas/<id>/`, con `herramientas/personajes.js` |
| Su primera lección | `app/pizarra/leccion-<id>.js` y una línea en `app/pizarra/indice.js` |

### 4. Al final

`app/sw.js` (archivos del personaje y `VERSION`), `herramientas/sala3d/vista.py` si el curso trae un paquete propio, y toda la batería. `aula-modulo.test.js` ya revisa solo cualquier curso del catálogo (objetos, separación, medidas y peso) y `aula-personajes.test.js`, a su compañero (sitio, altura y que no tape nada). El holograma no tiene una revisión así: hay que mirarlo.

**Color.** Con quince cursos no hay quince tonos que se distingan. La regla: distinto de los otros siete **de su salón**. El color nunca identifica solo al curso; siempre va con su nombre.

## Cuánto pesa cada curso

Promedio de los ocho de hoy, y entre paréntesis el más liviano y el más pesado.

| Qué | Cuándo baja | Peso |
| --- | --- | --- |
| Curso de lejos | Al entrar a su salón | 92 KB (67 a 127) |
| Personaje, de lejos | Al entrar a su salón | unos 25 KB; 80 KB con todas sus mallas |
| Curso de cerca | Al visitarlo | 206 KB (153 a 246) |
| Primera lección, sin voz | Al abrirla | unos 170 KB |
| Fotos del holograma y objeto de lista | Solo sin 3D o en listas | unos 105 KB |

Los topes no cambian: 350 KB por curso de cerca, 135 KB de lejos, 32 000 triángulos, y 88 000 a la vista. El salón vacío de letras puede usar la misma malla que el de ciencias, así que solo suma sus texturas: unos 0,3 MB.

## Qué cambia en el código

1. **Sitio provisional.** Un curso sin módulo recibe una mesa plegable, cajas y su letrero, con sus unidades en lista. Así un curso puede entrar a la app antes de tener su lugar terminado.
2. **`plano.json` por salón:** `{ salones: { ciencias, letras }, patio }`. `aula.js` toma `modulos` del salón donde estás y suelta el otro al cruzar.
3. **El patio:** liviano (hasta 15 000 triángulos y 250 KB), con cielo de verdad. Desde ahí se ve la puerta de cada salón, no su interior.
4. **La cola de carga:** primero tu salón; el otro, recién al salir al patio o al elegir un curso suyo.
5. **Las pruebas** que hoy dicen «ocho» pasan a contar por salón.

## Orden propuesto

1. El sitio provisional. Es chico y destraba a Biología y a letras.
2. Biología en el sitio libre o en el de Razonamiento verbal, según decida Gerson.
3. El segundo salón y el patio, con Razonamiento verbal y el primer curso de letras terminado. Un salón nuevo con siete sitios vacíos se vería abandonado: no se abre hasta tener al menos tres cursos.
4. Los demás, de a uno, cada uno con su compañero y su primera lección.
