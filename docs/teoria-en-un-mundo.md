# La teoría dentro de un mundo 3D

27 dic 2026 · rama `tilo/teoria-mundos`. Es una muestra: no está en la app de los alumnos.

Gerson: «simplemente se necesita el personaje presentando (…) puede usar su mano y proyectarlas ahí en su mismo espacio, trasladarse a un ambiente 3D (…) el texto puede mantenerse, pero va a ser nuestro motor». La regla que sale de ahí: **el personaje lleva al alumno al lugar donde el «porque» se ve ocurrir**. El texto queda de subtítulo.

Hay tres lecciones: «El carrito de Rosa», que sale de la pizarra y vuelve a ella (`leccion-rosa-mundo.js`); «Rosa, con el doble», que compara dos carritos y va una sola vez a la pizarra (`leccion-doble-mundo.js`), y «El carrito sin motor», que ocurre toda en mundos. La primera que se hizo es «El carrito sin motor»: Tilo explica la conservación de la energía mecánica (`fisica.trabajo-y-energia`, idea 4) con una maqueta en el salón, dentro de una montaña rusa y al pie de una cascada.

## Archivos (`herramientas/teoria-mundos/`)

| Archivo | Qué hace | ¿Se reutiliza? |
| --- | --- | --- |
| `guion-*.js` | Lo que dice, frase por frase | Uno por lección |
| `leccion-*.js` | Qué pasa en cada frase, preguntas, lo que la lección guarda sola | Uno por lección |
| `pista.js` | La física: posición, altura y rapidez en cada segundo | Uno por tema |
| `mundo-*.js` | Un lugar: su escena, su luz, sus tomas y los puntos que se señalan | Uno por lugar |
| `viaje.js` | `planear()` y `en(plan, segundo)`: el estado sale entero de la frase y el segundo | Tal cual |
| `acciones.js` | Las palabras con que se escribe una lección: escribir, señalar, entrar por la pizarra y volver | Tal cual |
| `escenario.js` | Cámara, sitio del personaje, mano que señala y los dos traslados | Tal cual |
| `pizarra-3d.js`, `mundo-pizarra.js` | La pizarra de pie en el salón, donde el personaje escribe y por donde se entra a otro lugar | Tal cual |
| `gente-3d.js` | Personas de bulto que caminan según los metros que avanzan | Tal cual |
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

**5. Los traslados.** Son tres y significan cosas distintas:
- **Crece** (`modo: 'crece'`): se entra en la maqueta. La maqueta es el mismo mundo en pequeño, así que la entrada no tiene corte.
- **Puerta** (`modo: 'puerta'`): se va a otro lugar. El círculo nace de su mano derecha.
- **Marco** (`modo: 'marco'`): el dibujo de la pizarra se abre como una ventana y es el lugar. Al volver, el lugar se encoge hasta ser el dibujo, y la cuenta se escribe al lado de lo que se vio. Es la forma de salir de la pizarra (`docs/formas-de-explicar.md`).

**El paso «marco», para usarlo en otra lección.** Hace falta un mundo con pizarra (`mundo-pizarra.js` ya lo es) y otro mundo que sepa dibujarse:
1. El otro mundo da `lineas(S)`: trazos en metros, `{ t: tinta, g: grosor, p: [[x, y, z], …] }`, y `clave(S)`, que cambia cuando el dibujo cambia. `escenario.js` los proyecta desde una toma de ese mismo mundo; por eso el trazo y la cosa calzan sin acomodar nada a mano.
2. La lección dice `estampa: { mundo, toma, marco }` (qué se dibuja y en qué zona de la pizarra) y `w_dib` de 0 a 1 (cuánto va dibujado). Lo que se escribe va en `PIZARRA.piezas`.
3. El traslado: `{ en: 0, mundo: 'mercado', modo: 'marco', marco: 'izq', dura: 1.6 }`, junto con el de `camara` y el de `tilo`. `leccion-rosa-mundo.js` los tiene juntos en `entra()` y `vuelve()`.
- Un compañero puede pararse dentro del mundo y no solo en su disco: el mundo lo dice con `sitios` y `sitio(n, S)`, y `actitud(S)` acomoda el cuerpo. `mundo-plaza.js` lo usa para que Faro cuente a saltos.
- El paso `{ corta }` de `PASOS` deja que el alumno aparte de a uno hasta que no sobre nada (`app.js`, `aparta`).
- Una pregunta con `insiste: ['sin', 'pero']` deja probar: si el alumno elige otra, ve qué pasa y vuelve a elegir; sigue cuando da con una de esas. Sirve cuando equivocarse enseña, como en los viajes de `leccion-conectores-mundo.js`.
- Con movimiento reducido no hay viaje: cambia de una vez, con un fundido de un cuarto de segundo.
- Sin 3D se abre la lección de pizarra de siempre con la misma voz (`respaldo` en la lección). Se descarga recién cuando hace falta.

**6. Las tomas.** Cada mundo da `toma(nombre, estado, alta)` con el centro y el ancho y alto que deben verse; `escenario.js` calcula la cámara. `alta` es la pantalla de celular. El personaje va a la derecha, sobre su disco, y lo que explica queda libre a su izquierda.

**El compañero va a donde está la cosa.** No se queda en su disco: la lección lo manda con las palabras de `acciones.js`.
- `ve('farol', 'redondo', { lado: 'I', dura: 2 })` se acerca flotando y se queda al lado. `pisa('mesaL', 'es', { camina: 1 })` lo mismo, de pie y andando. `casa('cuantos')` vuelve al disco.
- El mundo dice cuánto ocupa cada cosa con `bulto(punto, S)`: `{ c: centro, r: medio ancho, h: medio alto, piso }` (`piso` es la altura de la mesa o del suelo que la sostiene; `null` si cuelga). Con eso el escenario calcula dónde se pone para la toma que se está viendo, en PC y en celular.
- Si la cosa queda entre él y a donde va, pasa por detrás. Nunca cruza por delante, y siempre queda dentro del cuadro aunque la cámara viaje a la vez.
- Cada uno va a su manera (`nucleo/paseo.js`). La lección solo dice a dónde, cuándo y en cuántos segundos: menos de .7 s es un tirón.
- **Antes de una pregunta o de que el alumno use sus manos, en casa y quieto.** Lo cuida `probar-mundo.js`. Entre pregunta y pregunta se queda donde estaba, sin mecerse.
- El lado se elige por los letreros: si «3 que suben» va a la derecha, él va a la izquierda. `node mirar.js mide <página> nada` recorre la lección sin pintar y dice en qué segundo tapa un letrero o la cosa, o se sale.
- Con `pasea: 1` en la lección, las pruebas piden además que pase fuera del disco buena parte del tiempo.
- En un celular casi nunca cabe al costado. `escenario.js` baja al compañero, de a poco, al piso libre de adelante; `bulto(q, S, alta)` recibe si es celular, para que el mundo agrande la cosa cuando su letrero va al lado.
- `bulto` cuenta también la flecha y el letrero de la cosa, mientras se ven: si crecen, él se corre.
- Las dos manos dicen una relación, no adornan: las dos partes de la barra en «se repartió», la salida y el carrito en «la misma altura», la gota y el carrito antes de preguntar cuál llega más rápido. Si la luz de una cruza un letrero, se señala el borde y no el centro.
- Las cinco de Tilo (`rosa`, `doble`, `rampa`, `nico`, `energia`) ya van así. La montaña rusa no usa `acciones.js`: escribe el mismo sitio a mano con `junto(punto, en, dura, 'lado=D:al=.42')`.

**7. Cada magnitud con su medida.** La altura va en metros, en una cota de tinta. La energía va en partes de la barra («3 de 4 partes»), nunca en metros: un rótulo «15 metros, energía potencial» enseña que la energía se mide en metros. Y lo que se dice igual se ve igual: si dos cosas bajan 20 metros, salen y llegan a la misma altura en la pantalla, a la misma distancia de la cámara.

**8. El color dice una cosa.** Carmín: energía potencial. Celeste: energía cinética. Oro: lo que el personaje señala. El fondo va apagado para no competir.

## Reglas que ya costaron un arreglo
- El plumón escribe y el brazalete mueve, como en la pizarra, y con la misma regla de las dos manos (docs/pizarra-viva.md). Con la derecha (`'I'`) lleva el plumón, y solo lo tiene junto a la pizarra (`senala: 'pluma'`). Todo lo demás lo señala la mano que queda más cerca, medida como se ve en la pantalla; el aro de luz se prende en esa muñeca y la luz va derecho a la cosa.
- **Varias cosas a la vez**, de dos a cuatro: `senala(['cara1', 'cara2'], 'triangulos')`. Trabajan las dos manos. Solo donde la frase compara o cuenta (las cuatro caras sueltas, los dos pares libres, seis fichas contra veinte). Si una luz tendría que pasar por encima de la otra cosa o de un letrero, se señala una sola.
- El lugar va en tonos fríos y apagados, y lo que se estudia, claro y cálido con los bordes oscuros. Si el carrito y el piso son del mismo tono, no se encuentra.
- La cámara sigue a lo que se mueve (`sigue`) y solo se abre cuando importa la distancia entera (`tramo`). Se comprueba a 390 píxeles de ancho: el letrero se lee y el carrito ocupa por lo menos un cuarto del ancho.
- Nunca hay dos personajes a la vez: si en el otro lado aparece en otro sitio, primero se mete por la puerta.
- Su sombra solo se proyecta cuando va en el carrito. De pie en el disco está cerca de la cámara, y la sombra caía lejos como una mancha.
- Los árboles lejanos van con menos caras y sin sombra: el parque bajó de 100 a 65 mil triángulos.
- Quien está al frente va con la cámara también mientras ella viaja. Si se queda en su sitio del final, sale enorme o diminuto a mitad de camino.
- Para comparar dos casos, el de antes va al lado, transparente, con su letrero («la otra vez: 30 J por metro»). Nunca encima del de ahora.
- Un letrero no se pone sobre la cara ni sobre otro letrero. Se revisa en 390 × 760 y en 960 × 540.

## Cómo se revisa
1. `node --test herramientas/teoria-mundos/*.test.js`: lo que dice coincide con el motor de la unidad, cada acción cae en una palabra que existe y ninguna respuesta corta el camino.
2. Una hoja de cuadros de cada frase en los dos tamaños, y el recorrido entero en video.
3. La voz: `python3 herramientas/teoria-mundos/voz-a-guion.py <carpeta de la grabación> <reconocedor> energia` corta la grabación por frases, comprueba con un reconocedor que diga lo mismo que el guion y escribe `guion-energia-voz.js` (segundos y boca, va al repositorio) y el audio aparte. Una frase repetida va en un pedido nuevo, al final, con `usa`. Si la lección ya existía con subtítulos, como las de Nox, Luma y Mara, `hablada.js` le pone esos tiempos sin tocar el guion, y `grupos` dice cuántas palabras se dicen por cada una escrita («150°» son tres). «Dos equis» puede sonar a «doce x»: se comprueba con el reconocedor. El audio no está aquí, porque el repositorio es público; se le pasa a `armar.js`.
4. `node herramientas/teoria-mundos/armar.js <carpeta> energia <voz>` arma la página; con `rosa`, `doble`, `rampa` o `nico` arma las otras de Tilo, y con `reloj`, `farol`, `globos`, `huevo`, `agua`, `angulos` o `letreros`, las de Faro, Neri y Bruna. Las pruebas comunes a cualquier lección de un mundo están en `probar-mundo.js`, y lo que se repite de un lugar a otro (telas, maderas, casas, cordeles), en `lugar-3d.js`.
5. `node herramientas/teoria-mundos/mirar.js` saca fotos y video con la voz de la página armada, sin navegador.

## Lo que falta
- Verla en un celular de verdad y con alumnos.
- La página tiene su propio reproductor. Para entrar a la app hay que pasarla a la pestaña de teoría.
