# Encargo 5 para ChatGPT (1 dic 2026)

Este encargo es corto y **se suma al encargo 4**; no lo reemplaza. Sale de las decisiones del delegado de la mesa de
revisión del 1 de diciembre (`docs/etapa9/delegado-mesa.md`): son las preguntas que quedaron abiertas porque les falta
una fuente. Si estás en una conversación nueva, lee primero las secciones 1 y 2 de `docs/etapa9/encargo-chatgpt-4.md`
(qué es Mesa de Estudios, las reglas del proyecto y cómo entregar). Aquí valen las mismas reglas.

## Cómo entregar

- **No modifiques nada de la app** (`contenido/`, `nucleo/`, `app/`, `plantillas/`, `catalogo/`). Solo escribes
  informes. Claude aplica los cambios.
- Trabaja en la rama **`investigacion/encargo-5`**, creada desde `main`, en la carpeta `docs/investigacion/encargo-5/`.
- Haz un archivo por bloque y súbelo en un commit propio apenas lo termines.
- Al inicio de cada archivo pon la fecha de consulta y el commit de `main` que leíste.
- Cada respuesta lleva su **fuente primaria**: título, autor u organismo, edición o año, página o sección, enlace y una
  cita textual corta (una o dos oraciones) que la pruebe. Un resumen de un buscador no cuenta como fuente.
- Si no encuentras una fuente, dilo así: «no encontrado», con la lista de lo que buscaste. No completes con lo que
  «se suele decir».

## Bloque A: dos convenciones peruanas (prioridad 1)

Las dos frenan texto de la app. La respuesta que sirve es la que usa el examen de admisión peruano, no la internacional.
Archivo: `A-convenciones.md`.

### A1. ¿Qué es un polinomio «completo»?

- **Dónde:** `algebra.polinomios`, idea `completo-ordenado`. Es la duda D1 de tu informe
  `docs/investigacion/encargo-4/A-algebra.md`.
- **La pregunta:** para que un polinomio de grado n sea «completo», ¿deben estar todos los exponentes desde n hasta 0
  **con coeficiente distinto de 0**, incluido el término independiente? ¿O basta con escribir todos los casilleros,
  aunque alguno lleve coeficiente 0?
- **Lo que hace falta:**
  1. La definición textual de al menos dos textos peruanos de uso preuniversitario con respaldo institucional: material
     publicado por un CEPRE (CEPRE-UNI, CEPREUNMSM, CEPREUNA, CEPRUNSA, CEPRU) o un texto escolar del Minedu de
     secundaria. Si solo aparecen textos de academia, dilo y márcalos como no oficiales.
  2. Preguntas de exámenes oficiales (los compendios de la UNI que ya verificaste, o lo que traiga el bloque D del
     encargo 4) donde la respuesta dependa de la convención. No copies el enunciado: da universidad, periodo, número de
     pregunta y qué convención presupone su clave. Importa sobre todo el uso «número de términos = grado + 1».
  3. Tu recomendación en una línea, y cómo decírsela a un alumno de 5.º en una oración.
- **Mientras tanto** la app no afirma ninguna de las dos convenciones, así que esta respuesta destraba el texto.

### A2. La convención de mₗ y mₛ al llenar orbitales

- **Dónde:** `quimica.estructura-atomica`, idea 6 (Hund y el último electrón), y la tarjeta «Convención del examen».
- **Lo que hoy usa la app:** las cajas de un subnivel van de mₗ = −ℓ a +ℓ, de izquierda a derecha; se llena primero con
  ↑ en cada caja; ↑ vale mₛ = +½. Con eso se calculan los cuatro números cuánticos del último electrón. Nunca se
  confirmó con un libro, porque la carpeta de libros del repo está vacía.
- **Lo que hace falta:**
  1. Qué convención usan las claves de los exámenes de admisión peruanos cuando piden los números cuánticos del último
     electrón. Sirve cualquier pregunta oficial con clave (universidad, periodo, número; sin copiar el enunciado) que
     permita deducirla.
  2. Qué dicen los libros de química general que se usan en el Perú (Chang, Whitten, Brown, Petrucci): edición, página
     y cita. Di con claridad si el libro fija el orden de mₗ y el signo del primer espín, o si lo deja libre.
  3. Si la convención de la app difiere de la del examen, qué ejercicios cambiarían de respuesta. Basta el criterio: por
     ejemplo, «todo último electrón en un subnivel p o d a medio llenar».

## Bloque B: cotejar los cuatro hechos nuevos (prioridad 2)

El 1 de diciembre salieron cuatro «En el mundo» que tocaban temas que evitamos (un accidente, una guerra, alcohol y
tabaco), y entraron estos cuatro. Se escribieron sin abrir las fuentes originales. Usa el mismo formato de ficha que en
`docs/investigacion/verificacion-mundo-2/`: veredicto (CONFIRMADO, CORREGIR o SIN FUENTE), fuente original con cita, y
nota. Archivo: `B-hechos-nuevos.md`.

| Unidad e idea | Hecho nuevo | Qué cotejar |
|---|---|---|
| `quimica.estructura-atomica`, idea 1 | La prueba del aliento con carbono-13 detecta la bacteria *Helicobacter pylori* | Que la prueba usa urea marcada con ¹³C y mide ¹³CO₂; que el ¹³C es estable (no radiactivo); y las cifras de prevalencia de Lima y de Ayacucho que cita el texto, con su estudio, año y población |
| `quimica.reacciones-y-balance`, idea 2 | Los calentadores de manos dan calor porque el hierro reacciona con el oxígeno del aire | La reacción, qué más lleva la bolsita (sal, carbón activado, vermiculita, agua) y para qué sirve cada cosa; temperatura y duración típicas, con la ficha de un fabricante o un artículo |
| `aritmetica.cuatro-operaciones`, idea 4 | La «llevada» en la máquina analítica de Babbage | Qué mecanismo de llevada diseñó Babbage (la llevada anticipada) y para cuál de sus máquinas; fechas; fuente primaria o de museo (Science Museum, Computer History Museum) |
| `algebra.polinomios`, idea 1 | El CO₂ equivalente del inventario peruano de gases de efecto invernadero (2019) | El factor del metano que usa el inventario peruano (¿28, del AR5, u otro?) y a cuántos años; la cifra total de 2019 y cada cifra que el texto cite, en el documento del Minam (INGEI o Infocarbono) |

Lee el texto actual de cada hecho en `main` con `node herramientas/mapa-unidad.js <curso>.<unidad> <idea> mundo` (si
«mundo» apunta a una constante, el comando dice en qué línea empieza) y revisa **todas** las cifras que traiga, no solo
las de esta tabla. Si en `main` todavía ves el hecho viejo (Chernóbil, el pisco, la clave JN-25 o los paquetes-año), el
cambio aún no se integró: deja ese hecho para el final. Además, para cada uno:

- di si la regla de la idea lo explica de verdad, o si es un problema con contexto;
- si existe un hecho **peruano y cercano** (Juliaca, Puno, el altiplano) igual de bueno para esa regla, propónlo con su
  fuente. No valen accidentes con muertos, guerras, alcohol, drogas ni religión.

## Bloque C: el formato de razonamiento verbal de la UNI (prioridad 3)

Cuatro unidades de razonamiento verbal (`definiciones`, `analogias`, `sentido-contextual` y `conectores`) usan el
formato de la UNI **como hipótesis**, porque el repo no tiene ningún examen de verbal de la UNI. Con los compendios
oficiales que ya verificaste (2018-1 a 2021-1), describe el formato sin copiar ningún enunciado, alternativa ni texto.
Archivo: `C-verbal-uni.md`.

Para cada tipo de pregunta de la parte verbal de la prueba de aptitud:

- el nombre que le da el examen;
- cuántas preguntas trae por examen;
- qué muestra la pregunta (por ejemplo: una definición y cinco palabras; un par base y cinco pares; una oración con
  espacios en blanco);
- cuántas alternativas tiene y cómo se rotulan;
- qué instrucción lleva, parafraseada;
- si cambió entre 2018-1 y 2021-1.

Al final, una tabla que diga, para cada una de las cuatro unidades, si su hipótesis coincide con lo que viste. La
hipótesis de cada unidad está en los comentarios del inicio de `contenido/teoria/razonamiento-verbal/<unidad>.js` y en
su `plantilla.json`.

## Bloque D: un hecho donde el circuncentro sea exacto (prioridad 4, opcional)

En `geometria.puntos-notables`, idea 2, el «En el mundo» es el punto Nemo. Quedó como analogía, porque se calculó
sobre la Tierra curva y en un plano solo se parece al circuncentro. Si encuentras un hecho real donde el punto que
equidista de tres puntos **en un plano** sea exactamente el circuncentro y tenga una consecuencia que el alumno
reconozca, propónlo con su fuente; mejor si es peruano. Posibles pistas: topografía, ubicación de un servicio que debe
quedar a igual distancia de tres lugares, o hallar el centro de un arco o de una pieza circular rota a partir de tres
puntos (arqueología, mecánica). Si no hay ninguno con fuente, dilo y el punto Nemo se queda. Archivo:
`D-circuncentro.md`.

## Orden

A, B, C y D. El bloque A es corto y es el único que frena texto de la app: hazlo antes de seguir con lo que te quede
del encargo 4. Al terminar, deja un `00-resumen.md` con lo entregado, lo no encontrado y lo que no pudiste abrir.
