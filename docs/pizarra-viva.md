# La pizarra viva

27 dic 2026, al día el 31. Se abre desde el salón (docs/sala.md); con la sala apagada no se ve. Lo que falta para los alumnos: docs/mesa-3d-a-la-app.md.

Gerson: «es la mascota el director del contenido, ya no simplemente una figura 3D que se mueve y señala». La regla que sale de ahí: **nada aparece, cambia ni se borra en la pizarra si el compañero no lo hace**. El ejemplo sigue en dos dimensiones; quien lo escribe está en tres, en la misma escena.

Hay quince lecciones, al menos una por curso (`app/pizarra/indice.js`). Las cuatro primeras son las que Tilo ya tenía grabadas: «El carrito de Rosa», «Rosa, con el doble», «El cajón en la rampa» y «Las monedas de Nico». La rampa abrió el camino, porque pide lo que hace un profesor de pie frente a la clase: dibujar, cortar en partes, escribir la cuenta, tachar, borrar y mover algo con la mano.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `nucleo/letra-de-mano.js` | Su letra: cada carácter son trazos, en el orden en que los hace una mano. Diseño propio |
| `nucleo/pizarra-viva.js` | `planear()`: una frase con sus segundos, su trazo y dónde se para. `en(p, t)`: lo que hay en ese instante. `director()`: lo actúa |
| `nucleo/pizarra-vista.js` | Pinta ese instante en SVG y da lo escrito como texto, para quien no ve |
| `nucleo/personaje.js` | `toca('I', punto, cierra)` lleva la muñeca a un sitio exacto; `postura({…})` inclina o empina el cuerpo; `andar(…, { prisa })` |
| `herramientas/personajes3d/palabras.js` | En qué segundo se dice cada palabra, a partir de la boca y las marcas de la grabación |
| `herramientas/personajes3d/fondo.py viva` | La foto del salón con la pizarra a la altura del compañero |
| `app/pizarra/indice.js` | Qué lecciones hay, de qué curso y tema son, quién las da y qué archivos traen. Es lo único que carga el salón |
| `app/pizarra/lector.js`, `escenario.js` | La pantalla de la lección (`LectorPizarra.abrir(caja, …)` y `cerrar()`) y su 3D |
| `app/pizarra/pizarra.css` | Su aspecto, todo dentro de `.pizarra-l` |
| `herramientas/pizarra-viva/` | `armar.js` hace una página suelta con las lecciones; `guion-grabado.js` saca de la grabación los tiempos y la boca |
| `app/pizarra/kit.js` | Lo que comparten las lecciones: flechas, medidas, textos con colores, gente de papel y las acciones |
| `app/pizarra/mundo-carrito.js` | El mercado de Rosa: el piso, el carrito, las fuerzas y la energía en cuadraditos de 10 J. Lo usan sus dos lecciones |
| `app/pizarra/objetos.js`, `cosas-*.js` | Lo que sale de la pizarra en 3D: quién lo pinta y las cosas de cada lección (abajo, «Sale de la pizarra») |
| `app/pizarra/leccion-*.js` | Una lección entera: sus piezas, lo que hace en cada frase y sus preguntas |
| `app/pizarra/lecciones.test.js` | Lo que cumple cualquier lección. Revisa sola cada `leccion-*.js` nueva |

## Hacer otra lección

**1. Qué hay en la pizarra.** Centímetros, x a la derecha, y hacia arriba. `sitios` dice dónde espera, según de qué parte se hable.

```js
const def = { w: 236, h: 90, sitios: [[146, 118], [999, 246]], inicio: { ang: 36.87 }, hay: ['camion'], piezas: {
  r2: { tipo: 'texto', t: '0,6 × 200 N = 120 N', x: 152, y: 49, alto: 6.4, tinta: 'o' },
  jala: { tipo: 'trazo', de: V => flecha(caja(V), …), tinta: 'o', g: 1.3 },      // si depende de V, se mueve con lo que él arrastra
  camion: { tipo: 'imagen', w: 66, h: 65, svg: '…', en: V => [V.cam, 15, 0] },
  bloques: { tipo: 'granos', n: 12, q: 3.8, en: (i, V) => [x, y, 'e'] } } };
```

**2. Qué hace en cada frase**, en orden. `en` y `hasta` son palabras que dice en esa frase; si no van, sigue apenas termina lo anterior.

```js
l4: [{ haz: 'escribe', que: 'r1', en: 0, hasta: 'seis' }, { haz: 'escribe', que: 'r2', en: 'cero#2', hasta: 'niutons' }],
l6: [{ haz: 'mueve', V: { ang: 0 }, agarra: punta, en: 0, dura: 2.2 }],
```

| Acción | Qué hace |
| --- | --- |
| `escribe`, `dibuja` | La punta recorre los trazos, y se ve hasta donde va la punta |
| `siembra` | Los granos nacen por donde pasa la mano |
| `mueve` | Cambia una variable del dibujo llevándola de un punto (`agarra`) |
| `corre` | Suelta algo y el motor lo mueve; la mano se aparta |
| `borra` | Pasa la mota; `caja` si borra una zona entera |
| `toca`, `recorre` | Señala con el plumón, sin dejar tinta |
| `resalta` | Pasa una franja clara por detrás de lo escrito (una pieza `trazo` con `velo`) |
| `camara` | Acerca la vista a una parte y se queda ahí hasta que otra la mueva. No ocupa la mano |

Una frase que empieza con «~» no se dice: es un momento en que trabaja callado.

**La cámara** la pide el guion, con motivo: `{ haz: 'camara', a: [x0, y0, x1, y1], en: 'aprieta' }`, en centímetros de la pizarra, o `'todo'`. Si PC y celular necesitan partes distintas, `{ pc: […], cel: […] }`. Sale medio segundo antes de la palabra, y lo que se escribe ahí espera a que llegue.

**Los colores** van por cantidad: `texto('[o:3] ÷ [h:5] = [o:0,6]', …)`. El 0,6 lleva el color de la flecha a la que pertenece, y el plumón cambia de color con él.

La lista también puede ser una función del estado, `S => […]`, cuando lo que hace depende de lo que contestó el alumno. Un renglón que se escribe en varios golpes de voz va con `partes('r', '3 ÷ 5 = 0,6', [3, 4], …)`, que da `r_0`, `r_1` y `r_2`; los cortes cuentan letras sin espacios.

Un grano puede ser un recorte en vez de un cuadradito: con `formas: { o: '<svg…>', e: '…' }`, `en` dice qué forma toca y cuánto va girado (de 1 a 0). Así un adulto de la combi se vuelve escolar cuando Tilo pasa por su asiento.

**3. El recorrido**, en `pasos`: `{ d }` frases seguidas, `{ op }` una pregunta con opciones, `{ busca }` un valor que el alumno prueba, `{ btn }` una pausa y `aparte` un desvío que vuelve.

**4. Los números**, desde el motor de la unidad, con una prueba que los compare. Ver `leccion-rampa.test.js` y `leccion-rosa.test.js`.

**5. Ponerla en el salón.** Una línea en `LISTA` de `indice.js`. `indice.test.js` avisa si el tema no existe o falta un archivo.

**6. Que cumpla las reglas.** `node --test app/pizarra/lecciones.test.js` recorre la lección con cada respuesta, en PC y en celular. Avisa si algo aparece solo, si la mano sale de la vista, si un texto cae sobre otro, si la letra queda chica, si algo va apretado o si él tapa lo escrito.

## Reglas

- **El reloj es la voz.** La mano avanza mientras habla y casi se detiene en sus pausas. Si la voz terminó y le falta, acaba en silencio y recién después sigue la otra frase.
- **Vuela, no está pegado al piso.** Antes de cada trazo el motor prueba lugares alrededor de la punta, a distinta altura y con el cuerpo echado hacia un lado o hacia el otro, y se queda con el que menos tapa y menos lo hace viajar. Una postura es `[x, y, giro]`: el hombro, en centímetros de la pizarra, y cuánto va echado, en radianes.
- **El vuelo tiene peso.** Se agacha antes de despegar, se inclina hacia donde va, frena pasándose un poquito, y las piernas y la cola llegan después. Quieto en el aire, flota. Es `actor.vuela({ x, y, z, g, r }, { dura })` en `nucleo/personaje.js`; con `null`, baja y se para.
- **Mide un 20 % menos que parado en el aula** (`TAM`), para que quepa entre las cosas.
- **La punta queda delante de él**, nunca encima de su cabeza ni a su espalda. Los trazos largos los sigue volando.
- **La cara siempre se ve.** Mira la punta mientras escribe y al alumno cuando le habla.
- **La pregunta queda escrita** y la respuesta del alumno también: si marcó 50 N, Tilo escribe 50, lo tacha y pone 40 N al lado.
- **La misma escala para todas las flechas.** Si una mide el doble, es el doble.
- **No tapa lo que hay que leer.** Usa la mano que estorba menos y se aparta apenas termina. De cerca, muchas veces entra solo el brazo. Cada lección lo mide (`cubierto`): menos del 8 % de lo ya escrito mientras trabaja, y menos del 1 % al terminar.
- **Nada va apretado.** Un texto queda al menos a 1,1 cm (o a la cuarta parte de su letra, si es más) de cualquier línea, flecha o dibujo. Cada flecha lleva su nombre o su valor suelto al lado. Si una pieza va encima de otra a propósito, como el camino que se pinta sobre la rampa, se marca con `encima: 1`. Lo que ya no se usa, se va: el camión se aleja apenas descarga.
- **Lo que ya se vio despacio, después va de un solo empujón.** El primer metro de Rosa se hace paso por paso; los últimos, de corrido.
- **La cuenta va en renglones cortos**, y lo secundario («≈ sen 37°»), chico y debajo de su número. Así, al empezar un renglón no tapa el final del anterior.
- **Se acerca para leer un detalle y se aleja para ver la relación.** Siempre de corrido, nunca de golpe, y una sola vez por idea. Si dos cosas se comparan, tienen que entrar juntas.
- **La letra chica solo se escribe con la cámara cerca.** En celular no baja de 14,5 px; lo comprueba la prueba de cada lección, igual que la mano siempre esté a la vista.
- **Un color por idea**, el mismo en la flecha, la palabra y la cuenta. Nunca solo el color: cada número va con su palabra o su unidad.
- **En el celular**, con la vista en «todo», la cámara se corre a la mitad donde está trabajando. Mientras él espera, el alumno la corre con el dedo.
- **Con movimiento reducido** no vuela, no traza ni se acerca: cada cosa aparece entera, y él y la vista cambian de lugar con un fundido corto.
- **Sin 3D**, la pizarra se hace igual, sin Tilo. **Sin voz**, corre el mismo reloj con subtítulos.

## De lejos, con la mano mágica

Es la forma que pidió Karma el 27 de diciembre: lo importante es que no tape. Una lección la usa con `magia: true` en su `def`. Karma vio la rampa y la aprobó: ahora la usan las cuatro.

- **Se para al costado, de cuerpo entero**, y no pasa por delante de lo escrito. La cámara no se mueve: se mueve lo que está escrito (`nucleo/pizarra-magica.js`, `ventana` y `cuadro`). `PLANO` dice qué se ve en PC y en celular, en qué parte de la pizarra se escribe y de qué tamaño es él.
- **Es diestro.** El plumón va siempre en su derecha, que queda del lado de la pizarra. La magia es del brazalete, que va en la izquierda, pero mueve con cualquiera de las dos (abajo, «Las dos manos»). En el código, su derecha es `'I'`: el lado que se ve a la izquierda.
- **La mano mágica** hace cada `camara`: se alza medio segundo antes, se cierra, barre en arco y suelta. Lo escrito va con ella, y un aro igual en la palma y en lo que tomó dice que es él. También arrastra, siembra y borra.
- **El plumón mágico** escribe en el aire lo mismo que aparece allá. Un hilo de luz, del color de la tinta, va de la punta al trazo solo mientras escribe.
- **Los brazos giran desde el hombro**, así las manos viajan en arco, llegan con peso y se asientan. El pecho y la cadera acompañan. Para girar o correrse da pasos: cerca para trabajar, un paso atrás para ver el conjunto.
- **Ninguna mano hace dos cosas a la vez.** `planear` espera a que suelte la pizarra antes de darle otra cosa. La derecha solo mueve si no está escribiendo en ese mismo momento.
- **Las dos manos** (Karma, 1 ene 2027: «también puede hacerlo con el brazo derecho… también pueden señalar dos cosas a la vez… o hasta 3 o 4»). Una sola regla para los ocho, en la pizarra y en los mundos 3D (`PizarraMagica.reparte`):
  - Una cosa la lleva **el brazo que le queda más cerca**. Si esa mano está escribiendo, la lleva la otra.
  - Dos, tres o cuatro cosas: trabajan **las dos manos**, hasta dos cosas cada una. Si todas están al mismo lado, se voltea hacia allá; una mano va alta y la otra, baja.
  - **La luz va derecho de la mano a la cosa** (`PizarraMagica.camino`). No rodea ni cruza al compañero, ni se cruza con la de la otra mano. Cada quien le pone su manera, en chico.
  - **Acercar o alejar** la pizarra se hace con las dos manos, que se abren o se juntan. Correrla, con una.
  - **El plumón escribe y el brazalete mueve**, igual que antes: cuando trabaja la mano del plumón, el plumón se recuesta en el antebrazo y el aro de luz del brazalete se prende en esa muñeca. Así no hace falta un segundo brazalete.
  - Varias a la vez, **solo para comparar o contar**: `SENALA([[x, y], …], 'palabra')` y, al mover, `con: V => [[x, y], …]`. Una cosa sola sigue siendo lo normal.
- **Las zonas** (`camara`) abrazan lo que se está haciendo, para que el dibujo llene la pizarra y quede centrado. En PC suele bastar una vista por idea; en celular entra menos, y él la corre de una parte a la otra. Su esquina, abajo a la derecha, queda libre. `def.mira` es la zona con que se abre la lección.
- **Lo que no toca se apaga.** `luz` y `dentro` dicen cuánta luz lleva cada pieza: lo que cae fuera de la zona, o quedaría cortado en el borde, baja al 10 % junto con el movimiento, y si el marco lo cortaría, desaparece. Lo que él está haciendo siempre se ve.
- **La mano termina con la voz.** `planear` prueba la frase a su ritmo y, si a la mano le va a faltar más de medio segundo, apura el trazo de esa frase (`PRISAS`, hasta 2,5 veces). Una frase sin voz trata de no pasar de 3,6 s. Si ni así alcanza, hay que pasar algo a la frase vecina.
- La prueba «de lejos» de `lecciones.test.js` cuida todo eso y que la letra no baje de 14,3 px. Medido píxel a píxel, en las cuatro su cuerpo tapa menos del 0,3 % de lo que se explica.

## Cada compañero, a su manera

La pizarra es la misma; la forma de dirigirla sale del carácter (docs/personajes-3d.md). `def.quien` dice quién da la lección, `ESTILOS` en `nucleo/pizarra-magica.js` dice cómo mueve la pizarra, y `escenario.js` trae su cuerpo cuando hace falta.

| | Mueve la pizarra | Explica | Mientras espera |
| --- | --- | --- | --- |
| Tilo | Cierra la mano, toma y jala con todo el cuerpo | Dibuja el movimiento y lo suelta | Los brazos sueltos |
| Bruna | La empuja con la palma, derecho y frenando en seco; el cuerpo casi no se mueve | `cuenta`: un golpecito por átomo y sube el número · `enfrenta`: una palma por lado, como una balanza; si son iguales se juntan | La izquierda en la cintura, y se planta |
| Neri | La lleva con la mano abierta y un rizo en medio, como en el agua | `gira`: la mano da la vuelta con la figura alrededor de su centro · `dos`: traslada con las dos manos parejas | Las manos juntas, con la cola en movimiento |
| Iris | La pasa por arriba, como una página, sin apuro | `enlaza`: tiende con el ala una flecha de una idea a la otra | Un ala doblada; el libro va bajo la otra (`guarda`) |
| Mara | Con el brazo estirado, como un compás; las orejas llegan después | `gira` con `desde`: su brazo es el radio y marca el mismo ángulo · `proyecta`: una mano va de costado y la otra derecho hacia abajo, y las orejas hacen lo mismo | Las manos juntas, una oreja doblada |
| Luma | La corre con el peso, de un pie al otro, despacio | `cuenta` sin levantar el índice: recorre el grupo y sube el número · `enfrenta` para comprobar: junta las manos | Las manos juntas, y se balancea |
| Nox | Un gesto corto y preciso, con el cuerpo quieto | `enlaza`: un arco entre dos formas que dicen lo mismo · `encuadra`: abre las dos alas hacia las esquinas y la condición queda en un marco (listo; su lección ya no lo pide) | Las alas atrás |
| Faro | Con todo el cuerpo, y se pasa un poco | `elige`: un camino en cada palma, los sopesa y suelta el que descarta | De lado, abierto |

**También cambia el ritmo** (31 dic, pedido de Karma: «ese movimiento también delata su personalidad»). `MANERAS`, en `nucleo/pizarra-viva.js`:

| | La cámara | Lo que arrastra | El plumón en el aire |
| --- | --- | --- | --- |
| Bruna | Derecho, frena en seco | Igual | Corto |
| Neri | En curva, un poco más larga | Parejo, sin tirones | Amplio: es la que más escribe |
| Faro | Un cuarto más rápida; quiebra el rumbo a medio camino y se pasa un poquito | Rápido, con rebote | Suelto |

Lo rápido es el traslado, no la lectura: el dibujo queda quieto el mismo tiempo en los ocho. **La luz sale del brazalete, o de la otra muñeca si es la que mueve** (`muneca`, en `escenario.js`): fuerte al tomar algo y después baja, para no quitarle la mirada al dibujo.

- **`cuenta`** `{ que, va, p, g }`: `p` son los puntos, `va` la variable que sube, `que` la pieza que la escribe y `g` el grupo, para que el dibujo marque lo ya contado (`V.g`, `V.k`). Apenas empieza otra cosa, la marca se va.
- **`enfrenta`** `{ a, b, dif }`: dónde está cada lado y cuál pesa más. Las dos manos quedan ocupadas, así que no escribe a la vez.
- **`gira`** y **`dos`** van dentro de `mueve`: `gira: [x, y]` es el centro y `vuelta` cuántos grados; `dos: 1` usa las dos manos. **`enlaza`** `{ que }` traza una pieza con la izquierda. **`proyecta`** `{ que: [de costado, hacia abajo], p, x, y }` lleva un punto a los dos ejes a la vez. **`cuenta`** acepta `desde`: cuántos ya estaban contados. **`encuadra`** `{ que: [media, media], p }` abre un marco desde el centro. **`elige`** `{ a, b, fuera, que }` muestra dos caminos; con `fuera` descarta uno y `que` lo tacha.
- **Una lección sin grabación** lleva `sinVoz: true` y su `guion` pasa por `sin-voz.js`: del subtítulo salen el tiempo de cada palabra y la boca. Las anclas son palabras del subtítulo. Cuando haya voz, se cambia el guion y nada más. Cada cifra y cada signo dura lo que se tarda en decirlo («−20 N» no es una sílaba), y un quinto dato, `{ pausa: n }`, deja n segundos callados al final de la frase, para mirar.
- **Hojas nuevas:** `def.h` puede ser más alta que la pizarra. La segunda ecuación del agua está 150 cm más arriba, y Bruna la baja con la palma.
- **«Los tres ángulos, en una recta»** (Neri): no mide, demuestra. Media vuelta sobre la mitad de un lado lleva el ángulo junto a C y deja el borde paralelo a la base. La punta se puede mover y todo la sigue.
- **«Hacia dónde va la idea»** (Iris): la relación es una flecha que llega, se quiebra o regresa, y el conector la nombra. Lo que el lector espera va en líneas cortadas; lo que pasó, en líneas llenas.
- **«La altura del punto que gira»** (Mara): el ángulo, las dos proyecciones, los números y la onda salen de una sola variable, así que nunca se contradicen.
- **«El cuadrado más grande que entra justo»** (Luma): el máximo común divisor, quitando cuadrados de una cartulina. Lo que sobra es la resta, y por eso el último que entra justo es la respuesta.
- **«Cuando el orden se da la vuelta»** (Nox): multiplicar por −1 lleva cada número al otro lado del cero, y ahí se ve por qué cambia el signo. Cada resultado se comprueba con un número que cumple y otro que no.
- **«Dos que se contradicen»** (Faro): primero prueba caso por caso y después muestra el camino corto. Qué letrero dice la verdad lo calcula la lección; no está escrito a mano.
- **«El agua, átomo por átomo»:** el dibujo, la ecuación y el inventario comparten columnas. Un átomo que se va deja su silueta, para que «antes» se siga viendo; el que falta se dibuja como hueco.

## La pizarra no obliga a recortar

Decisión de Gerson, 31 de diciembre. Vale para todas las lecciones.

- **No se recorta nada de «Las monedas de Nico» ni de «El carrito de Rosa».** Los cortes que se habían propuesto quedan descartados: «Con letras» y la regla en Nico; el peso, la normal y el piso liso en Rosa.
- Si algo no entra o no se entiende, primero se busca otra forma de explicarlo: una segunda pizarra, un objeto, una animación en 3D. Solo se borra lo que confunde o satura.
- El personaje no dicta para que el alumno copie en su cuaderno.
- Lo que ya sale de la pizarra está en la sección que sigue. Entrar a un lugar en 3D se trabaja aparte; aquí se anota cuando esté.

## Sale de la pizarra

Pedido de Karma (31 dic): «tienes que salir de la pizarra. Y esa es una regla». Lo que ocurre o tiene volumen se ve en 3D delante de la pizarra; en ella quedan solo las cuentas. `app/pizarra/objetos.js` pinta los objetos en el mismo lienzo y con la misma cámara que el compañero, y les pone su sombra sobre lo escrito.

```js
objetos: { farol: { en: V => ({ x, y, sale, z, hondo, e }), caja: V => [x0, y0, x1, y1], hace: K => ({ g, mueve(V, t) }) } }
```

- **`en`** dice dónde está, en centímetros de lo escrito. `sale` va de 0 (plano, no se ve) a 1 (afuera); `z`, cuánto se despega; `hondo`, qué parte de su fondo se guarda, para lo que es grueso y alargaría mucho la sombra.
- **`hace`** arma el objeto una vez con el taller `K` (materiales, formas y `letra`, que usa la misma mano que la pizarra). **`mueve`** lo pone como digan las variables. Todo sale de `V`, que se mueve con `MUEVE`: por eso pausar, repetir o saltar muestra siempre lo correcto. `t` es solo para lo que flota o burbujea.
- **Al correr la pizarra** el objeto se aplana y se va con ella; no cruza el marco.
- **Lo que se mide o se lee va de frente y quieto.** Se inclina para entender el volumen y vuelve de frente para contar.
- **Sin WebGL** no hay compañero, pero los mismos objetos se dibujan en un lienzo común (`pintaPlano`). Con movimiento reducido no flotan.
- **Cada hoja va 150 cm más arriba** que la anterior; más cerca, en celular se asoma la vecina.
- **No usar `V.g` ni `V.k`:** son de `cuenta`.

Las piezas de cada lección están en `cosas-<lección>.js`:

| Lección | Quién | Qué sale de la pizarra |
| --- | --- | --- |
| «El huevo de Milagros» | Bruna | El frasco con su huevo y el gas, la cáscara tan de cerca que se ven sus partículas, el huevo a contraluz |
| «Los globos de Nilda» | Bruna | Cuatro globos atados que se acomodan solos, y las dos moléculas con sus pares |
| «El farol de Lucio» | Neri | Los faroles, que se abren en caras y se cierran, y las varas que se cortan |
| «El reloj de doña Justa» | Faro | El puesto, el terminal y su bus, los relojes, y una cinta de minutos que se corta en pedazos |

## En el salón

- **Cómo se llega:** al entrar a un curso, el compañero lleva un cartel con el nombre de su lección. Se abre con un toque en el cartel o en él, con la tecla E o con «Pizarra con …» en los botones del curso. También caminando hasta él. Ofrece la primera que no has terminado. La ruta es `#/pizarra/<id>` y «Volver» regresa al curso.
- **Teclado:** Espacio pausa, R o ← repite la frase, → salta a la pregunta, los números responden, + y − mueven el valor que se prueba y Enter continúa.
- **En pantalla ancha** (desde 900 px) la escena es tan grande como deje el alto. Debajo van el subtítulo, siempre con sitio para dos renglones, y los controles; a la derecha, la pregunta. La letra crece con la ventana. A 1920 × 1080: escena de 1416 × 772, columna de 432, pregunta de 26 px y opciones de 23. Si la ventana mide menos de 861 px de alto, los controles pasan a la columna y ese alto queda para la escena.
- **Al cerrar** se sueltan el 3D, el audio y las teclas.

## Dónde va la voz

`app/pizarra/voz/voces.json` dice qué lecciones tienen grabación. Hoy es `{}`: todas van con subtítulos y el mismo reloj. Para ponerle voz a una:

1. Dejar `app/pizarra/voz/<id>.js`, que llene `window.VOZ3['<frase>'] = '<mp3 en base64>'`. Si los tiempos cambian, también `window.GUION_PIZARRA['<id>'] = [frases]`.
2. Agregar `"<id>": "<id>.js"` a `voces.json`.

Ningún audio está en el repositorio, que es público. La página privada lo toma de sus carpetas: `python3 herramientas/sala3d/vista.py <salida> <carpeta de la voz> [otra carpeta …]`. Cada voz va en su propio paquete (`voz-<lección>.json`, de 1,2 a 3,1 MB) y baja al abrir su lección; la entrada no la carga. Hoy tienen voz once lecciones: las cuatro de Tilo, «El huevo de Milagros», «Los globos de Nilda», «El farol de Lucio», «El reloj de doña Justa», «El agua, átomo por átomo», «Los tres ángulos, en una recta» y «Dos que se contradicen». Las tres últimas se grabaron el 2 de enero de 2027, cuando ya tenían su guion con subtítulos: `frases-a-guion.py` corta la grabación y `sin-voz.js` toma de ella los tiempos, sin cambiar el texto. Las fórmulas y los grados se leen como los dice la voz («H₂O», «hache dos o»).

**De un audio grabado a un guion:** `python3 herramientas/pizarra-viva/voz-a-guion.py <carpeta de los mp3> <modelo ASR> <salida> [lección]` escucha cada frase y escribe `app/pizarra/guion-<lección>.js` (texto, segundos de cada palabra y boca). La voz sale aparte, en la carpeta de salida, y no va al repositorio.

**Verla sin navegador:** `herramientas/pizarra-viva/grabar.js foto|tira|video <lección> <salida> …` corre el lector de verdad sobre un WebGL por software. Sirve para revisar y para mostrar; no reemplaza al navegador.

## Lo que falta

Verla en un navegador y en un celular de verdad: hasta ahora se dibujó con un WebGL por software. Ocho lecciones tienen voz grabada; las otras siete van con subtítulos. Dónde vivirá el audio en la app de los alumnos lo decide Gerson.
