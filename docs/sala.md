# La sala: la interfaz espacial de Mesa

24 dic 2026. Pedido de Gerson: la interfaz de pegatinas se siente vieja; se cambia toda, para cada curso, con tres bocetos como guía de funcionamiento. Este documento manda sobre `docs/diseno.md` cuando la sala está encendida. Entra detrás de un interruptor y la interfaz de siempre sigue igual.

## Cómo se navega

Un salón de clases en 3D por donde se camina (25 dic 2026; reemplaza a las cartas en arco, que Gerson rechazó). Medidas, sitios, paleta y formato: `docs/aula-plano.md`.

| Lugar | Ruta | Qué se ve | Qué se toca |
| --- | --- | --- | --- |
| Tu mesa | `#/inicio` | Tu escritorio a la entrada, con el dibujo de tu última lección hecho de luz, y el salón adelante | «Continuar», un acceso directo a cada curso de ese salón y el botón del otro |
| El patio | sin ruta: se pasa caminando | Las dos puertas, el campanario y el cielo | Cualquiera de las dos puertas |
| Un curso en preparación | `#/curso/<curso>` | Su sitio a medio armar y el aviso «Todavía no tiene lecciones» | «Ver otros cursos» |
| Todo el salón | `#/cursos` | El aula desde arriba, sin techo, con el nombre de cada curso sobre su módulo | Cualquier módulo o su nombre |
| Curso | `#/curso/<id>` | Su módulo: muebles, objetos y luz propios. Cada tema es un objeto | Un objeto, una rama, o anterior y siguiente |
| Tema | `#/unidad/<id>` | La mesa del curso: el dibujo del tema de pie en la luz del proyector y sus ideas debajo (`Holo.tema`) | La idea que sigue, las estaciones, la prueba y el simulacro |
| Pizarra | `#/pizarra/<id>` | El compañero del curso da su lección (docs/pizarra-viva.md), en la pizarra o dentro de un lugar (docs/leccion-en-el-salon.md) | Las respuestas, la pausa y la velocidad |
| Dentro | `#/unidad/<id>/…` | La estación abierta (Ideas, Ejemplos, Laboratorio, Ejercicios, Glosario); el aula queda quieta detrás | |

Las rutas son las de siempre: los enlaces y la recarga siguen funcionando.

**Volver y cambiar de curso son dos cosas** (26 dic 2026). Gerson no sabía qué botón salía hacia afuera, porque el de al lado llevaba a todos los temas. Ahora:

- **Arriba a la izquierda, «‹ Volver a …»** sube **un** nivel y dice a cuál: lo que abriste › su tema › su curso › tu mesa. El orden está en un solo sitio, `linaje(x, ruta)` de `cascara.js`. Debajo, el título dice dónde estás.
- **«Atrás» del navegador y del celular hace lo mismo.** El historial calca ese orden (`Rumbo`): lo que baja un nivel se apila, lo que es hermano se reemplaza (otra idea, otra estación, otro curso). `sala.test.js` lo recorre con 4 000 pasos al azar. Límite: quien abre la app en un enlace profundo y toca «atrás» sin haber tocado nada, sale de la app, como en cualquier página.
- **Arriba a la derecha, «Cursos»**, con palabra, en el mismo lugar en todas las pantallas: el plano del salón, dónde estás, tu lección y el buscador de temas.
- **La barra de abajo** es de la pantalla donde estás: Mesa, Avance y Perfil en tu mesa; las cinco estaciones dentro de un tema. En un curso no hay barra: están sus temas, y «Lista» los muestra todos.
- En la PC, lo que el puntero tiene encima dice a dónde lleva. La primera vez, una línea explica cómo mirar y entrar; se va con el primer gesto.

| Camino | Toques antes | Toques ahora |
| --- | --- | --- |
| Seguir tu lección desde la mesa | 1 | 1 |
| De una idea a otro curso | 4 | 2 |
| De una idea a buscar otro tema | 3 | 1 |
| De una idea a tu mesa | 3 | 2 |
| De tu mesa a un curso | 1 | 1 |

**Pasar de una pantalla a otra.** Entrar acerca y salir aleja: el contenido que se va se apaga en 110 ms (creciendo un poco si entras, encogiendo si sales) y el nuevo llega en 240 ms desde el lado contrario; entre hermanos solo se funde. La figura se prende cuando la cámara ya está frente al proyector. **Con el movimiento reducido** nada se desplaza ni cambia de tamaño: la imagen de antes se disuelve sobre la nueva (320 ms) y una línea dice de dónde a dónde. Si lo pide el equipo, tu mesa lo explica y ofrece activarlo; nunca se activa solo.

**Caminar.** Tocar un módulo, la pizarra, tu mesa o el piso lleva hasta ahí; arrastrar mira alrededor; la rueda avanza; en PC, W y S caminan, A y D van de costado sin girar, ← y → giran sobre el propio eje y ↑ y ↓ suben y bajan la vista (Gerson, 26 dic 2026: «WASD sea un movimiento y las flechas otro»). Las dos manos a la vez. Un cuadro junto a tu mesa muestra las teclas hasta que se prueban los dos grupos. No responden dentro de una lección ni al escribir, y ↑ ↓ siguen recorriendo una lista larga si el foco está en ella. El camino va siempre por el pasillo (`Aula.camino`) y dura entre medio segundo y poco más de uno: si el curso está a más de 4,5 m se arranca hacia allá, la imagen se disuelve y se aparece en los últimos pasos. La pantalla de destino ya se puede usar mientras la cámara llega. Nadie está obligado a caminar: los accesos directos y «Cursos» siguen a la mano.

**La llegada.** Una vez al día la cámara baja desde lo alto del salón hasta tu mesa (2,8 s); el resto del día entra por la puerta (0,9 s). Cualquier toque, tecla o rueda la termina. Con «reducir movimiento» se aparece en la mesa.

**Qué se ofrece primero.** `leccion(x)` en `cascara.js` busca dónde quedó el alumno. El que empieza de cero no ve «Continuar», ve «Elige tu primer curso».

**La pizarra** del fondo lleva el avance de verdad, escrito con tiza (`tiza` en `cascara.js`); tocarla abre Avance.

**Los compañeros** están cada uno en su curso y dan desde ahí su lección de pizarra: el cartel que llevan encima, un toque en ellos, la tecla E cuando estás al lado, o «Pizarra con …» entre los botones del curso.

## Modo plano

Son dos atributos, porque el salón pide WebGL y el holograma no:

- `html[data-pantalla="plana"]`: el alumno la eligió en Perfil → Aula. Ni salón ni holograma: listas y las pantallas de siempre.
- `html[data-aula="plana"]`: solo el salón va en listas; las lecciones siguen saliendo del proyector. Entra solo, sin guardarse como elección, si no hay WebGL 2 o si el equipo no llega a 20 cuadros por segundo después de bajar la resolución.

**Dónde cae lo que se mira.** La cáscara le dice al aula cuánto ocupan la cabecera y los mandos (`aula.margen`), y la cámara centra su tema en lo que queda libre. La parada frente al proyector usa la cámara de `CAMARAS` (`app/sala/holo.js`): el salón de verdad, quieto, es el fondo del holograma.

## Base común

- `app/sala/aula.js` (`window.Aula`): el salón, la cámara, los toques, los letreros HTML pegados a un punto del aula y el disco del proyector. Solo dibuja cuando algo se mueve.
- `app/sala/aula-modulo.js` (`window.Modulo`): carga los módulos horneados.
- `app/sala/sala.js` (`window.Sala`) y `sala.css`: tokens, escenario, consola y dibujos con cuerpo.
- `app/sala/cascara.js` (`window.SalaApp`): qué va en cada ruta.
- `herramientas/aula3d/`: `horno.py` arma y hornea en Blender (paquete `bpy`), `plano.py` tiene los números, `luz.py` la luz de todo el salón, `kit.py` las piezas y `correr.js` pinta el salón con el código de la app, sin navegador.

Clases: `.muelle` (lo que sigue, a la mano), `.atajos` (acceso directo a cada curso), `.cartel` (letrero pegado a un objeto), `.s-panel`, `.s-btn`, `.s-btn.pri` (una sola por vista), `.s-btn.s-red` (redondo de 44 px).

Tokens: tinta `--s-tinta`, `--s-tinta-2`, `--s-tinta-3`; superficies `--s-panel`, `--s-panel-2`, `--s-hueco`; luz del curso `--luz` con `--luz-tinta` encima; tiempos `--s-micro` 120, `--s-corto` 200, `--s-medio` 320, `--s-largo` 480.

**La sala es de día siempre** (Gerson, 26 dic 2026: «parece que todo está en modo noche»). Los colores de variables son los del tema claro (`--c-o`, `--c-i`, `--c-h`, `--c-d`, `--c-f`), que ya están medidos. La luz del curso es de la cáscara: no entra al dibujo (regla 4).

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

1. El texto que se lee está de frente y quieto. La profundidad separa partes o pasos; nunca inclina una lectura.
2. Lo que se lee va sobre una superficie casi opaca: el contraste no depende del aula.
3. Un solo lienzo 3D trabajando a la vez: el aula, o el laboratorio de una lección. Al entrar a un tema el aula queda en una imagen quieta (`quieta(true)`). (Antes: «WebGL solo en el laboratorio»; caminar pide tiempo real.)
4. La luz del aula va horneada en las texturas. Nada de luces ni sombras en vivo; lo único que cambia con la mirada es el brillo del piso, que es una cuenta en su sombreador.
5. Con «reducir movimiento» (`html[data-quieto]`) no hay caminata: se aparece en el lugar. Mirar arrastrando sigue al dedo.
6. Todo lo que se toca en el aula tiene su botón en HTML, para teclado y lector de pantalla.
7. Nada flota sin apoyo: un objeto está sobre un mueble y un holograma sale de un proyector.

## Movimiento

`app/app.js` decide una sola vez y pone `html[data-quieto]`: manda Perfil → Movimiento (`est.prefs.movimiento`: `'si'`, `'no'` o `''` para seguir al equipo) y, si no hay elección, `prefers-reduced-motion`. Las piezas leen ese atributo, no la consulta del navegador. Si el equipo pide calma y nadie eligió, el aula arranca quieta y lo avisa sobre los accesos: «Activar» enciende el movimiento y repite la llegada; «Dejar así» quita el aviso. Las dos se cambian en Perfil. Se agregó porque un equipo con «reducir movimiento» activado apagaba las animaciones sin avisar y la pantalla parecía trabada.

## El holograma

Lo que se aprende sale de un proyector sobre la mesa del curso: `app/sala/holo.js` (motor), `holo-escenas.js` (escenas), `holo-sala.js` y `holo.css` (lo enchufan a la teoría, la práctica, la lectura, el glosario y el laboratorio). El molde está en `docs/holograma.md`; el de la mesa 3D, en `docs/sala-mesa3d.md`.

## Hoja y teclas: las estaciones de siempre sobre la mesa

Desde el 25 dic es el aspecto del modo plano (`html[data-pantalla="plana"]`) y de las pantallas que no son de un tema.

`app/sala/estaciones.js` y `estaciones.css` acomodan en el espacio lo que pintan `app/practica.js`, `app/app.js`, `app/lectura.js` y `app/teoria.js`. Esos archivos no cambian: un oyente mira los hijos de `#app` y reparte la pantalla antes del primer cuadro.

- **Hoja:** lo que se lee para resolver (enunciado, datos, figura, pregunta, solución, ejemplos, lecturas, fichas del glosario) va en papel claro, de frente, con los colores de variable del tema claro.
- **Teclas:** las respuestas sobresalen y bajan al apretarlas. Al corregir, la correcta queda arriba con su rótulo, la elegida mal queda hundida y las demás bajan al ras. El color nunca va solo.
- En PC, la hoja va a la izquierda y las teclas a la derecha, a la vista mientras se lee; si la figura empuja la pregunta fuera de la pantalla, se repite sobre las teclas (oculta para el lector de pantalla).
- «Comprobar» y «Otro problema» quedan a la mano, encima de la barra; si hay solución escrita, «Otro problema» va después de ella.
- **Mazos:** la lista de ejercicios, con cuántos resolviste en cada uno. **Fichas:** el glosario; en celular se ve una a la vez. **Repisa:** Avance, con el objeto de cada curso, apagado si no empezaste.
- «Volver» de un ejercicio regresa a la lista de ejercicios de su tema.

## Imágenes y vista previa

- El salón y la mesa: `python3 herramientas/aula3d/horno.py <aula|aula-letras|patio|mesa> <carpeta>` (de `aula-letras` solo se copian los `.webp`: la malla es la misma); los cursos, `horno_modulo.py <curso> <carpeta> --muestras 36`. Lo que sale se copia a `app/sala/aula/`. Si cambia una luz (`luz.py`), se hornea todo.
- Para mirar antes de hornear: `luz.py`. Para ver lo que pinta la app, con sus triángulos y llamadas: `correr.js`. La auditoría de la sala: `docs/auditoria-sala.md`.
- Las dos fotos del salón que se ven mientras carga: `sh herramientas/aula3d/portadas.sh`. Se rehacen cuando cambia el horneado.
- Los objetos de la repisa de Avance: `herramientas/sala3d/objetos.py` y `empacar.sh`.
- `python3 herramientas/sala3d/vista.py <carpeta nueva>` empaqueta la app entera como página privada, con todas las unidades abiertas y un alumno de prueba. No guarda avance ni habla con el servidor.

## Archivos con dueño que se tocaron

Son enganches mínimos y solo actúan con la sala encendida, salvo el ajuste de Movimiento:

- `app/app.js`: módulo `sala`, `ctxSala`, fichas de Movimiento en Perfil y `data-quieto`.
- `app/teoria.js`: tres llamadas a `Holo` (`dibujar`, `pintarJ`, `mira`).
- `nucleo/kit/vivo3d.js`: cambios de la mesa 3D (ver `docs/sala-mesa3d.md`).
- `app/sw.js`: los archivos nuevos en CASCARA.

## Lo que falta

Para llevarla a los alumnos, con sus riesgos y cómo volver atrás: `docs/mesa-3d-a-la-app.md`.

- «Ver el camino», la prueba de entrada, el perfil y los momentos de Ideas usan los colores de la sala, pero conservan su distribución de siempre.
- Solo la balanza y la familia de parábolas tienen escena propia; las demás figuras se paran en la luz como están.
- Solo hay versión de día.
- El salón completo no se ha visto en un navegador real: se revisó corriendo su código con `herramientas/aula3d/correr.js`. Falta medir su fluidez.
- Sin probar: celular real de gama baja, lector de pantalla y los barridos `barrer.js`.
