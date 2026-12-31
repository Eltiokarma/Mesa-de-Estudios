# La teoría dentro de un mundo 3D

27 dic 2026 · rama `tilo/teoria-mundos`. Es una muestra: no está en la app de los alumnos.

Gerson: «simplemente se necesita el personaje presentando (…) puede usar su mano y proyectarlas ahí en su mismo espacio, trasladarse a un ambiente 3D (…) el texto puede mantenerse, pero va a ser nuestro motor». La regla que sale de ahí: **el personaje lleva al alumno al lugar donde el «porque» se ve ocurrir**. El texto queda de subtítulo.

La primera lección es «El carrito sin motor»: Tilo explica la conservación de la energía mecánica (`fisica.trabajo-y-energia`, idea 4) con una maqueta en el salón, dentro de una montaña rusa y al pie de una cascada.

## Archivos (`herramientas/teoria-mundos/`)

| Archivo | Qué hace | ¿Se reutiliza? |
| --- | --- | --- |
| `guion-*.js` | Lo que dice, frase por frase | Uno por lección |
| `leccion-*.js` | Qué pasa en cada frase, preguntas, lo que queda para el cuaderno | Uno por lección |
| `pista.js` | La física: posición, altura y rapidez en cada segundo | Uno por tema |
| `mundo-*.js` | Un lugar: su escena, su luz, sus tomas y los puntos que se señalan | Uno por lugar |
| `viaje.js` | `planear()` y `en(plan, segundo)`: el estado sale entero de la frase y el segundo | Tal cual |
| `escenario.js` | Cámara, sitio del personaje, mano que señala y los dos traslados | Tal cual |
| `taller3d.js` | Mallas, cielo, árboles, barra partida, letreros, hilo de luz | Tal cual |
| `app.js`, `index.html`, `estilos.css`, `armar.js` | La página de muestra | Tal cual |

## Cómo se hace otra

**1. La idea, en una oración con «porque».** «El carrito sube sin motor porque ya traía energía desde la salida, por estar en alto.» Si no sale en una oración, son dos lecciones.

**2. El lugar mide la idea; no la adorna.** En una montaña rusa la altura se ve, y la altura es la mitad de la energía. Prueba: tapa los letreros. Si el lugar no cambia cuando cambia la idea, no sirve.

| Unidad | Lugar | Qué se ve ocurrir |
| --- | --- | --- |
| Transporte celular | La membrana, con el personaje del tamaño de una proteína | El agua pasa hacia donde hay más soluto, y el nivel sube |
| Presión en líquidos | Una laguna, bajando con el personaje | La misma tapita recibe más fuerza a cada metro |
| Gases | Dentro de un globo | Las moléculas golpean la pared más veces al achicarla |
| Funciones | Una combi en una avenida recta con marcas | La gráfica nace del recorrido |
| Volumen de sólidos | Una caja que se llena con cubitos de un litro | Capas iguales, una encima de otra |

**3. El guion**, con las reglas de quien escucha dos veces:
- Primero el lugar, quién está, qué se quiere saber. La pregunta se dice con todas sus palabras.
- Todo dato se oye, no solo se ve: «a 15 metros del suelo», no «aquí».
- Al cambiar de lugar se dice para qué («Falta saber si el camino importa. Por eso te traje…») y al volver se repite la pregunta.
- La respuesta correcta nombra la opción y avisa que falta el porqué.
- El caso final cambia una sola cosa. Aquí, el camino.
- El cierre no estrena nada y no pasa de 60 palabras.
- Lo oye alguien que no lo escribió, dice la idea con su «porque» y resuelve un caso gemelo.

**4. El estado.** Cada frase es una lista de acciones: `{ en: 'palabra', pon: { barra: 1 }, dura: .9 }`. `en` es una palabra que se dice en esa frase (`'15#2'` es la segunda vez). Con eso, pausar, repetir y saltar de parte siempre muestran lo correcto.
- `camara`, `tilo` y `mundo` son traslados. `senala` y `mira` llevan el nombre de un punto del mundo.
- Los números de la física salen de `pista.js`; no se escriben a mano.

**5. Los traslados.** Son dos y significan cosas distintas:
- **Crece** (`modo: 'crece'`): se entra en la maqueta. La maqueta es el mismo mundo en pequeño, así que la entrada no tiene corte.
- **Puerta** (`modo: 'puerta'`): se va a otro lugar. El círculo nace de su mano derecha.

**6. Las tomas.** Cada mundo da `toma(nombre, estado, alta)` con el centro y el ancho y alto que deben verse; `escenario.js` calcula la cámara. `alta` es la pantalla de celular. El personaje va a la derecha, sobre su disco, y lo que explica queda libre a su izquierda.

**7. Cada magnitud con su medida.** La altura va en metros, en una cota de tinta. La energía va en partes de la barra («3 de 4 partes»), nunca en metros: un rótulo «15 metros, energía potencial» enseña que la energía se mide en metros. Y lo que se dice igual se ve igual: si dos cosas bajan 20 metros, salen y llegan a la misma altura en la pantalla, a la misma distancia de la cámara.

**8. El color dice una cosa.** Carmín: energía potencial. Celeste: energía cinética. Oro: lo que el personaje señala. El fondo va apagado para no competir.

## Reglas que ya costaron un arreglo
- El personaje es diestro y señala con la derecha, desde su sitio. En el código su mano derecha es `'I'`.
- Nunca hay dos personajes a la vez: si en el otro lado aparece en otro sitio, primero se mete por la puerta.
- Su sombra solo se proyecta cuando va en el carrito. De pie en el disco está cerca de la cámara, y la sombra caía lejos como una mancha.
- Los árboles lejanos van con menos caras y sin sombra: el parque bajó de 100 a 65 mil triángulos.
- Un letrero no se pone sobre la cara ni sobre otro letrero. Se revisa en 390 × 760 y en 960 × 540.

## Cómo se revisa
1. `node --test herramientas/teoria-mundos/teoria-mundos.test.js`: lo que dice coincide con el motor de la unidad, cada acción cae en una palabra que existe y ninguna respuesta corta el camino.
2. Una hoja de cuadros de cada frase en los dos tamaños, y el recorrido entero en video.
3. `node herramientas/teoria-mundos/armar.js <carpeta>` arma la página.

## Lo que falta
- Voz. Hoy la boca y los tiempos salen del subtítulo (`pizarra-viva/sin-voz.js`). Con la grabación se cambia ese archivo y nada más.
- Verla en un celular de verdad y con alumnos.
- La página tiene su propio reproductor. Para entrar a la app hay que pasarla a la pestaña de teoría.
