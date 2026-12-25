# El holograma: ideas, ejemplos, ejercicios, lecturas, glosario y laboratorio

25 dic 2026. Reemplaza a las láminas flotantes del 24 dic, que se descartaron: parecían cartas suspendidas. Depende de `docs/sala.md` y de `docs/aula-plano.md`.

**La regla:** la figura sale de un proyector que está sobre la mesa del curso y lo que se lee va delante, de frente, quieto y sin caja. Una lámina con borde que flota no es un holograma.

## Tres planos

| Plano | Qué es | Archivo |
| --- | --- | --- |
| La mesa | Dos renders de Blender por curso y por pantalla: la mesa a oscuras y la luz que el holograma deja en lo que toca. El segundo se suma al primero cuando se prende | `app/sala/holo/<curso>-<celular o pc>[-luz].webp` |
| La luz | Un lienzo 2D con un motor 3D propio (sin WebGL), que usa la misma cámara del render: el haz, los cuerpos y sus letras, siempre de frente | `app/sala/holo.js` |
| El texto | El HTML de siempre de `app/teoria.js`, `app/practica.js` y `app/lectura.js`, vestido por `app/sala/holo-sala.js` y `holo.css` | |

Esos tres archivos de la app siguen llevando contenido, avance, medición y glosario. Aquí no se escribe contenido ni se calcula ninguna respuesta.

El lienzo solo se repinta cuando algo cambia. Con `html[data-quieto]` los estados cambian de golpe.

## Dónde explica la profundidad

Una escena se hace solo si la profundidad dice algo que el dibujo plano no podía decir. Si no, la figura de la unidad se para en la luz tal como es.

| Escena | Qué dice la profundidad |
| --- | --- |
| `balanza` (Álgebra, primer grado) | Lo que quitas de cada platillo queda delante, punteado y a la misma distancia: se ve de un golpe si salió lo mismo de los dos lados |
| `familia` (ejercicio de raíz doble) | La profundidad es k. Cada corte es una parábola de la familia; al acercarse a k, los dos cortes con el piso se juntan |
| Lectura | El texto sube del libro abierto. Al pasar a las preguntas, el libro sube y el texto queda a un toque |

Antes de responder, `familia` solo muestra el corte k = 0, que ya está en el enunciado (`holo.test.js` lo revisa).

### Agregar una escena

En `app/sala/holo-escenas.js`, con el id de la pieza del kit:

```js
E['id-de-la-pieza'] = {
  sirve: datos => true | false,                       // si no, se usa la figura de siempre
  cuerpos(datos, estado, pieza) { return { cuerpos: [{ k, t, p, c, txt }], alto, ancho, dice }; },
  toque: (id, valores) => ({ control: valor }),        // opcional: tocar un cuerpo cambia un control
};
```

- `k` es la clave del cuerpo: si se repite entre dos estados, viaja de uno a otro; si aparece o desaparece, se funde.
- `t`: `caja`, `cil`, `barra`, `linea`, `lamina`, `punto` o `letra`. Medidas en metros; x a la derecha, y hacia el fondo, z arriba; el origen es la lente.
- `c` es el color de la variable (`o i h d f`) o `t` para lo neutro. El color del curso nunca entra a una escena.
- `dice`: lo que ya se lee en el aire. La lectura de abajo queda para el lector de pantalla.

## Dónde va cada estación

| Estación | En la luz | Debajo (celular) o a la derecha (PC) |
| --- | --- | --- |
| Una idea | La figura del momento | Consigna, controles, alternativas, regla. La acción que sigue, siempre en el mismo lugar |
| Ideas, Ejemplos | La figura de lo que tienes delante; cambia al bajar | La lista, sin tarjetas |
| Ejercicio | La escena, la figura o, si no hay, el enunciado | Pregunta y alternativas; «Comprobar» y «Otro problema» en la barra |
| Lectura | El libro | El texto sobre él; después, las preguntas |
| Glosario | La palabra y su definición simple | Buscador, definición completa, ejemplos y «Ya me la sé» |
| Laboratorio | La mesa 2D o la escena 3D | Mesas, consigna, controles, retos y casos |

### Cuando la figura es alta

`caber()` decide con el alto y el ancho de la figura. Primero baja el disco hasta la mitad de la pantalla. Si ni así su letra llega a 10,5 px, deja de estar de pie: corre con el texto, a todo el ancho, como una hoja que sale del proyector (`h-larga`). Así se leen las hojas de Razonamiento verbal. El `svg` mide justo lo que mide su dibujo: los arrastres de la app convierten px a unidades con su caja.

### El marco de los laboratorios 3D

`nucleo/kit/vivo3d.js` ya pinta sin fondo. El marco es el proyector: el lienzo llena la zona de la figura y se ve sobre la mesa, sin recuadro. Los avisos y «Volver a la vista inicial» van debajo del disco. Un solo lienzo WebGL a la vez: el del holograma es 2D.

## La mesa de cada curso

`herramientas/holograma/mesa.py` la hace en Blender: madera, mampara y acento salen de `docs/aula-plano.md`, y cada curso tiene su objeto (ábaco, pesas, peones, libro, sólidos, globo, cuna de Newton, matraces).

```sh
python herramientas/holograma/mesa.py celular quimica base salida.png 48     # y otra vez con «luz»
```

La base se aclara con gama 0,86 y las dos se guardan en webp a calidad 82. **La cámara del script y `CAMARAS` de `holo.js` son la misma:** si cambia una, cambia la otra.

## Con el salón

- `Holo.mirar(ctx, curso)` al entrar a `unidad`, `practica`, `lectura` o `camino`; `Holo.apagar()` al salir. Los llama `app/sala/cascara.js`.
- Al llegar a una estación, la cámara del salón debería terminar frente al disco: en celular, centrado y al 40 % del alto; en PC, al 37 % del ancho y 72 % del alto. Ahí funde a esta mesa. `docs/aula-plano.md` lo pone hoy cerca del borde de abajo.
- Al entrar, el holograma se funde en 480 ms sobre lo que haya detrás, mientras la cámara del salón todavía llega. El texto se puede leer desde el primer cuadro.
- La posición del disco queda en `--h-x`, `--h-y` y `--h-r`.

## Modo plano

El interruptor está en Perfil → Aula → «Pantalla plana». Pone `html[data-pantalla="plana"]`: el holograma no se monta y la app queda con las estaciones de `app/sala/estaciones.js`, con las mismas funciones y sin mesa ni haz. Vale desde la siguiente pantalla.

`html[data-aula="plana"]` es otra cosa: el salón 3D se apaga solo cuando falta WebGL 2 o el equipo es lento. El holograma sigue, porque es un lienzo 2D que se pinta solo cuando algo cambia.

## Sin probar

Celular real de gama baja, equipos con WebGL dentro de este marco, lector de pantalla y alumnos.
