# Teoría interactiva: el molde de las 152 unidades

14 de noviembre de 2026. Es el contrato común de la teoría. Lo leen todas las sesiones que escriben teoría antes de tocar código. Si algo de aquí choca con `CLAUDE.md`, manda `CLAUDE.md`. Complementa `docs/escena-viva.md` (topes de texto, kit, mascota) y la sección 0 de `docs/pogil-v2-rive.md`.

**Pedido de Gerson (14 nov):** hacer la teoría, y que sea interactiva, no una página para leer. Tiene que presentarse con los tres skills de diseño (`diseno-y-animacion`, `arte-generativo-svg` y `estructura-visual-motion`) y con el compañero de cada curso, como pide la guía de personajes.

## 1. Fuentes (ya investigadas: no se vuelve a investigar)

Todo está en `docs/teoria/`.

| Archivo | Qué trae | Cómo se usa |
| --- | --- | --- |
| `matriz/<curso>.json` | Una ficha por unidad: `teoria` (núcleos), `condiciones`, `prerrequisitos`, `desempeno`, `escena_propuesta`, `otra_representacion`, `error_objetivo`, `fuentes` e `historia` (`historia`, `puente_escena` y `ecuaciones` en LaTeX con su `lectura` y sus `condiciones`) | Es la fuente principal: cada idea sale de un núcleo de `teoria` y de sus `condiciones` |
| `fuentes/teoria-152-unidades.html` (y `.txt`) | El expediente completo: síntesis, las 152 fichas, las precisiones por curso y los guiones desarrollados (MRU, Geometría 6, Trigonometría 15, porcentajes, dividir por x) | Antes de escribir un curso: leer su sección de «Precisiones» y sus guiones |
| `fuentes/historia-ecuaciones-1.pdf` y `-2.pdf` (y `historia-ecuaciones.txt`) | Historia, ecuaciones compuestas y diagramas por unidad. Páginas: física 4–24, química 25–45, aritmética 46–56, álgebra 57–68, geometría 69–81, trigonometría 82–100, razonamiento matemático 101–111, verbal 112–121 | La historia de la unidad y las ecuaciones con sus condiciones. Los diagramas inspiran la figura; no se copian |
| `fuentes/guia-personajes.pdf` (y `.txt`) | Los ocho compañeros: personalidad, voz, frases de ejemplo, expresiones E0–E9, gestos G1–G5 y el error sin humillación | La voz de cada línea que dice el personaje |

Las cifras de investigación y las fuentes no van al alumno (regla 8 de `escena-viva.md`); van en el archivo, como comentario o en `historia.fuente`.

## 2. Dónde vive y cómo se ve

- **Una unidad de teoría = un archivo** `contenido/teoria/<curso>/<unidad>.js`. El nombre es el id del catálogo sin el curso: `fisica.movimiento-rectilineo` → `contenido/teoria/fisica/movimiento-rectilineo.js`.
- `npm run catalogo` lo descubre solo y le pone a la unidad `teoria: { archivo, requiere, ideas }`. La puerta «Teoría» de la unidad pasa de «En preparación» a «3 ideas para jugar y entender».
- El service worker guarda el archivo y sus piezas: la teoría abre sin conexión. No hace falta tocar `app/sw.js`, `app/app.js` ni `app/teoria.js` para agregar una unidad.
- **Rutas:**
  - `#/unidad/<id>/teoria` abre la primera idea sin terminar;
  - `#/unidad/<id>/teoria/<idea>` abre esa idea;
  - `#/unidad/<id>/teoria/ficha` abre la ficha de repaso.

**La pantalla** (celular de 360 px primero):
- una fila de ideas deslizable, con ✓ en las terminadas, y la «Ficha de repaso» al final;
- la tarjeta de la idea:
  - la barra de los cinco momentos;
  - la figura del kit, que se queda a la vista al bajar;
  - la lectura en vivo;
  - la zona del momento;
  - el compañero del curso en un lugar fijo, con su línea de texto;
  - la acción principal, siempre en el mismo sitio.
- «¿De dónde sale esta idea?» (la historia) va plegada sobre la primera idea.

## 3. La secuencia: cinco momentos por idea

Una unidad tiene de 2 a 6 **ideas**. Cada idea es una relación que se puede comprobar, y recorre siempre los mismos cinco momentos. Es la versión corta de los cinco tiempos de POGIL v2 (`pogil-v2-rive.md` §5.1) con la regla 3: jugar, después predecir, después ver.

| Momento | Qué hace el alumno | Qué bloquea | Personaje |
| --- | --- | --- | --- |
| 1. **Juega** | Mueve la figura con controles (− y + o barra; nunca solo arrastre). Ve la lectura en vivo. Debe probar `minimo` casos distintos (el caso con que abre cuenta: son `minimo` − 1 cambios) | «Ya probé, sigo» explica cuántos cambios faltan; no se deshabilita. Sin misión, un contador lo va diciendo («Cambia un valor: te faltan 2 cambios para seguir.», con un punto por cambio); con misión el contador calla y lograrla ya deja seguir (19 nov, `avisoJuego` en `app/teoria.js`) | E1 `señala` → E0 `reposo` al primer toque |
| 2. **Predice** | Una pregunta neutra sobre algo que el juego **no** mostró, con el error típico entre las opciones | Sí: es el único bloqueo. Al comprobar, la figura muestra lo que pasa (`revelar`) | E3 `espera`; coincide E7 `celebra`; no coincide E5 `acompaña` |
| 3. **Mira** | Recorre la explicación como línea de tiempo de la figura (▶, cursor, ← →). Cada paso deja rastro | No | E4 `reposo` |
| 4. **La regla** | Lee la regla, su ecuación con el hilo de color y **la condición que la hace verdadera** | No | E6 `reposo` |
| 5. **Ahora tú** | Resuelve un caso nuevo (semilla), sin el juego. «No sé» abre la solución. «Otro caso» da otro | La idea queda terminada con un acierto | E7 `celebra` / E8 `acompaña` / `ayuda`; al terminar la unidad, `hito` |

El estado se guarda en `est.teoria[unidad].ideas[idea]`. Si el alumno ya predijo, no vuelve a predecir desde cero. La medición recibe eventos `{ tipo: 'teoria', unidad, idea, momento: 'juego' | 'prediccion' | 'ahora-tu' | 'fin', opcion, correcta, error, nose, ms }`.

**Rutas del plan (`pogil-v2-rive.md` §5.3) dentro del molde.** Los cinco momentos sirven a las cinco rutas; lo que cambia es qué se juega:
- **D · Descubrir:** se juega con la variable del fenómeno.
- **E · Seguir un ejemplo:** el juego recorre un ejemplo resuelto; los controles eligen el caso, y la predicción es «¿qué paso sigue?».
- **C · Comparar:** se juega deformando hasta que deja de cumplir; la predicción es «¿este caso cumple?».
- **R · Recordar:** el juego es tocar y ver; el «Ahora tú» se hace rápido y vuelve en el repaso.
- **A · Argumentar** (verbal): el juego es marcar la evidencia en el texto, con un control de opciones o una pieza propia; la predicción es elegir la lectura sostenible.

## 4. El formato del archivo

Se copia la forma de `contenido/teoria/fisica/movimiento-rectilineo.js`: es la unidad de referencia. Es UMD: en el navegador llama a `Teoria.unidad(def)` y en Node exporta `def`.

```js
{
  unidad: 'fisica.movimiento-rectilineo', version: '0.1.0',
  estado: 'borrador' | 'completa',     // completa = cubre todos los temas del catálogo
  requiere: ['/nucleo/kit/piezas/ejes.js'],   // piezas del kit; también el motor de una plantilla (/plantillas/<id>/motor.js) o /nucleo/elementos.js
  historia: { texto (≤ 70 palabras), pregunta (≤ 16), fuente: { titulo, url } },   // la fuente no se muestra
  ideas: [{
    id, titulo (≤ 6 palabras), temas: ['<tema exacto del catálogo>', …], pieza: '<id del kit>',
    juega:   { consigna (≤ 25), voz (≤ 16), minimo,
               controles: [{ id, etiqueta, min, max, paso, inicio, unidad, decimales, color: 'c-o' }
                          | { id, etiqueta, opciones: [{ valor, texto }] }],
               dibujo: valores => ({ datos, estado }), lectura: valores => partes (≤ 12 palabras),
               montar?(contenedor, { valores, pintar }) },   // solo si la pieza trae un gesto propio
    predice: { pregunta (≤ 40), voz, opciones: [{ id, texto (≤ 14), correcta } | { id, texto, error, siFuera (≤ 40) }],
               dibujo: { datos, estado }, revelar: { datos, estado }, coincide, noCoincide,
               orden?: 'fijo' },   // la app baraja las opciones; 'fijo' solo si sus letras se ven en la figura (correcta no primera)
    mira:    { pieza?, datos, base?, voz, pasos: [{ estado, texto (≤ 35), ecuacion }] },   // de 2 a 7 pasos
    regla:   { texto (≤ 30), ecuacion, condicion (≤ 22), voz,
               dibujo?: { pieza?, datos, estado? } },   // dibujo propio de la regla (4i); si no, la figura del último paso de «Mira»
    ahoraTu: { pieza?, voz, generar: semilla => ({ pregunta (≤ 40), dibujo?, opciones, solucion: { texto (≤ 20), ecuacion, dibujo? } }) },
  }],
}
```

- **Textos y ecuaciones** son listas de partes de `nucleo/ecuacion.js`:
  - `'texto'`;
  - `{ v: 'c-o', t: 'v' }` (variable con su color);
  - `{ frac: [num, den] }`, `{ sup: [base, exp] }`, `{ sub: [base, índice] }`;
  - `{ raiz }`, `{ vec }`, `{ abs }` y `{ par }`.
  - La raíz de otro índice es `{ raiz: radicando, indice }`. El índice es un texto (`'3'`, `'n'`) o, para que lleve el color
    de su variable (regla 4), una ficha `{ v: 'c-i', t: 'n' }` o una lista de fichas y textos. Nada de fracciones ni
    raíces en el índice: `Ecuacion.revisar` lo rechaza. Se dibuja chico, arriba a la izquierda del signo, y el signo crece
    con lo de adentro: en √(∛x) el de afuera cubre todo (18 nov; prueba en el navegador: `nucleo/ecuacion-dibujo.test.js`).
  Dos relaciones en una misma ecuación se separan con la parte `'   ·   '` (tres espacios a cada lado): en la regla grande cada una va en su línea.
  Un color por variable en toda la unidad, el mismo en el control, la figura, el texto y la ecuación (regla 4). Los colores de figura de las piezas son los mismos tokens sin `c-` (`'o'`, `'i'`, `'h'`, `'d'`).
- **Regla 1:** todo número que se ve lo calcula el archivo con código. Ningún resultado se escribe a mano si sale de una cuenta. Los casos de «Ahora tú» salen de `generar(semilla)` y dan al menos 5 casos distintos.
- **Las opciones incorrectas** llevan `error` (código de la idea errónea, el mismo de `docs/investigacion/` si existe; si no, uno nuevo marcado como hipótesis) y `siFuera`. `siFuera` empieza por lo que el alumno pensó bien y en qué caso sería cierto (regla 10 de `escena-viva.md`). Nunca «Incorrecto», «Elegiste…» ni «La correcta es…».
- **La figura:**
  - es una pieza del kit (`nucleo/kit/piezas/`): una función pura `dibujar(datos, estado) → SVG` con `alt(datos)`;
  - si ninguna sirve, se agrega una pieza nueva al kit con su `.test.js`, siguiendo el formato de las que hay (`ejes.js` es el modelo);
  - nunca se dibuja a mano dentro del archivo de teoría.
  Una pieza nueva:
  - lleva trazo del kit (`nucleo/kit/trazo.js`) y los tokens de variable;
  - no usa el color de marca ni el del curso;
  - tiene su afirmación escrita en el encabezado.
- **Cobertura:**
  - `temas` usa los textos exactos del catálogo;
  - una unidad `completa` cubre todos sus temas;
  - un tema puede repartirse en varias ideas, o una idea cubrir varios temas, si de verdad los enseña;
  - si una unidad necesita más de 6 ideas, se parte en dos archivos de lección. Excepción (Gerson, 18 nov): puede llegar
    a 7 si declara `septimaIdea: '<motivo>'` (hoy solo Las cuatro operaciones).

  Esto último todavía no está soportado: se anota en pendientes y se pide.

## 4b. Segunda tanda del molde (14 nov, noche): gesto directo, llaves, lupa, tipografía y laboratorio

**Pedido de Gerson.** Pidió cinco cosas:
- arrastrar la figura en el juego;
- tipografía cuidada y legible;
- llaves «}» giradas bajo las ecuaciones, para explicar los símbolos (con color solamente, se pierden);
- zoom en los gráficos;
- más laboratorio para juguetear.

**Gesto directo (`juega.arrastres`, también en las mesas del laboratorio).** Cada arrastre es una manija sobre la figura:

```js
arrastres: [{
  id: 'marca-5', etiqueta: 'marca de los 5 segundos',   // la etiqueta la lee el lector de pantalla
  color: 'c-o',                                          // el de la variable que mueve (regla 4)
  donde: valores => ({ x, y }),                          // dónde va la manija, en coordenadas del viewBox de la pieza
  mover: (punto, valores) => ({ v: … }),                 // el punto {x, y} del dedo → valores de controles
}]
```

- **Coordenadas.** `donde` y `mover` usan la geometría que exporta la pieza: `ejes.geometria(datos).X/Y` o `pista.escala(datos, x)`. Si la pieza no la exporta, se agrega a la pieza, con su prueba.
- **Paso y rango.** El lector ajusta cada valor al paso y al rango de su control: no hace falta redondear en `mover`.
- **Siempre con control.** Todo arrastre mueve controles que existen, con − y +; nunca solo arrastre. El validador lo exige y comprueba que la manija caiga en la figura y esté donde dice su valor.
- **Qué se arrastra.** Lo que el fenómeno pide (pogil-v2-rive §5.2): el vértice del triángulo, la marca de la pista, el tramo de la gráfica, el punto de la recta o la frase del texto.
  - Un deslizador rotulado no es el gesto. Queda como alternativa accesible.
- **Cómo se ve.** La manija es un anillo de 18 px con halo del color y una zona de toque de 44 px. Mientras se arrastra, la página no se desplaza; los casos se cuentan al soltar.
- **Unidad de referencia:** `fisica/movimiento-rectilineo.js`, ideas 1 a 3. Ahí se arrastran la salida y la marca de los 5 s, el tramo de retroceso y su fin, y el punto de partida y la inclinación de la recta v–t.

**Llaves (`{ llave, nota, color }` en `nucleo/ecuacion.js`).**
- Es una «}» horizontal bajo un trozo de la ecuación, con una nota corta de 3 palabras o menos: «dónde empezó», «lo que avanzó», «sobre el eje».
- Va en las reglas y en los pasos de «Mira» donde un símbolo necesita nombre. El color es el de la variable, pero la nota dice lo que es: así no depende solo del color.
- Con `arriba: true`, la llave va encima.
- Dos llaves seguidas tienen que caber a 360 px. Si no caben, se acortan las notas o se parte la ecuación con `'   ·   '`.

**Lupa.**
- Toda figura de la teoría (ideas, ficha y laboratorio) trae el botón de lupa.
- Abre la figura a pantalla completa, de 100 % a 400 %, con − y +, pellizco de dos dedos y Ctrl + rueda.
- No hace falta nada en el archivo de la unidad.

**Tipografía.**
- **Ecuaciones:** van en la serif del sistema (Cambria o Noto Serif), con las letras sueltas en cursiva, como en los libros. Así x no se confunde con × ni l con 1.
- **Números:** cifras tabulares.
- **Texto corriente:** en la fuente de la app.
- **Tamaños mínimos en la teoría:** lectura 18, ecuación 20, regla 24, consigna 16, etiquetas de momento 13.
- **Figuras:** llegan al borde de la tarjeta, para que el texto del SVG se vea a unos 14 px y no a 12,6.
- **Reglas para los autores:**
  - no usar mayúsculas sostenidas;
  - no partir números de su unidad;
  - escribir los exponentes con `{ sup }`, nunca «^».

**Laboratorio (`def.laboratorio`, de 1 a 5 mesas; desde el 15 nov, una puede ser la mesa 3D).**
- **La ruta:** `#/unidad/<id>/teoria/laboratorio`. Hay una puerta propia en la página de la unidad («Juega libre, sin preguntas») y un chip junto a la ficha.
- **Las mesas:** cada una tiene la forma de un juego (`id`, `titulo`, `pieza`, `consigna`, `controles`, `dibujo`, `lectura`, `arrastres`), sin mínimo ni preguntas.
- **Guardar casos:** «Guardar este caso» deja hasta 4 miniaturas, lado a lado, para comparar.
- **Si la unidad no trae laboratorio,** se usan los juegos de sus ideas. Pero la idea es que cada unidad traiga al menos una mesa más rica que sus juegos:
  - más controles;
  - rangos más amplios;
  - el caso raro que la idea no deja probar.
- **Ejemplo:** en física, la «pista con acelerador» junta MRU y MRUV en una sola mesa.

## 4c. Recorrido (15 nov): prueba del tema, colección e invitaciones

Detalle en `docs/recorrido.md`.

- **Prueba del tema.** ~~Obligatoria antes de la teoría~~. **Desde el 15 nov es opcional y va después de la teoría** (decisión de Gerson), con un botón en la unidad para volver a tomarla. El primer intento queda en `est.temas[u].entrada` (eventos con `fase: 'entrada'`); los siguientes, en `est.temas[u].intentos` (`fase: 'repetida'`), con otras semillas de las 60 validadas. Sale sola de los `ahoraTu` (semilla 500 + k, una pregunta por idea): cada idea necesita un `ahoraTu` cuya semilla 500 en adelante dé una pregunta válida, y el validador ya lo exige con sus 40 o más semillas.
- **Calibración.** Las ideas acertadas en esa prueba empiezan por la regla.
- **Colección.** Lo que el alumno guarda en el laboratorio es `{ unidad, mesa, valores }`, y la figura se reconstruye con `mesa.dibujo(valores)`. Por eso no se cambia el `id` de una mesa ni el de sus controles sin migrar `est.coleccion`.
- **Invitaciones** (`mesa.invitaciones`, de 1 a 6). Son retos libres, como «Haz que el carrito se detenga justo antes de los 10 m». Desde el 15 nov, cada una la comprueba el motor: ver 4d.

## 4d. Retos comprobados y glosario por tema (15 nov)

### Retos del laboratorio (`mesa.invitaciones`)

Cada invitación es un objeto; un texto suelto ya no pasa el validador:

```js
invitaciones: [
  { texto: 'Haz que el carrito se detenga justo antes de la marca de 10 m.',   // ≤ 16 palabras
    logrado: val => val.a < 0 && val.v0 > 0 && frenado(val) >= 8 && frenado(val) < 10,
    bien: 'Frenó antes de los 10 m. ¿Qué pasa si sales un poco más rápido?' },  // opcional, ≤ 16 palabras
  { texto: 'Guarda dos casos con la misma última marca y distinta aceleración.',
    logrado: (val, guardados) => /* … */ },                                    // con dos argumentos mira los casos guardados
]
```

- **`logrado` usa el motor de la mesa,** las mismas funciones que dibujan (regla 1). Nunca se compara con un número escrito a mano si el motor lo puede calcular.
- **Firma:** `logrado(valores, guardados, mesa)`. El tercer argumento da los rangos de los controles, para los retos de extremo («el mayor…») sin copiar los topes.
- **`testigo`** (opcional, de 1 a 6 casos de la grilla): los casos que cumplen el reto; el último es el actual y todos cuentan como guardados. Sirve para las coincidencias raras y las grillas enormes. El validador comprueba que el testigo de verdad cumpla el reto.
- **Qué revisa el validador:**
  - que el reto se pueda lograr: busca en toda la grilla de controles, o en una muestra fija si pasa de 20 000 casos. Con casos guardados, prueba pares de una muestra de 500 repartida por toda la grilla; antes de la ronda 3 eran los primeros 160 casos, y casi solo variaba el primer control;
  - que no esté ya cumplido al abrir la mesa;
  - que `logrado` no falle.
- **`pista`** (opcional, de 16 palabras o menos): la primera ayuda. Si el reto no trae una, sale una general. Después de la pista, «Muéstrame» pone el caso de la grilla que el motor da por logrado y que menos controles cambia. «Muéstrame» no está en los retos que piden casos guardados. Lo visto así cuenta como «Lo viste con ayuda», no como logrado.
- **Qué ve el alumno:**
  - una tarjeta «Reto · 1 de 4»;
  - al cumplirlo, «✓ Lo lograste», la línea `bien` del compañero y su pose de festejo (sin festejo si lo pidió en Perfil);
  - «Otro reto» salta al siguiente que falta.
- **Qué se guarda:** los retos logrados quedan en `est.teoria[unidad].lab.logradas[mesa]`. Cada logro va a la medición como `{ tipo: 'teoria', momento: 'invitacion' }`.
- **Cuántos:** de 3 a 6 por mesa y de varios tipos:
  - un extremo («la salida más lenta que…»);
  - un caso exacto («justo antes de 10 m»);
  - una forma («marcas como un acordeón»);
  - una comparación entre dos casos guardados.

### Glosario por tema (`def.glosario`)

**Pedido de Gerson:** «que el alumno no se encuentre con algo en chino». La parte común está en `nucleo/glosario.js`, con pruebas.

```js
glosario: [
  { termino: 'aceleración', simbolo: 'a', medida: 'm/s²',
    def: 'Cuánto cambia la velocidad en cada segundo.',            // ≤ 20 palabras, sin usar el mismo término
    ejemplo: 'De 0 a 10 m/s en 5 s: a = 2 m/s².',                  // opcional, ≤ 20 palabras
    ver: ['velocidad', 'pendiente'],                                 // opcional: otros términos del curso
    formas: ['aceleración', 'aceleraciones'] },                      // opcional: cómo aparece en el texto
]
```

- **Una definición por curso.** El término se define en la unidad que lo estrena; si otra unidad lo vuelve a definir, la prueba falla.
  - En las demás unidades del curso donde aparece, el lector lo marca igual. La hoja dice de dónde viene:
    - «Lo viste en «MRU, MRUV y caída libre»», si el alumno ya abrió esa unidad;
    - «Se explica en…», si todavía no la abrió.
  - Así los términos repetidos no se escriben dos veces y nunca quedan sin explicar.
- **Qué entra:**
  - las palabras técnicas que la unidad usa: magnitudes, nombres de leyes, de figuras, de funciones o de figuras retóricas;
  - las siglas (MRU);
  - las palabras comunes con sentido técnico: «trabajo», «potencia», «normal».
  - No entran las palabras de la escena, como «carrito».
- **De 6 a 15 términos** por unidad es lo normal; el tope es 24.
- **El término es una palabra, no un símbolo.** El símbolo va en `simbolo`, y la unidad de medida en `medida`.
- **Las formas.** Por defecto, el término y su plural simple. Una forma suelta se marca en todo el curso: si una palabra suelta tiene otro sentido en otra unidad, no la pongas como forma. Por eso «distancia» dejó de ser forma de «distancia recorrida».
- **Palabras con dos sentidos en el curso** («raíz», «tangente», «base»):
  - `{ termino, def, local: true }` vale solo en su unidad y ahí gana a la del curso; no cuenta como repetida;
  - `glosarioSin: ['carga']`, en la unidad, hace que esos términos del curso no se marquen ahí.
- **Qué texto cuenta.** Todo lo que el alumno lee, también las preguntas generadas de «Ahora tú». No cuentan los nombres internos: `id`, `error`, `tipo`, `valor`, `grosor`, `alt`, `temas`.
- **Qué revisa el validador:**
  - los topes de palabras;
  - que el término no se repita en la unidad;
  - que la definición no use el mismo término;
  - que cada término aparezca en el texto de la unidad;
  - que cada `ver` exista en el glosario del curso.
- **Herramienta de ayuda:** `node herramientas/palabras-glosario.js <unidad>` lista las palabras candidatas que ningún glosario del curso cubre todavía. Es un informe para decidir, no una prueba.
- **En la app:**
  - el término sale subrayado con puntos la primera vez que aparece en cada pantalla: consigna, pasos, regla, preguntas y ficha;
  - al tocarlo se abre una hoja abajo con la definición, el símbolo, la medida, el ejemplo y «Ver también»;
  - no se marca en los títulos, las opciones, las ecuaciones ni la lectura en vivo;
  - la puntuación pegada al término va con él y el renglón no se corta entre ellos: la que cierra (coma, punto, «»»)
    y la que abre (comilla, paréntesis, ¿, ¡; 19 nov: «« quedaba sola al final del renglón). `trozosTermino` en
    `app/teoria.js`, con prueba en `app/teoria.test.js`;
  - no aparece en la prueba del tema ni en el simulacro;
  - el chip «Glosario» de la teoría (`#/unidad/<id>/teoria/glosario`) muestra las palabras en **tarjetas de colores** (fase 2, 15 nov): un buscador arriba, un mazo deslizable por idea con el color de la idea (cada término va en la primera idea donde aparece), un mazo «Más palabras del tema» y otro «Vienen de otros temas». Cada tarjeta trae «Ver ejemplo», «Verla en la teoría» y «Ya me la sé» (`est.glosario[unidad][término]`: `'sabe'` o `'repasa'`). «Repasar con tarjetas» las muestra una a una para voltearlas: primero las marcadas para repasar y después las que no se marcaron. Queda libre, como el laboratorio.
  - Las marcas van a la medición como `glosario-marca` y `glosario-repaso`, con `{ termino, sabe }`.
  - Cada consulta va a la medición como `{ momento: 'glosario', termino }`. Las palabras más consultadas son las que el texto no está explicando bien.
- **Archivos:** `npm run catalogo` arma `app/datos/glosario/<curso>.json`. El servidor local lo arma al vuelo y el service worker lo guarda para usarlo sin conexión.
- **Unidad de referencia:** `fisica/movimiento-rectilineo.js`, con 12 términos y 4 retos comprobados.

## 4e. «Lee» y «Así se resuelve» (fase 2, 15 nov)

**Decisión de Gerson:** leer también es lúdico si la teoría se presta para ser digerible, y faltaban ejercicios resueltos paso a paso para que el alumno sepa por dónde empieza el análisis. Son dos momentos **opcionales por idea**: el lector los muestra solo si la idea los trae (`Teoria.momentosDe(idea)`), así que las unidades sin ellos siguen igual. Con los dos, la idea tiene siete momentos:

> Lee → Juega → Predice → Mira → La regla → Así se resuelve → Ahora tú

Desde el 28 nov hay un tercer opcional, «En el mundo», después de la regla (4k).

**«Lee»** (`idea.lee`), antes del juego:

```js
lee: { tarjetas: [   // de 2 a 4
  { titulo: 'Dos nombres', texto: 'Comparar restando da una razón aritmética…', ecuacion: [...], dibujo: { datos, estado }, pieza },
] }
```

- Tarjetas que se deslizan, con puntos de avance. El botón grande pasa de tarjeta en tarjeta y «Ir directo a jugar» salta. No pregunta nada ni bloquea.
- **No adelanta la respuesta de «Predice»** (regla 3: se juega y se predice antes de ver). Lee da contexto, vocabulario y qué mirar al jugar; la relación central se descubre después. Quien escribe la unidad lo revisa.
- La última tarjeta puede decir qué mirar en el juego («Mira qué le pasa al arco cuando el radio crece»).
- Evento `{ momento: 'lee', tarjetas, vistas, salto? }`.

**«Así se resuelve»** (`idea.resuelve`), después de la regla y antes de «Ahora tú»:

```js
resuelve: { pieza?, generar(semilla) → {
  enunciado, dibujo?,
  pasos: [ { tipo: 'pide' | 'datos' | 'regla' | 'cuentas' | 'aplica' | 'sentido', texto, ecuacion?, dibujo? } ],   // de 3 a 6
  respuesta,
} }
```

- Es un problema **del mismo tipo que «Ahora tú»** (el efecto del ejemplo resuelto: estudiar uno resuelto y después resolver uno parecido; ver `docs/fundacional.md`), con otras semillas (`azar(semilla + 900)`) para no regalar el caso de «Ahora tú».
- **Los números los calcula el mismo motor o las mismas cuentas** que «Ahora tú» (regla 1): nada escrito a mano.
- Los pasos tienen nombre fijo y un color cada uno: **¿Qué me piden?** (`pide`, siempre el primero) · **¿Qué tengo?** (`datos`) · **¿Qué regla uso?** (`regla`, obligatorio) · **Las cuentas** (`cuentas`, obligatorio; donde no hay cuentas, como en razonamiento verbal, va **Lo aplico**, `aplica`) · **¿Tiene sentido?** (`sentido`: unidades, orden de magnitud o comprobación).
- El lector los revela uno por uno con el botón grande («Paso 2: ¿Qué tengo? ›»); «Ver todos los pasos» los muestra de golpe; al final, la respuesta y «Otro ejemplo». Si un paso trae `dibujo`, la figura cambia en ese paso.
- Evento `{ momento: 'resuelve', semilla, pasos }`.
- El validador revisa 12 semillas: pasos y tipos, topes, ecuaciones, sin NaN y al menos 3 enunciados distintos. El glosario cuenta su texto (semillas 0 a 2).

**Unidades de referencia:** `aritmetica/razones-y-proporciones.js` (ideas 1 y 2) y `fisica/movimiento-parabolico-y-circular.js` (ideas 1 y 2).

## 4f. Contrato «se entiende sin profesor» (16 nov): misión, leyenda y aprendizaje

Manda `docs/plan-calidad.md`. Tres campos nuevos por idea; son obligatorios cuando la unidad declara `calidad: 2` (ya pasó por el contrato) y opcionales mientras no.

```js
aprendizaje: 'El poste mide lo mismo en cualquier unidad; cambia el número…',   // ≤ 25 palabras; no se muestra
juega: {
  consigna: 'Los postes de luz de Juliaca miden unos 8 m. Aquí medimos uno con tres reglas a la vez.',
  mision: { texto: 'Cambia el alto del poste hasta que la regla de centímetros marque 650.',   // ≤ 16 palabras
            logrado: val => Math.abs(val.L - 6.5) < 1e-9,       // el motor la comprueba (como un reto del laboratorio)
            bien: 'Listo: 650 cm. Mira las otras reglas: 6,5 m y 65 dm. Es el mismo poste.' },
  leyenda: [{ s: { v: 'c-o', t: 'L' }, t: 'el alto del poste' }, { s: 'dm', t: 'decímetro: 10 caben en un metro' }],  // ≤ 8 palabras
  …
}
```

- **`aprendizaje`:** lo que el alumno debe poder decir al terminar el juego. Lo usa el lector en frío para comparar.
- **`mision`:**
  - el lector la muestra junto a la consigna, arriba de la figura;
  - se marca con ✓ cuando `logrado` da verdadero, y registra el evento `mision`;
  - no bloquea nada: el único bloqueo sigue siendo la predicción (regla 3);
  - es la consigna del juego: con misión no se muestra el contador de cambios, y lograrla deja seguir aunque falten
    cambios para el `minimo` (19 nov; antes pedía «uno más» después de la misión lograda);
  - el validador exige que no esté cumplida al abrir y que alguien la pueda lograr.
- **`leyenda`:** cada símbolo de la figura y de la lectura, dicho en palabras. Va debajo de la lectura.
  - **La leyenda no da la respuesta de la misión** (18 nov, auditoría de Exponentes y radicales). Es fija y se lee antes de
    jugar. El validador junta los números de la leyenda (todos los de `s`; de `t`, los de una cuenta escrita: tras =, ×,
    ·, √ o ∛) y los compara con lo que se ve al abrir el juego (lectura y texto del dibujo en el inicio, consigna, misión,
    etiquetas y valor inicial de los controles, y los textos de todas las opciones, que se ven como botones) y con lo que se ve en los casos que cumplen la misión (o su `testigo`).
    Falla si un número de la leyenda solo aparece con la misión cumplida («× 4», «64 m²»). La leyenda dice qué es cada
    símbolo con palabras o con los valores del inicio.
- **`pregunta`** (por idea, ≤ 16 palabras, termina en «?»): la que responde la idea. La muestra el Resumen.
- **Lector en frío:** sus respuestas quedan en `rutinas/frio/<unidad>.md`.

**El mapa de ideas es la primera pantalla de la teoría (Gerson, 16 nov).** Antes se llamó «Reglas» y después «Resumen».
- **Navegación (auditoría con Norman, 16 nov; Gerson: «dale, con todo»).** El título es el tema; la línea chica dice «Teoría · N de M ideas». Debajo, un solo menú de pestañas finas, **Ideas · Glosario · Laboratorio**, siempre con una marcada: dentro de una idea queda marcada y dice «‹ Ideas», con la flecha de volver (el lector en frío no sabía cómo volver al mapa). La tira de ideas (los números) solo aparece dentro de una idea, para saltar entre ellas; en el celular las otras ideas van solo con su número.
- Al alumno se le dice **«tema»**, nunca «unidad» (en Magnitudes, «unidad» es el metro). En el código y en las rutas sigue siendo `unidad`.
- Entrar a `#/unidad/<id>/teoria` sin idea abre el mapa: una tarjeta por idea con su número o ✓, su nombre, «Sigue aquí» o «Terminada», la pregunta y lo que sigue abajo. Un solo botón principal, en la idea que sigue («Empezar» o «Seguir»); las demás llevan «Jugar» o «Repasar». La figura va a la derecha en pantalla grande y se abre con «Ver la figura» en el celular.
- **Nombres de las ideas:** cortos, del tema que enseñan («Cambiar de unidad», «Suma de vectores»); la pregunta hace de gancho. Nada de frases ingeniosas en el nombre.
- **Cada tarjeta da de dónde agarrarse (Gerson, 16 nov: sin definiciones, «se sienten que caen en nada»).** Debajo de la pregunta van:
  - «Vas a…»: el campo **`actividad`** de la idea (≤ 16 palabras), qué se hace en el juego sin adelantar lo que se descubre;
  - «Palabras de esta idea»: los términos del glosario que la idea estrena (el primero que los usa) y traen **`simple`**: una aproximación de todos los días, de 14 palabras o menos, sin repetir el término («Unidad: el pedazo con el que mides: un metro, un segundo, una cuchara»). Tocarlos abre la hoja del glosario con la definición y los ejemplos. La hoja y las tarjetas del glosario también muestran «En simple:»;
  - la leyenda del juego debajo de la figura, para que la figura se lea sola; solo los símbolos que se ven en esa figura.
  - La figura es el juego en su inicio, o con los valores de **`juega.resumen`** (`{ id: valor }`) si el inicio confunde (en Magnitudes, la balanza va con d = v · t y no con la fórmula que no cuadra).
  - En pantalla grande, texto a la izquierda y figura a la derecha.
  - Con `calidad: 2`, el validador exige `actividad` y de 2 a 4 palabras con `simple` por idea (`Glosario.porIdea`).
- **Es un mapa, no una hoja de respuestas.** La regla de una idea se ve cuando el alumno la termina; antes, solo si toca «Ver la regla», y eso se registra (`momento: 'resumen-regla'`). Leer la regla antes de jugar le quita sentido a la predicción (regla 3); Gerson eligió esta forma el 16 nov.

## 4g. Laboratorio por idea y glosario con varios ejemplos (Gerson, 16 nov)

- **`laboratorioIdeas`** (en la unidad): `{ 'id-de-mesa': ['id-de-idea', …] }`. Dice qué idea practica cada mesa.
  - El laboratorio se muestra agrupado por idea, y cada mesa dice «De la idea N: …».
  - Una idea sin mesa propia aporta su juego («El juego: …»), sin la misión: en el laboratorio nada se califica.
  - Una lista vacía significa que la mesa no practica ninguna idea de la unidad: va en «Más mesas del tema» (el grupo de la lista del laboratorio; en Ejercicios el título es «Más ejercicios del tema»).
  - El validador exige una entrada por mesa, con ideas que existan.
  - Las 475 mesas se asignaron el 16 nov leyendo título, consigna y controles de mesas e ideas.
  - Siete mesas quedaron sin idea, porque su tema no lo enseña ninguna idea: `dobles-y-color` (biomoléculas), `enlace-que-gira` (hidrocarburos), `piramide-cuadrados` (sucesiones de aritmética), `prisma-corte` (prisma y pirámide), `dos-giros` (ángulo trigonométrico), `cono-corte` (cónicas) y `cuantificadores` (lectura en inglés). Al rehacer esas unidades hay que decidir si el tema merece su propia idea o si sobra la mesa.
- **`ejemplos`** (en un término del glosario): una lista de 2 a 4 ejemplos, de 20 palabras o menos cada uno, que reemplaza a `ejemplo`. El lector muestra «Ver 3 ejemplos». Una unidad con `calidad: 2` pide 3 ejemplos o más por término propio.

## 4h. Ejemplos resueltos (pestaña «Ejemplos», Gerson 16 nov)

Gerson: «hay un gap entre los ejercicios y la teoría. Debería haber ejercicios resueltos que no se hagan paso a paso,
sino que estén resueltos, explicados con texto en colores y/o imágenes». Eligió una pestaña aparte del tema y 3 niveles
con 5 ejemplos por nivel en cada idea.
- **`ejemplos`** (en una idea): 15 objetos `{ nivel: 1|2|3, titulo, enunciado, figura?, solucion: [{ texto, ecuacion? }], respuesta }`.
  - Nivel 1, base: un solo paso. Nivel 2, intermedio: dos pasos o unidades compuestas. Nivel 3, tipo examen.
  - Se escriben a mano, con los números comprobados (el comentario de la constante dice qué cuentas se revisaron).
  - Texto y ecuaciones en el formato de `nucleo/ecuacion.js`, con un color por dato (el mismo del dibujo).
  - `figura`: `{ pieza, datos, estado }` de cualquier pieza del kit; para objetos de la vida real, `fis-objeto`.
  - **`datos`**: todo lo que el alumno necesita y no está en el enunciado, una línea por dato: equivalencias
    (1 km = 1000 m), valores de academia (cos 37° = 4/5), constantes y **también la fórmula** (W = F·d·cos θ). Se ven en un
    recuadro «Datos» bajo el enunciado. Nunca un «Dato:» dentro del enunciado: el validador lo rechaza. Lo mismo vale para
    los casos de «Ahora tú» y de «Así se resuelve» (contrato, punto 13; Gerson, 16 nov: «criterio, no memoria»).
    En «Predice», `datos` lleva solo equivalencias y valores, nunca la fórmula (Gerson, 17 nov); el validador rechaza
    una línea con forma de fórmula.
  - **`fuente`**: un dato real del mundo (Titicaca, lluvia de Juliaca) es real y dice de dónde sale («ILEC, World Lake
    Database»). Se muestra en letra chica bajo la respuesta.
  - **`alternativas`** (opcional, de 2 a 5 textos): las alternativas de un ejemplo tipo examen. El lector las pone en su
    propia línea, bajo el enunciado, con las letras A a E (Gerson, mesa del 17 nov: no pegadas al enunciado). Cada una
    tiene el tope de una opción (14 palabras). La letra de la respuesta va en negrita.
  - El validador exige 5 por nivel, topes (título 6 palabras, enunciado 40, cada línea 30, respuesta 14), dibujos puros y nada de NaN.
- La pestaña «Ejemplos» aparece entre «Ideas» y «Glosario» cuando alguna idea los trae. Arriba se elige la idea
  en una barra como la del laboratorio («Idea 1 de 6», flechas y «Cambiar»); debajo van los tres niveles. Cada tarjeta:
  enunciado, dibujo y, plegados en «Ver cómo se resuelve» (Gerson, 24 dic), «Resuelto» (entero, sin pasos que se revelan)
  y la respuesta. Por eso el dibujo del ejemplo no puede traer escrita la respuesta: lleva «?» en lo que se pide. Se registra `momento: 'ejemplos'`.
- **Se abre después de «Predice»** (Gerson, mesa del 18 nov): ver 4i.

## 4i. Ejemplos después de predecir y dibujo propio de la regla (mesa del 18 nov)

**Ejemplos después de «Predice».** Antes, el alumno podía abrir «Ejemplos» antes de predecir y veía resuelta la
situación de la predicción (regla 3). Ahora los ejemplos de una idea se abren recién cuando su «Predice» está respondida.
- Mientras no lo está, la pestaña muestra, para esa idea, un aviso corto («Primero haz la predicción de esta idea.
  Después ves sus ejemplos resueltos.») con un botón que lleva a la idea, en el momento donde el alumno se quedó. No
  muestra sus tarjetas. En el selector de ideas, la idea dice «se abre después de su predicción».
- Cuenta como respondida la predicción guardada (`est.teoria[unidad].ideas[idea].prediccion`) o la idea terminada
  (`hecha`). Así, el avance de quien ya predijo sigue abriéndolos sin migrar nada. Una idea sin `predice` no se bloquea.
- La regla vive en `Teoria.ejemplosAbiertos(idea, estadoIdea)` (`nucleo/teoria.js`, con pruebas en
  `nucleo/teoria-ejemplos-regla.test.js`). El evento `ejemplos` lleva `bloqueada: true` cuando se vio el aviso.
- Las capturas de revisión (`herramientas/capturas-teoria.js … ejemplos`, también con `--lector`) siembran las
  predicciones de la unidad ya respondidas, para sacar las tarjetas de todas las ideas; si sale el aviso, lo reportan
  como error.

**Dibujo propio de la regla (`regla.dibujo`, opcional).** Con el mismo formato de figura de los otros momentos:

```js
regla: { texto, ecuacion, condicion, voz,
         dibujo: { pieza: 'arit-tabla', datos: { … }, estado: { … } } },   // pieza opcional
```

- Si está, «La regla» muestra ese dibujo; si no, la figura del último paso de «Mira», como siempre.
- La pieza, si el dibujo no la dice: la de `regla.pieza`, la de `mira.pieza` o la de la idea (`Teoria.figuraRegla`).
- Lleva las mismas letras y colores que la ecuación de la regla (regla 4).
- El validador lo dibuja y exige un SVG puro (el mismo estado da el mismo SVG), sin NaN, undefined ni Infinity, y con
  texto alternativo.

## 4j. Reglas de calidad 2 y tabla de letras (Etapa 5, 19 nov)

Con `calidad: 2`, `Teoria.problemas` corre además las reglas de `nucleo/teoria-reglas.js`: lo que los auditores y los
lectores en frío encontraron una y otra vez en las 15 primeras unidades. La lista, en lenguaje claro y con cómo se
cumple cada una, está en `docs/metodo/unidad/reglas-validador.md`. Cada falla lleva el nombre de su regla entre
corchetes (`[letras-datos]`, `[glosario-predice]`, `[letra-repartida]`…). Corren en las pruebas, no en el celular.

**Tabla de letras (`letras`, opcional).** La tabla de letras del molde (§0.4), como dato de la unidad:

```js
letras: { v: 'velocidad', t: 'tiempo', t_e: 'instante del encuentro', 'Δx': 'desplazamiento' },
```

- La usa la regla `letras-datos`: toda letra de una línea de `datos` tiene que estar dicha en su ejercicio o en la
  tabla. A la tabla se suman solos el `simbolo` de los términos del glosario de la unidad y los de las unidades que pide.
- Un subíndice de letras va con «_» (`t_e`, `v_B`); uno de números no hace otra letra (v₀ es v).
- Por ahora no se muestra al alumno.

Las faltas que esas reglas encontraron en el contenido ya hecho están en `TeoriaReglas.EXCEPCIONES`, con fecha
(`Teoria.pendientes(def)` da las de una unidad). Una unidad nueva no agrega excepciones.

## 4k. En el mundo (Gerson, 28 nov)

**Por qué.** Gerson: «Creo que nuestra teoría no está complementándose con las ideas PISA. Por ejemplo, hablamos del
radio atómico, pero después no decimos cómo esto influye en sus propiedades de la naturaleza. Y así es lo mismo con
todo.» Las aperturas ya hacen el toque PISA al empezar la unidad (`docs/metodo/apertura-pisa.md`); faltaba dentro de
cada idea. Gerson eligió un momento corto, **«En el mundo»**, después de la regla: un hecho real que la regla explica,
con imagen si hace falta y una pregunta breve que el alumno responde usando la regla. Es el hermano de la apertura: la
apertura abre la unidad con un choque; «En el mundo» cierra cada regla mostrando qué hace esa regla fuera del libro.

**Orden.** Con todos los opcionales, una idea tiene ocho momentos:

> Lee → Juega → Predice → Mira → La regla → **En el mundo** → Así se resuelve → Ahora tú

Va después de la regla porque necesita la regla para entenderse: el hecho no se explica sin ella, y la pregunta se
responde con ella. Va antes de «Así se resuelve» porque cambia de registro una sola vez: primero la regla y para qué
sirve en la vida, después el ejercicio tipo examen resuelto y el que hace el alumno, seguidos. Ponerlo después de
«Ahora tú» lo dejaba fuera de la idea (el botón de «Ahora tú» ya lleva a la idea siguiente). Como todo opcional,
`Teoria.momentosDe(idea)` lo pone solo si la idea trae `mundo`; las unidades sin él siguen igual.

**Formato** (`idea.mundo`, opcional):

```js
mundo: {
  hecho: 'El sodio burbujea en el agua; el cesio explota',      // ≤ 10 palabras: el título corto del hecho
  parrafos: [                                                    // 2 o 3; texto o partes de nucleo/ecuacion.js
    'Si echas un trocito de sodio al agua, corre sobre ella, burbujea y suelta hidrógeno. Un trocito de cesio, …',
    ['Los dos le entregan al agua su último electrón. En el cesio ese electrón está más lejos del núcleo:',
      { linea: [{ v: 'c-i', t: 'r' }, '(Cs) ≈ 298 pm   ·   ', { v: 'c-i', t: 'r' }, '(Na) ≈ 190 pm'] },   // ecuación suelta, en su línea
      'Por eso se suelta mucho más rápido y la reacción libera su calor de golpe.'],
  ],
  figura: { pieza: 'quim-tabla', datos: { … }, estado: { … } },  // opcional: pieza del kit (sin pieza, la de la idea)
       // o { svg: '<svg …>', alt: 'qué se ve' } con colores var(--c-*) o currentColor, nunca un color suelto
  pregunta: {
    texto: '¿Qué esperas del potasio, que está entre el sodio y el cesio en el mismo grupo?',   // ≤ 40, termina en «?»
    opciones: [                                                  // de 2 a 5, como las de Predice
      { id: 'medio', texto: 'Reacciona más fuerte que el sodio y menos que el cesio', correcta: true },
      { id: 'igual', texto: 'Igual que el sodio, porque tiene un solo electrón afuera', error: 'mismo-grupo-igual',
        siFuera: 'Es cierto que los dos tienen un solo electrón afuera… Pero el del potasio está un nivel más lejos…' },
    ],
    porque: 'El potasio tiene un nivel más que el sodio y uno menos que el cesio: …',   // ≤ 40: se ve siempre al comprobar
    orden?: 'fijo',                                              // como en Predice; si no, se barajan
  },
  fuente: 'Radios calculados de Clementi y Raimondi (1967); reacciones de los alcalinos con agua, RSC.',   // 8 a 140 caracteres
  voz?: '…',                                                     // ≤ 16; si no, «Esto pasa de verdad. La regla que viste lo explica.»
}
```

El ejemplo es la muestra de la prueba (`nucleo/teoria-mundo.test.js`), no contenido de una unidad.

**Cómo se ve** (`app/teoria.js`, función `mundo`; estilos `.te-mundo*` en `app/estilos.css`):
- La pestaña del momento dice «En el mundo» y su color es el rosa `--c-h`, el único color de variable que no tenía
  momento. La tarjeta usa la tipografía de «Lee»: la etiqueta «En el mundo» arriba, el hecho como título, los párrafos y la
  fuente en letra chica.
- La figura va en el recuadro de la figura de la idea, como en los otros momentos (al lado del texto desde 900 px, arriba
  en el celular). Sin figura, el recuadro se esconde.
- Debajo, el recuadro «Explícalo con la regla»: la pregunta, las opciones con los mismos botones de Predice y «Ahora
  tú», y «Comprobar». Al comprobar se marcan la correcta y la elegida, se ve el `siFuera` de la elegida si no era y
  siempre el `porque`.
- **No bloquea:** el botón de abajo siempre lleva al momento siguiente, haya respondido o no (regla 3: el alumno ya jugó
  y predijo antes). La respuesta queda en `est.teoria[unidad].ideas[idea].mundo` y, al volver, se ve ya comprobada.
- Eventos: `{ momento: 'mundo', opcion, correcta, error }` al comprobar y `{ momento: 'mundo', salto: true }` si siguió
  sin responder. No cuentan como preguntas del avance.

**Topes y comprobaciones** (`nucleo/teoria.js`, `Teoria.problemas`; prueba `nucleo/teoria-mundo.test.js`):
- `hecho` 10 palabras; cada párrafo, el tope de una tarjeta de «Lee» (60), sin contar sus líneas sueltas; la pregunta,
  40; cada opción, 14; `porque` y cada `siFuera`, 40; `voz`, 16.
- Texto de corrido: cada oración de un párrafo tiene 10 palabras o más (la misma regla de las aperturas).
- Coma decimal, sin raya (—) y sin NaN ni undefined en nada de lo que se ve (también en el texto del SVG).
- Una opción correcta, `siFuera` en las demás, la pregunta termina en «?», hay `porque` y hay `fuente`.
- La figura pasa por su pieza sin NaN (la misma revisión de los otros momentos), o es un `<svg>` entero con colores de
  variable y `alt` de 15 caracteres o más.
- **No delata** (regla `mundo-predice`, `nucleo/teoria-reglas.js`): nada del momento trae la respuesta de la Predice de
  su idea ni de las ideas que siguen. Es la misma comprobación que el glosario y «Lee»: la respuesta entera o cuatro
  palabras seguidas de ella, el valor con los números de la pregunta, o la cuenta que la da. Corre con o sin
  `calidad: 2`, porque el momento es nuevo y no tiene excepciones.
- Las igualdades entre números que se leen ahí se cumplen (`igualdad-falsa`, con `calidad: 2`).

**Herramientas.** `node herramientas/mapa-unidad.js <unidad>` dice en cada idea si ya tiene «En el mundo» («En el
mundo: todavía no»); `… <unidad> <idea> --texto mundo` lo muestra como lo lee el alumno. `herramientas/capturas-teoria.js`
lo captura en el modo `momentos` cuando la idea lo trae (el archivo sale como `…-6-mundo.png`; desde ahora «Así se
resuelve» es el 7 y «Ahora tú» el 8).

**Criterios de escritura.** Manda el skill del Escribidor Escribano (cada ecuación en su línea, palabra de un solo
sentido, explicar el porqué); además:
1. **Un hecho real y verificable**, con su `fuente`. Lo que salga de memoria se marca para verificar antes de publicar.
2. **Que lo explique la regla de esa idea**, no la de otra idea ni la de otra unidad. Si para entenderlo hace falta una
   regla que viene después, el hecho va en esa otra idea.
3. **Que una el concepto con una propiedad o una consecuencia** en la naturaleza, la tecnología o la vida diaria: «cómo
   influye en…». En radio atómico, no basta decir que el cesio es grande; hay que decir qué hace distinto por serlo.
4. **Que lo reconozca un alumno de 5.º de secundaria**: cosas que ve, usa o ya estudió (la cocina, el celular, el
   cuerpo, el clima, una obra en su ciudad). Nada que exija un modelo nuevo para entenderse.
5. **Con números propios**: no los del juego, ni los de Predice, ni los de «Ahora tú». Los datos del hecho se escriben
   con su fuente; si hay una cuenta, la hace el código (regla 1).
6. **Sin delatar Predice**, ni la de su idea ni la de las siguientes (lo vigila el validador, pero no lo reemplaza: el
   hecho tampoco adelanta con otras palabras lo que la idea siguiente hace descubrir).
7. **La pregunta se responde con la regla**, en otra situación (otro átomo, otro objeto, otro número), y es breve. Las
   opciones incorrectas salen de errores reales de postulantes, como en Predice, y su `siFuera` empieza por lo que el
   alumno pensó bien. El `porque` explica con la regla, no repite la opción.
8. **Corto:** dos párrafos bastan casi siempre; el tercero, solo si la consecuencia necesita un paso más.
9. **Consecuencia real, no problema con contexto** (Gerson, 29 nov, al aprobar el piloto). Un reloj con sus marcas, una
   tuerca o unas monedas sobre una cartulina son problemas vestidos de vida; no van. Va lo que el concepto *causa* o
   *permite* en el mundo (por qué el potasio arde, por qué el oxígeno ocupa casi toda la roca, por qué se rompieron unas
   claves). Tampoco va un hecho que pertenezca a otro curso (la dilatación es de física, no de productos notables).
10. **Un hecho, una vez en toda la app.** Antes de elegirlo, busca que no esté ya en otra apertura, otro ejemplo u otro
   «En el mundo» (`grep -ri` del objeto en `contenido/`): en el piloto se repitieron el eclipse y el horizonte.
11. **Revisión aparte.** Lo escribe un agente y lo revisa otro con el Escribidor Escribano, como las aperturas.

**Piloto aprobado (Gerson, 29 nov):** las 8 unidades del piloto (una por curso) quedan como modelo. El pase sigue a todas
las unidades con `calidad: 2`, curso por curso; en ese pase se reemplazan los cuatro hechos flojos del piloto (álgebra
ideas 3 y 4, geometría idea 6, trigonometría idea 3).

## 5. Topes de texto (los vigila `contenido/teoria/teoria.test.js`)

| Campo | Palabras |
| --- | --- |
| Título de la idea | 6 |
| Consigna del juego | 25 |
| Línea del personaje (`voz`) | 16 |
| Lectura en vivo | 12 |
| Pregunta de predicción o de «Ahora tú» | 40 |
| Opción | 14 |
| `siFuera` | 40 |
| Paso de «Mira» | 35, más su ecuación |
| Regla | 60, más su ecuación |
| Condición | 45 |
| Historia | 70 |
| Solución de «Ahora tú» | 40, más su ecuación |
| Tarjeta de «Lee» | 60, más su ecuación |
| Paso de «Así se resuelve» | 50, más su ecuación |
| Enunciado de «Así se resuelve» | 40 |
| Respuesta de «Así se resuelve» | 14 |
| Línea de `datos` | 22, más su ecuación |
| Hecho de «En el mundo» | 10 |
| Párrafo de «En el mundo» | 60, más sus líneas sueltas |
| Pregunta de «En el mundo» | 40 (opción 14; `porque` y `siFuera` 40) |

**Gerson, 26 nov (dos veces; la segunda, para que quepa el porqué y un ejemplo):** subieron los topes de los textos que explican (regla, condición, `siFuera`, paso de «Mira», solución y paso de «Así se resuelve»), porque cortados salían incoherentes; desde la Etapa 9 cada unidad pasa además por el redactor (`docs/metodo/unidad/redaccion-delegada.md`). Los textos que van junto al dibujo siguen cortos.

Como en `escena-viva.md`: el tope no se cumple a costa de entender. Si no cabe con frases completas, la figura carga más o la idea se parte en dos. En razonamiento verbal, el texto de lectura es el objeto de estudio y no cuenta para el tope; sí cuentan la consigna, las preguntas y las opciones.

## 6. Los tres skills: qué se le pide a cada uno

Antes de escribir un curso se cargan los tres skills, y se dejan a la vista sus pasos.

| Skill | Qué aporta a la teoría | Qué se entrega |
| --- | --- | --- |
| `diseno-y-animacion` (con `references/ensenanza.md`) | La ficha de tarea por idea, las nueve preguntas de Mayer, la escala de tiempo (`micro` 120 · `corto` 200 · `medio` 320 · `largo` 480 · `paso` 900) y la lista F de verificación (contraste, 44 px, movimiento reducido, nada que avance solo) | Una ficha de tarea de 6 líneas por unidad, como comentario al inicio del archivo, y el «Reporte de diseño» en la entrega |
| `estructura-visual-motion` | El método de cinco decisiones por idea: qué cambia, qué permanece, qué progresa, qué se reserva y qué debe verse. Ordena los pasos de «Mira» como progresión con una sola excepción reservada | Las cinco decisiones de cada idea, como comentario sobre la idea |
| `arte-generativo-svg` | La afirmación de cada figura (≤ 25 palabras) y la revisión a tamaño real: render a PNG, 360 px, en grises. Para los personajes: esqueleto, masas, auditoría de puntos y hoja de jerarquía | La afirmación en el encabezado de cada pieza nueva y las capturas revisadas |

**Ficha de tarea mínima por unidad** (comentario al inicio del archivo):
```
Promesa · Persona y condiciones · Resultado observable · Orden de atención · Estados · Duda que resuelve
```
**Cinco decisiones por idea** (comentario sobre cada idea):
```
Cambia: … · Permanece: … · Progresa: … · Se reserva: … · Debe verse: …
```

## 7. Los compañeros (guía de personajes)

| Curso | Personaje | Voz (de la guía) |
| --- | --- | --- |
| Aritmética | Luma, tortuga | Precisa, tranquila y concreta: «esta unidad», «comprueba». Nunca «es fácil» |
| Álgebra | Nox, cuervo | Breve, reflexiva y directa: «creo que…» seguido de una comprobación. Nunca oráculo |
| Física | Tilo, gato bicolor | Curiosa, concreta y algo seca; el humor es sobre la situación, nunca sobre la persona |
| Química | Bruna, castora | Resolutiva y cálida: instrucciones cortas que dejan margen a la predicción |
| Geometría | Neri, nutria | Activa y clara: verbos de acción y pausas para razonar. Nunca «se ve» en lugar de demostrar |
| Trigonometría | Mara, coneja | Cercana y rigurosa: «conservemos el origen y el sentido del ángulo». Sin diminutivos |
| Razonamiento matemático | Faro, zorro | Ágil, franca y juguetona en dosis pequeñas. Nunca «truco», «obvio» ni «te pillé» |
| Razonamiento verbal | Iris, lechuza | Reflexiva, llana y respetuosa: «señala qué frase permite sostenerla» |

- La asignación vive en `Teoria.PERSONAJES` (`nucleo/teoria.js`).
- Si una idea no trae su `voz`, el compañero dice su línea por defecto (`Teoria.PERSONAJES[curso].voces`, diez por compañero, escritas con su voz de la guía).
- Cada `voz` del archivo se escribe con la voz del compañero y respeta las reglas de la guía:
  - sin vergüenza ni sarcasmo;
  - el error se trata como «esta relación merece revisión»;
  - la pausa es legítima.
- Lo que dice el personaje va siempre en texto. La información para resolver nunca depende de él.

Hoy el respaldo dibujado de los ocho es el gato de siempre (`app/mascotas/gato/`). Los ocho respaldos SVG los hace una sola sesión, para que parezcan de la misma mano (sección 9). Se registran en `app/mascotas/registro.json` sin tocar la teoría. `app/teoria.js` ya pone la expresión de la guía en `data-expresion` (E0–E9, `Teoria.ACTUACION`) para el `.riv` futuro, y la pose del contrato actual de `nucleo/mascota.js`.

## 8. Cómo se trabaja una unidad

1. Leer la ficha de la unidad en `docs/teoria/matriz/<curso>.json`, su historia en el PDF y las «Precisiones» de su curso en el expediente HTML.
2. Repartir los núcleos de `teoria` en ideas (de 2 a 6). Cada una con sus cinco decisiones.
3. Elegir la pieza del kit de cada idea o hacer una nueva con sus pruebas.
4. Escribir el archivo copiando la forma del de referencia.
5. Correr `npm run catalogo` y `node --test contenido/teoria/teoria.test.js nucleo/kit/piezas/`. Deben quedar en verde.
6. Mirarla en el celular:
   - `npm run dev` y abrir `http://localhost:4173/app/#/unidad/<id>/teoria`;
   - recorrer los cinco momentos de cada idea con Playwright a 360 × 780;
   - mirar las capturas: ¿la figura se lee?, ¿la regla se entiende sin haber visto la animación?;
   - revisar también en tema oscuro.
7. `npm test` completo en verde. Un commit por unidad.

## 9. Producción en paralelo (14 nov)

- **Una sesión por curso.** Cada una trabaja en su rama, sale de la rama del molde y solo agrega archivos en:
  - `contenido/teoria/<su curso>/`;
  - piezas nuevas en `nucleo/kit/piezas/`, con nombre propio para no chocar.
  - No toca `app/`, `nucleo/teoria.js` ni `nucleo/ecuacion.js`. Si necesita un cambio ahí (un control nuevo, otro tipo de respuesta), lo pide en su reporte con el caso que lo justifica.
- **El orden dentro de cada curso:** primero las unidades de 3.º (las del piloto), después 4.º y 5.º.
- **Una sesión de personajes** hace los ocho respaldos SVG con el skill de arte, desde la guía.
- **Al integrar:** se juntan las ramas, se corre `npm run catalogo` (el `catalogo.json` siempre choca: se regenera, no se edita a mano), `npm test` y una pasada visual.

## 10. Lo que falta del molde (pendiente)

- Lecciones de más de 6 ideas (partir una unidad en varios archivos).
- Gesto propio de una pieza en el juego (hoy: controles y `montar`).
- Respuesta que se manipula en «Ahora tú» (hoy: opciones).
- La teoría en el resumen de la medición (`nucleo/medicion.js`) y en el panel del profesor.
- Que el servidor de cuentas guarde `est.teoria` (comprobar la unión del estado en `docs/cuentas.md`).
- Probar en el celular real de Gerson.
