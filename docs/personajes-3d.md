# Los ocho compañeros en 3D

27 dic 2026 · en la rama del aula 3D (`sala/navegacion`). Gerson prefirió este cuerpo y pidió una segunda pasada de diseño, que ya está hecha. En `main` siguen los respaldos SVG (`docs/personajes.md`).

Cada compañero tiene un solo cuerpo, y ese cuerpo sirve en los dos sitios:

- **En el aula** se dibuja con three.js, dentro del salón (`app/sala/aula-personajes.js`).
- **En la lección** se pinta en el hueco de 72 px, en un lienzo 2D y sin WebGL (`nucleo/mascota.js`). También sale en el modo plano.

Es 3D en los dos sitios para que el alumno reconozca al mismo personaje, para no sumar un segundo lienzo WebGL y para no guardar cientos de dibujos por gesto.

## Archivos

| Archivo | Qué es |
| --- | --- |
| `herramientas/personajes3d/elenco/<id>.js` | El modelo de cada uno: medidas, colores, ropa, carácter y gestos. **Aquí se cambia el diseño.** |
| `herramientas/personajes3d/forma.js`, `cuerpo.js` | Las formas (fórmulas, no Blender) y las partes que comparten |
| `herramientas/personajes3d/armar.js` | Hace `app/personajes/<id>.json` y sus cuatro mallas. `node herramientas/personajes3d/armar.js [ids]` |
| `herramientas/personajes3d/sitios.js` | Busca dónde se para cada uno y escribe `app/personajes/sitios.json` |
| `herramientas/personajes3d/mirar.js` | Hojas para revisar sin navegador: cuerpos, caras, gestos, pasos |
| `nucleo/personaje.js` | Huesos, caras, gestos, mirada, voz y paso. No dibuja |
| `nucleo/personaje-lienzo.js` | Pinta al personaje en un lienzo 2D |

## Peso

| Malla | Triángulos | Para | Baja |
| --- | --- | --- | --- |
| 0 | 14 250 | a menos de 3 m, y las lecciones con pizarra o en un mundo | 93 KB |
| 1 | 5 100 | hasta 6 m, y el hueco de la lección | 36 KB |
| 2 | 2 100 | hasta 11 m | 16 KB |
| 3 | 780 | más lejos | 7 KB |

Cada archivo de `elenco/` pide lo suyo con `tope`, en veces lo de `TOPES` (`armar.js`). Los ocho con todas sus mallas suman 1 216 KB, pero nadie baja todo: la malla 0 llega solo del que está cerca. En el salón es una llamada de dibujo por personaje y una sola para todas las sombras.

## Carácter

Se mueven distinto a propósito: `caracter` guarda el ritmo del paso, el vaivén, el braceo y la cola de cada uno. El gesto `propio` dice algo de su curso.

| Quién | Cómo se mueve | Gesto propio |
| --- | --- | --- |
| Tilo | Curioso, medido | Sostiene una mano quieta mientras la otra cambia una condición |
| Bruna | Resuelta, corta | Cuenta hasta tres y enfrenta las palmas: antes y después |
| Luma | Lenta, se balancea | Recorre un grupo con el índice y junta las manos al comprobar |
| Nox | Poco y preciso | Un arco entre dos formas equivalentes; después encuadra la condición |
| Neri | Fluido, con la cola | Gira una mano alrededor de un centro y traslada las dos |
| Mara | Atenta; las orejas también hablan | Traza un arco y proyecta: una mano horizontal, la otra vertical |
| Faro | Abierto, con todo el cuerpo | Dos palmas como dos caminos; descarta uno |
| Iris | Calmada, inclina la cabeza | Subraya una línea en el aire y enlaza dos párrafos |

Reglas que revisan las pruebas (`nucleo/personaje.test.js`, `app/sala/aula-personajes.test.js`):

- Ninguna cara regaña: por dentro, la ceja no baja.
- El pie apoyado no patina, las rodillas doblan hacia adelante y nada se estira.
- Todo gesto termina y vuelve al reposo.
- Con movimiento reducido la pose cambia de una vez y nada se mueve solo.
- En el salón nadie tapa un tema ni el proyector, y nadie le da la espalda al alumno.

## Segunda pasada de diseño

Lo que fallaba y cómo quedó. Si se cambia un modelo, se revisa esta lista.

| Falla | Ahora |
| --- | --- |
| La manga y el tronco eran una sola tela: al levantar el brazo se estiraba como membrana | `C.brazo`: cada brazo es una pieza aparte, con la tela juntada sobre el puño |
| Los colores eran cáscaras pegadas encima, con el borde dentado | `marcas` en un grupo: la malla se corta por la línea del color (`partir`, en `forma.js`) |
| La sombra del brazo quedaba pintada en el costado | Lo que se mueve oscurece solo un tercio |
| Todo tenía el mismo mate | `brillo` hasta 1 es pulido (nariz, pico, vidrio); de 1 a 2, pelusa (lana, pelo): se aclara en el contorno |
| Los ojos eran chicos e iguales | Más grandes, con iris propio y dos brillos |
| Todos se paraban igual | `reposo` propio: Nox con las alas atrás, Bruna con la mano en la cintura, Neri con las manos juntas… Un gesto suelta un brazo con `null` y vuelve a esa postura |
| Todos celebraban igual | `celebra` e `hito` propios en casi todos |
| Nadie llevaba nada de su curso | Un solo objeto por persona: ábaco (Luma), morral de cuadernos (Nox), cronómetro (Tilo), tubos de ensayo (Bruna), escuadra (Neri), transportador (Mara), lupa (Faro) y libro (Iris) |

Al caminar los brazos se sueltan solos, menos el que carga algo o va a la espalda (`caracter.lleva`).

**Se mueven por el lugar** (1 ene 2027). Gerson: «están muy estáticos, sentados como que en su silla. Ellos pueden moverse e igual pueden flotar por todo el ambiente». Y antes, el 27 de diciembre: «lo importante es que no tape». `nucleo/paseo.js` tiene las dos cosas, para los ocho y Kaira, y no sabe nada de cámaras ni de dibujo:

| Quién | Cómo va de un sitio a otro |
| --- | --- |
| Tilo | Se junta y da un solo arco limpio |
| Bruna | Derecho y en seco: llega antes y ya está trabajando |
| Luma | Bajito, sin apuro, meciéndose como bote |
| Nox | Toma altura y planea en una curva larga |
| Neri | Nada en el aire: una ese, y el cuerpo gira con ella |
| Mara | Dos brincos |
| Faro | Tres piques, cada uno hacia otro lado |
| Iris | Sube en silencio y baja como hoja |
| Kaira | Se encoge, un salto alto y se queda |

- `Paseo.ruta(quien, A, B, u)` da el punto del camino en metros, para el aula o cualquier escena. `Paseo.paso(quien, u)` da lo mismo sin medidas, y `Paseo.dura(quien, largo)`, cuánto se toma.
- `Paseo.junto({ x, y, r, al, a })` dice dónde ponerse al lado de una cosa, en la pantalla, sin taparla ni salirse.
- El cuerpo: mientras otro mueve su sitio, `actor.lleva([vx, vy, vz], { rueda, pliega, calma })` lo hace flotar, inclinarse hacia donde va y dejar atrás la cola; `actor.lleva(null)` lo vuelve a parar. Para ir a pie, `actor.andar(puntos)` y `actor.avance(u)`.
- **Se mueven por una razón**: ir a lo que toca mirar, mostrarlo desde el otro lado, darle sitio al alumno. Con el alumno leyendo o contestando, `calma: 0`: nadie se mece.

También vuelan: `actor.vuela({ x, y, z, g, r }, { dura })` los lleva a cualquier punto, con el cuerpo echado `r` radianes, y `actor.vuela(null)` los baja. Con movimiento reducido aparecen ahí. Hoy lo usa Tilo en la pizarra; ver `docs/pizarra-viva.md`. Desde el 31 de diciembre los ocho dan su lección desde el salón.

## Tercera pasada: el brazalete y Neri

31 dic 2026. Karma aprobó a Neri como está: «está mucho más femenina y se ve muy bien».

- **Los ocho llevan un brazalete en la izquierda**, cada uno a su estilo (`C.brazalete`, en `cuerpo.js`). Lo llevan todos para que el alumno aprenda una sola regla: **el plumón escribe; el brazalete mueve**. Su luz se prende en la muñeca que mueve, sea esa o la otra (`ficha.brazalete`). En la malla 3, la de lejos, no va.
- **Neri** es una nutria mujer: chaleco frambuesa ceñido (`#c43d62`, vuelta rosada), una cantuta en la oreja y pestañas. La cantuta rompe el contorno, así que en grises y de lejos no se confunde con Bruna. El respaldo SVG lleva lo mismo.
- Las pestañas van prendidas del párpado: bajan con él y no tocan la ceja.

## Cuarta pasada: la piel lisa

1 ene 2027. Karma vio a Kaira muy poligonal; quedó lisa y pidió lo mismo para los ocho. Los rasgos, los colores y los gestos no cambian, salvo dos arreglos: la capa de Iris es más corta a los costados, para que el ruedo no asome por la manga, y la pulsera de Luma lleva las cuentas juntas.

| Qué se veía | Ahora |
| --- | --- |
| Contorno con esquinas | 14 250 triángulos de cerca en vez de 5 700, con más peso en la cabeza (`peso`) y en los bordes de color (`linea`) |
| Aristas alrededor de la ropa | `C.tornoLiso`: el perfil pasa por los mismos puntos, en curva |
| Escalón en la muñeca y en el cuello | `C.conMano`: brazo y mano en una sola malla (Neri y Bruna). La cabeza y el tronco de Neri también son una sola piel |
| Rayas finas con dientes | `C.raya`: dos cortes limpios, aunque la raya sea más delgada que la malla |
| Reglas y aros con el filo mordido | Cantos redondeados y una malla más fina solo ahí (`paso`) |

Kaira lleva 17 670 triángulos; con 14 250 los ocho se ven igual de lisos y bajan un quinto menos.

**Los dos brazos.** Karma quiere que muevan y señalen con las dos manos. La piel aguanta los dos brazos señalando, abiertos, arriba, abajo y cruzados (lo revisa `nucleo/personaje.test.js`). Si una lección necesita el brazalete en la otra muñeca, `C.enLaOtra(B)` lo da hecho; todavía nadie lo lleva.

Medido el 1 de enero en una computadora sin tarjeta de video: en la entrada del salón los ocho pasan de 10 900 a 17 500 triángulos, así que el salón sube de unos 70 000 a unos 77 000, con un tope de 88 000. En un curso hay hasta 10 200 en cuadro. El hueco de la lección pasa de 1,5 a 2,0 ms por cuadro a 72 px, y de 8,7 a 8,9 ms a 216 px. Falta un celular real.

## En los dos salones

Cada salón tiene a los suyos: ocho en ciencias, con Kaira en Biología, e Iris en letras, que atiende Razonamiento verbal y Lenguaje desde el mismo sitio. En letras, si tu última lección es de ciencias, te acompaña ella.

**Nadie vive clavado en su puesto** (`app/sala/aula-personajes.js`, con las maneras de ir de `nucleo/paseo.js`):

| Cuándo | Qué pasa |
| --- | --- |
| Entras a un curso | Su compañero viene hacia ti flotando, saluda y vuelve a su sitio en unos cuatro segundos |
| Te quedas mirando | Cambia de sitio, a pie o flotando, y desde ahí muestra lo suyo o te atiende |
| Tocas un tema | Vuelve a su puesto, donde no tapa nada, y lo señala. Mientras dure, no pasea |
| Estás en tu mesa o caminando | Los demás pasean de a uno o dos entre los que ves: van a otro sitio suyo o visitan al vecino y se saludan |
| Sales al patio | El de tu mesa sale contigo y va un poco adelante; al entrar a un salón, vuelve a su puesto |
| Abres una lección o resuelves | Todo queda quieto |
| Pasan 75 s sin que toques nada (30 en un celular) | Cada uno vuelve a lo suyo y el salón deja de dibujarse: no gasta batería |

- **Dónde pueden pararse** lo mide `herramientas/personajes3d/sitios.js` y va en `sitios.json`: el sitio de siempre y, en `mas`, hasta cuatro más por curso y por pantalla, con su altura de vuelo. Todos cumplen lo mismo: piso libre, dentro del cuadro y sin tapar un tema ni el proyector.
- **Los de lejos cuestan menos.** El que pasea mueve todo el cuerpo; los que esperan respiran a diez cuadros por segundo. En un celular pasea uno a la vez.
- Con movimiento reducido no viaja nadie.
- En un celular se cambia antes a la malla liviana: ahí se ven más chicos.
- **Cambiar un modelo** es cambiar sus cinco archivos de `app/personajes/` (`armar.js <id>`); si cambió de ancho o de alto, además `sitios.js`.

## En la lección

`mascota.json` trae `"cuerpo": "<id>"`. Primero se pinta el SVG de siempre; cuando el navegador está libre llega el 3D y lo reemplaza. Si algo falla, queda el SVG. `data-expresion` (E0 a E9, ya lo pone `app/teoria.js`) manda sobre la cara; la pose es la de siempre. Pinta a 30 cuadros mientras reacciona, de dos a tres segundos, y se apaga. Para volver al SVG basta con borrar `cuerpo`.

`Mascota.hablar(forma)` mueve la boca con las ocho formas de la voz: 0 cerrada, 1 dientes juntos, 2 a, 3 e, 4 o, 5 u, 6 consonante suave, 7 consonante de lengua; `null` la suelta.

## En el aula

Los sitios de `plano.json` están medidos para PC. En un celular el cuadro es angosto y varios salían cortados, así que `sitios.json` trae otro punto para pantallas angostas, medido con las mallas y las cámaras reales. **Si se mueve un mueble o una cámara, hay que correr `sitios.js`:** una prueba avisa.

Solo se mueven el del curso donde está el alumno y el de su mesa. En la mesa espera el del curso de «Tu lección»; si no hay lección, Tilo. Como es el mismo de su módulo, nunca está en los dos sitios.

### Cómo está unido

- `aula.js` abre `AulaPersonajes` cuando terminan de llegar los módulos. Si el archivo no carga, el salón funciona igual.
- `cascara.js` pasa a `Aula.abrir` la opción `leccion`: el curso de «Tu lección», para saber quién espera en la mesa.
- `sw.js` guarda para usar sin conexión el código, las fichas y la malla 1, que es la de la lección. Las otras mallas se guardan cuando se ven.
- `herramientas/sala3d/vista.py` arma un paquete por personaje para la vista privada.

## Sin revisar todavía

- Todo se vio con el three.js y los sombreadores de verdad, pero sobre un WebGL por software. Falta un navegador y un celular de gama baja: fluidez, batería y calor.
- El lienzo de la lección tarda unos 5 ms por cuadro en una computadora. Si en el celular pasa de 12 ms, baja solo la calidad mientras se mueve.
