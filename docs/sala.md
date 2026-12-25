# La sala: la interfaz espacial de Mesa

24 dic 2026. Pedido de Gerson: la interfaz de pegatinas se siente vieja; se cambia toda, para cada curso, con tres bocetos como guía de funcionamiento. Este documento manda sobre `docs/diseno.md` cuando la sala está encendida. Entra detrás de un interruptor y la interfaz de siempre sigue igual.

## Cómo se navega

Un solo espacio con tres distancias. Entrar es acercarse y volver es alejarse por el mismo camino.

| Distancia | Ruta | Qué se ve |
| --- | --- | --- |
| Sala | `#/inicio`, `#/cursos` | Tu mesa de estudios: al centro «Tu lección» con Continuar, y a los lados los ocho cursos en arco. El cuarto del fondo es el del curso que está al centro |
| Curso | `#/curso/<id>` | Sus unidades en arco, en el orden de sus ramas |
| Unidad | `#/unidad/<id>` | La mesa: el tema al centro y sus estaciones en la barra de abajo |
| Dentro | `#/unidad/<id>/…` | La estación abierta (Ideas, Ejemplos, Laboratorio, Ejercicios, Glosario) |

Las rutas son las de siempre: el botón atrás, los enlaces y la recarga siguen funcionando.

**La llegada.** Al abrir la app, la cámara cruza la puerta y llega a la mesa (1,3 s). Se salta con cualquier toque, tecla o rueda, y pasa una vez al día (`localStorage['sala-llegada']`): quien vuelve no espera. Con «reducir movimiento» no hay cruce. Código: `llegar` en `sala.js` y en `cascara.js`.

**Qué se ofrece primero.** `leccion(x)` en `cascara.js` busca dónde quedó el alumno. El que empieza de cero no ve «Continuar», ve «Elige tu primer curso».

## Base común

`app/sala/sala.css` (tokens y piezas) y `app/sala/sala.js` (`window.Sala`), sin dependencias.

```js
const e = Sala.escenario(raiz, { curso: 'fisica', nivel: 'curso' }); // { cab, piso, consola, curso(id), nivel(n), pasar(dir, pintar), decir(t) }
const a = Sala.arco(el, [{ id, href, titulo, detalle, figura, abre }], { k: 0, nombre, alCambiar }); // { k, ir(k), soltar() }
const o = Sala.objeto(el, { quieta, src, cuadros: 24, alt }); // objeto renderizado que se gira, sin WebGL
```

Clases: `.s-panel` (superficie), `.s-btn`, `.s-btn.pri` (una sola por vista), `.s-btn.s-red` (redondo de 44 px), `.mesa` con `.mesa-escena` (el centro), `.mesa-lado` (indicadores) y `.mesa-mando` (controles).

Tokens: tinta `--s-tinta`, `--s-tinta-2`, `--s-tinta-3`; superficies `--s-panel`, `--s-panel-2`, `--s-hueco`; luz del curso `--luz` con `--luz-tinta` encima; tiempos `--s-micro` 120, `--s-corto` 200, `--s-medio` 320, `--s-largo` 480.

**La sala es oscura siempre.** Los colores de variables son los del tema oscuro (`--c-o`, `--c-i`, `--c-h`, `--c-d`, `--c-f`), que ya están medidos. La luz del curso es de la cáscara: no entra al dibujo (regla 4).

## Cómo se enchufa una estación

Quien hace la pantalla de una estación registra su pieza y la navegación la monta. Si no hay pieza o `sirve` dice que no, se abre la pantalla de siempre dentro de la sala.

```js
window.SalaPiezas = window.SalaPiezas || {};
SalaPiezas.mesa3d = {           // app/sala/mesa3d.js: cursos 3D
  sirve: ({ c, u, sub }) => true | false,
  montar(el, { c, u, sub, est, ctx }) { … return { soltar() {} }; },  // el = .mesa vacía, dentro del escenario
};
```

`sub` es lo que sigue a la unidad en la ruta: `teoria`, `teoria/laboratorio`, `teoria/ejemplos`, `teoria/glosario`, `ejercicios`…

## Reglas

1. El texto que se lee está de frente y quieto. La profundidad separa capas; nunca inclina una lectura.
2. Un panel es casi opaco: el contraste no depende del cuarto.
3. WebGL solo en el laboratorio, con `nucleo/kit/vivo3d.js`, y un lienzo por pantalla. Los objetos de la sala van renderizados.
4. Con «reducir movimiento» (`html[data-quieto]`, ver abajo) no hay acercamientos ni paralaje: los niveles cambian de golpe y el arco salta al panel.
5. Todo lo que se arrastra tiene botón y teclado.
6. Fluidez: en cada cuadro solo cambian `transform` y `opacity`. Nada de filtros, sombras animadas ni capas a pantalla completa superpuestas; el degradado que apaga el cuarto va pintado en el mismo fondo.

## Movimiento

`app/app.js` decide una sola vez y pone `html[data-quieto]`: manda Perfil → Movimiento (`est.prefs.movimiento`: `'si'`, `'no'` o `''` para seguir al equipo) y, si no hay elección, `prefers-reduced-motion`. Las piezas leen ese atributo, no la consulta del navegador. Si el equipo pide calma y nadie eligió, la sala arranca quieta y lo avisa sobre la mesa: «Activar» enciende el movimiento y repite la llegada; «Dejar así» quita el aviso. Las dos se cambian en Perfil. Se agregó porque un equipo con «reducir movimiento» activado apagaba las animaciones sin avisar y la mesa parecía trabada.

## El holograma

Lo que se aprende sale de un proyector sobre la mesa del curso: `app/sala/holo.js` (motor), `holo-escenas.js` (escenas), `holo-sala.js` y `holo.css` (lo enchufan a la teoría, la práctica, la lectura, el glosario y el laboratorio). El molde está en `docs/holograma.md`; el de la mesa 3D, en `docs/sala-mesa3d.md`.

## Hoja y teclas: las estaciones de siempre sobre la mesa

Desde el 25 dic es el aspecto del modo plano (`html[data-aula="plana"]`) y de las pantallas que no son de un tema.

`app/sala/estaciones.js` y `estaciones.css` acomodan en el espacio lo que pintan `app/practica.js`, `app/app.js`, `app/lectura.js` y `app/teoria.js`. Esos archivos no cambian: un oyente mira los hijos de `#app` y reparte la pantalla antes del primer cuadro.

- **Hoja:** lo que se lee para resolver (enunciado, datos, figura, pregunta, solución, ejemplos, lecturas, fichas del glosario) va en papel claro, de frente, con los colores de variable del tema claro.
- **Teclas:** las respuestas sobresalen y bajan al apretarlas. Al corregir, la correcta queda arriba con su rótulo, la elegida mal queda hundida y las demás bajan al ras. El color nunca va solo.
- En PC, la hoja va a la izquierda y las teclas a la derecha, a la vista mientras se lee; si la figura empuja la pregunta fuera de la pantalla, se repite sobre las teclas (oculta para el lector de pantalla).
- «Comprobar» y «Otro problema» quedan a la mano, encima de la barra; si hay solución escrita, «Otro problema» va después de ella.
- **Mazos:** la lista de ejercicios, con cuántos resolviste en cada uno. **Fichas:** el glosario; en celular giran como el arco. **Repisa:** Avance, con el objeto de cada curso, apagado si no empezaste.
- «Volver» de un ejercicio regresa a la lista de ejercicios de su tema.

## Imágenes y vista previa

- Objetos, cuartos y puerta salen de Blender: `herramientas/sala3d/{objetos,cuartos,puerta}.py` y `empacar.sh`.
- `python3 herramientas/sala3d/vista.py <carpeta nueva>` empaqueta la app entera como página privada, con todas las unidades abiertas y un alumno de prueba. No guarda avance ni habla con el servidor.

## Archivos con dueño que se tocaron

Son enganches mínimos y solo actúan con la sala encendida, salvo el ajuste de Movimiento:

- `app/app.js`: módulo `sala`, `ctxSala`, fichas de Movimiento en Perfil y `data-quieto`.
- `app/teoria.js`: tres llamadas a `Holo` (`dibujar`, `pintarJ`, `mira`).
- `nucleo/kit/vivo3d.js`: cambios de la mesa 3D (ver `docs/sala-mesa3d.md`).
- `app/sw.js`: los archivos nuevos en CASCARA.

## Lo que falta

- «Ver el camino», la prueba de entrada, el perfil y los momentos de Ideas usan los colores de la sala, pero conservan su distribución de siempre.
- Solo la balanza y la familia de parábolas tienen escena propia; las demás figuras se paran en la luz como están.
- Solo hay versión oscura.
- Sin probar: celular real de gama baja, lector de pantalla y los barridos `barrer.js`.
