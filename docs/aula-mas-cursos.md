# De ocho a 17 cursos: qué se toca y cómo se reparte el aula

31 dic 2026, plan · **1 ene 2027, construido.** Gerson dijo sí a los 17 cursos. Esta página es el plan y, en «Cómo quedó», lo que se hizo y en qué se apartó.

## Cómo quedó

- **Dos salones gemelos y un patio.** Ciencias: los siete de siempre y Biología, con Kaira, en el sitio que dejó Razonamiento verbal. Letras: Razonamiento verbal y Lenguaje en un solo sitio, con Iris, y otros siete.
- **Dos ya tienen una lección de muestra:** Biología, «La cebolla y la sal», y Lenguaje, «Dos comas» (`docs/leccion-en-el-salon.md`). Se abren desde su sitio y no cuentan en el avance.
- **Nueve cursos en preparación:** Biología, Lenguaje, Literatura, Filosofía, Psicología, Historia, Geografía, Economía y Educación Cívica. Su sitio dice «En preparación», con cajas, una mesa plegable y un objeto grande. No muestran temas ni avance. No están en `catalogo.json`: viven en `app/sala/salones.js` y en `plano.json`. Apenas el catálogo trae el curso con unidades, deja de estar pendiente solo; y apenas existe `herramientas/aula3d/modulos/<curso>.py`, se hornea ese en vez del provisional (`modulos/pendiente.py`).
- **Los dos salones son la misma malla.** Solo cambia la luz horneada (`aula-letras.webp` y `aula-letras-piso.webp`). El que se pisa está siempre en el origen; al cruzar se corre el patio, no el salón, así que las cuentas de la cámara y de los personajes son las mismas.
- **Se cruza de tres maneras:** con el botón «Salón de letras», caminando hacia la puerta o eligiendo un curso en «Cursos». La primera vez se ve el patio de camino; después, solo las dos puertas. «Cursos» va directo, con un fundido. Con movimiento reducido, siempre es un fundido.
- **El sitio de Iris da la vuelta.** Al elegir el otro curso, el piso gira 180° y muestra su cara. Se recuerda la última.
- **Qué baja y cuándo:** primero tu salón entero; un segundo y medio después, el patio; el otro salón, recién al pedirlo o al salir. Con ahorro de datos, el patio también espera a que lo pidan.

`plano.json` guarda `salones` (nombre y orden), `entre` (15,6 m de puerta a puerta) y `modulos`, plano como antes, con `salon` y, si comparte sitio, `con`. Se mantuvo plano, y no un sitio con su lista, para no tocar a quien ya lee `modulos[curso]`.

**En qué se apartó del plan.** El salón de letras abrió con un curso, no con tres: Gerson lo quiere armado ya, y los demás dicen a la vista que están en preparación. El patio pesa más de lo previsto (ver «Cuánto pesa»).

## En corto

- **Dos salones y un patio.** El de hoy queda para ciencias, con Biología en el sitio de Razonamiento verbal. El nuevo, gemelo, es de letras y sociedad.
- **Son 16 sitios para 17 cursos.** Lenguaje y Razonamiento verbal comparten el de Iris, que da los dos. No queda ninguno libre. Con 15 cursos, sin Geografía ni Cívica, no hace falta compartir y sobra uno.
- **Entrar pesa lo mismo que hoy** (1,4 MB): solo baja el salón al que entras. El otro baja mientras cruzas el patio.

## Por qué no alargar el salón

| | Hoy, 8 | 17 en una hilera | Dos salones |
| --- | --- | --- | --- |
| Largo | 29 m | 56 m | 29 m cada uno |
| El último curso, desde tu mesa | 21 m | 48 m | 21 m |
| Baja al entrar | 1,4 MB | 2,3 MB | 1,4 MB |
| Triángulos a la vista (tope: 88 000) | 70 000 | 119 000 | unos 70 000 |

La columna de hoy está medida; las otras dos son esa medida llevada a 17 cursos, sin los personajes. Otras salidas que no convencen: tres o cuatro salones chicos obligan a elegir puerta antes de ver nada, y un segundo piso esconde la mitad de los cursos.

## El reparto

Mismas medidas, mismas filas y mismo giro de `docs/aula-plano.md`. Izquierda y derecha son las de quien entra.

| Fila | Ciencias, izquierda | Ciencias, derecha | Letras, izquierda | Letras, derecha |
| --- | --- | --- | --- | --- |
| 8,2 m | Aritmética | Geometría | **Razonamiento verbal y Lenguaje** | Historia |
| 13,6 m | Álgebra | Trigonometría | Literatura | Geografía |
| 19,0 m | Razonamiento matemático | Física | Filosofía | Economía |
| 24,4 m | **Biología** | Química | Psicología | Educación Cívica |

- **En ciencias cambia un solo curso.** Biología queda frente a Química, que ya enseña biomoléculas. Razonamiento verbal se va con sus parientes. Es un salón que Gerson aprobó: el cambio lo decide él. También entran los 17 sin mover a nadie, pero al revés: Lenguaje se sumaría a Iris en el salón de ciencias y Biología quedaría en el de letras.
- **En letras,** la izquierda va de las palabras a las ideas y a la persona; la derecha, del pasado y el territorio a cómo se organiza un país. Los vecinos coinciden con las áreas del colegio: Comunicación adelante a la izquierda, Ciencias Sociales a la derecha, y al fondo, frente a frente, los dos de Desarrollo Personal y Cívica.
- **Si solo entran 15,** Lenguaje toma su propio sitio en la segunda fila, Literatura y Filosofía bajan una, Psicología pasa al frente y queda uno libre.

## El sitio compartido de Iris

Lenguaje tendría unas 14 unidades y Razonamiento verbal ya tiene 18: **32 objetos no entran en un sitio.** El que más tiene hoy es Física, con 23, y los objetos necesitan 0,30 m entre centros para tocarse sin error.

**Propuesta: el estante da la vuelta.** Un solo mueble con dos caras, una por curso.

- El letrero dice los dos nombres. Al tocarlo, o al entrar por «Cursos», el estante gira y muestra el curso elegido; Iris se queda y cambia de lección. Con movimiento reducido, las caras cambian con un fundido.
- **De lejos** es una sola malla, la de la última cara que viste: no suma nada al entrar. **De cerca** baja solo la cara elegida, unos 206 KB, igual que cualquier curso.
- El tono es el mismo para los dos, porque es el mismo lugar. Los distingue el nombre.

## Si Biología se divide en dos cursos

| Opción | Entra | Qué pasa |
| --- | --- | --- |
| **Un curso con ramas** (la recomendada) | Sí | Botánica y Anatomía son ramas de Biología, junto a célula, genética y ecología, que no caben en ninguna de las dos. Un personaje y un horneado |
| Dos cursos, un sitio | Sí | 18 cursos en 16 sitios. Comparten mueble y personaje con el estante que da la vuelta. Cuesta otro horneado; al entrar no pesa más. Falta decidir en cuál van célula y genética |
| Dos cursos, dos sitios | **No** | Serían 17 sitios. Haría falta un tercer salón, o sacar Botánica al patio como jardín. El patio tendría que cargar un curso entero y dejaría de ser liviano, justo donde se necesita que lo sea |

El patio puede ser un jardín de adorno en cualquiera de los tres casos. **Con el aula llena, el curso siguiente (Inglés o Quechua, por ejemplo) abre un tercer salón** al mismo patio. No se aprietan nueve en uno.

## Cómo se vive

- **Tu mesa está en los dos salones,** en el mismo lugar. Entras al del último curso que estudiaste.
- **Cruzar es caminar por la puerta.** Son unos 15 m entre mesa y mesa. Si el otro salón todavía no bajó, su puerta sigue cerrada con el aviso «Preparando el salón de letras».
- **«Cursos» lleva directo a cualquiera,** de cualquier salón, con un fundido corto y sin caminar. En la lista van en dos grupos.
- **La pizarra del fondo** muestra el avance de los cursos de ese salón: hoy tiene lugar para ocho. En letras serán nueve, así que hay que darle un renglón más.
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
| Salón, fila, lado y paleta (mampara, madera, acento y luz) | `herramientas/aula3d/plano.py`: `SALONES`, `PALETA` y `PERSONAJE`; escribe `plano.json`. Lo mismo, en corto, en `app/sala/salones.js` |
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

**Color.** Con 17 cursos no hay 17 tonos que se distingan. La regla: distinto de los otros siete **de su salón**. El color nunca identifica solo al curso; siempre va con su nombre.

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

**Medido al construir** con `herramientas/aula3d/correr.js`, los personajes incluidos:

| | Antes, 8 cursos | Ciencias | Letras | Patio |
| --- | --- | --- | --- | --- |
| Baja al entrar | 1,75 MB | 1,79 MB | 1,41 MB | 0,43 MB, después |
| Triángulos desde tu mesa, PC | 87 800 | 91 000 | 71 600 | 21 700 |
| Triángulos desde tu mesa, celular | 87 000 | 86 600 | 71 500 | 24 300 |
| Llamadas de dibujo | 65 | 66 | 57 | 17 |
| Un cuadro a 1280 × 720, sin tarjeta de video | 77 ms | 77 ms | 69 ms | 33 ms |
| Un cuadro a 390 × 780, sin tarjeta de video | 38 ms | 36 ms | 31 ms | 12 ms |

El mismo día, los compañeros que están a más de 6 m pasaron a su cuerpo liviano un poco antes (`NIVELES` en `aula-personajes.js`): desde tu mesa son 91 000 triángulos en vez de 93 600, y mirando de cerca un curso, hasta 9 000 menos. Entre 4,6 y 6 m no se bajó, porque ahí sí se les notaban las caras planas. El resto de lo que se ve desde la mesa es el salón y los cursos, y eso ya va en su versión de lejos.

Lo que sube en PC son los personajes de piel lisa (`docs/personajes-3d.md`), no los cursos nuevos: el salón de ciencias pesa lo mismo que antes con Biología en lugar de Razonamiento verbal. El tope a la vista pasa a 95 000 en PC, parado en tu mesa, y sigue en 90 000 en celular. Caminando puede llegar a 102 000 en PC; el cuadro tarda lo mismo.

## Lo que sigue

1. Los cursos, de a uno: temas, primera lección y su módulo de verdad. Biología y Lenguaje ya tienen una lección de muestra en su sitio.
2. Un compañero para cada curso de letras que todavía no tiene.
3. Mirarlo en un celular de verdad: las cuentas de aquí son de una computadora sin tarjeta de video.
