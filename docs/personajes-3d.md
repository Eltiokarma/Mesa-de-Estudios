# Los ocho compañeros en 3D

26 dic 2026 · rama `sala/personajes` · **propuesta: falta la aprobación de Gerson.** Hasta entonces mandan los respaldos SVG y el plan de Rive (`docs/personajes.md`).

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
| 0 | 5 700 | a menos de 3 m | 39 KB |
| 1 | 3 000 | hasta 6 m, y la lección | 20 KB |
| 2 | 1 400 | hasta 11 m | 11 KB |
| 3 | 520 | más lejos | 4 KB |

Los ocho con todas sus mallas suman 590 KB. En el salón es una llamada de dibujo por personaje y una sola para todas las sombras.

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

## En la lección

`mascota.json` trae `"cuerpo": "<id>"`. Primero se pinta el SVG de siempre; cuando el navegador está libre llega el 3D y lo reemplaza. Si algo falla, queda el SVG. `data-expresion` (E0 a E9, ya lo pone `app/teoria.js`) manda sobre la cara; la pose es la de siempre. Pinta a 30 cuadros mientras reacciona, de dos a tres segundos, y se apaga. Para volver al SVG basta con borrar `cuerpo`.

`Mascota.hablar(forma)` mueve la boca con las ocho formas de la voz: 0 cerrada, 1 dientes juntos, 2 a, 3 e, 4 o, 5 u, 6 consonante suave, 7 consonante de lengua; `null` la suelta.

## En el aula

Los sitios de `plano.json` están medidos para PC. En un celular el cuadro es angosto y varios salían cortados, así que `sitios.json` trae otro punto para pantallas angostas, medido con las mallas y las cámaras reales. **Si se mueve un mueble o una cámara, hay que correr `sitios.js`:** una prueba avisa.

Solo se mueven el del curso donde está el alumno y el de su mesa. En la mesa espera el del curso de «Tu lección»; si no hay lección, Tilo. Como es el mismo de su módulo, nunca está en los dos sitios.

### Cómo se une a `aula.js`

El archivo tiene dueño, así que la unión no está hecha. `herramientas/personajes3d/union.js` guarda las nueve líneas y las aplica con `node herramientas/personajes3d/union.js`; sin argumentos solo dice si todavía calzan. Además:

1. En `cascara.js`, pasar a `Aula.abrir` la opción `leccion: () => <id del curso de «Tu lección» o null>`.
2. En la lista `sala` de `app/app.js`, cargar `/nucleo/personaje.js` y `/app/sala/aula-personajes.js` antes de `aula.js`.
3. En `CASCARA` de `app/sw.js`, sumar `/nucleo/personaje.js`, `/nucleo/personaje-lienzo.js`, `/app/sala/aula-personajes.js`, `/app/personajes/sitios.json` y, de cada uno, `<id>.json` y sus `.bin`; subir `VERSION`.

## Sin revisar todavía

- Todo se vio con el three.js y los sombreadores de verdad, pero sobre un WebGL por software. Falta un navegador y un celular de gama baja: fluidez, batería y calor.
- El lienzo de la lección tarda unos 5 ms por cuadro en una computadora. Si en el celular pasa de 12 ms, baja solo la calidad mientras se mueve.
