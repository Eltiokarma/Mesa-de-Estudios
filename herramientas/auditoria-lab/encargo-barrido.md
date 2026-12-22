# Encargo: barrido ligero del resto de mesas del laboratorio de un curso (22 dic 2026)

Gerson pidió auditar el contenido del laboratorio: «que lo que se muestre esté bien alineado y tenga sentido. Existen módulos que están mejor explicados de forma 2D y algunos otros mejor de forma 3D. Por ejemplo, si vamos a mostrar un plano cartesiano o algo como MRU, podemos usar solamente 2D, pero tiene que ser un 2D bello, muy interactivo.»

Las 52 mesas 3D nuevas ya se auditaron a fondo (informes en `herramientas/auditoria-lab/informes/`). Tu parte es **el resto de mesas del laboratorio de tu curso**: un barrido más ligero, para marcar las que están en la dimensión equivocada y las que fallan en sentido. **No corriges nada ni editas archivos del repo** (salvo tu informe).

## Material ya preparado

- `herramientas/auditoria-lab/mesas.tsv`: todas las mesas (curso, unidad, id, pieza, 2D/3D, título).
- `/tmp/claude-0/s/505738692566/scratchpad/p52.txt`: las 52 piezas ya auditadas. **Sáltate las mesas que usan esas piezas.**
- `/tmp/claude-0/s/505738692566/scratchpad/barrido/<curso>/<unidad>.png`: una hoja por unidad con todas sus mesas tal como abren (360 × 640 cada una, de izquierda a derecha en el orden del laboratorio) y `<unidad>.txt` con título, id, consigna, controles, lectura, reto y texto alternativo de cada mesa. Si falta la hoja de una unidad o su .txt trae «ERRORES», anótalo y genera esa unidad con `node herramientas/auditoria-lab/barrido.js <carpeta nueva dentro del scratchpad> <curso>` (tarda; úsalo solo si falta).

## Qué hacer

1. **Abre con Read la hoja de cada unidad** y lee su .txt. Para cada mesa (menos las 52) decide:
   - **Dimensión:** ¿está en la que le toca? `bien` (2D que vive en un plano, o 3D donde girar o la profundidad enseñan algo), `debería ser 2D` (una 3D cuya idea vive en un plano o una recta: plano cartesiano, gráficas, MRU, rectas numéricas, tablas), `debería ser 3D` (una 2D que dibuja en plano algo que solo se entiende con volumen o giro: sólidos, moléculas, vectores en el espacio, planos que se cortan), o `las dos`. Un motivo concreto en una frase. No propongas 3D por adorno: la pregunta es qué se pierde en una vista fija.
   - **Sentido:** ¿lo que se ve corresponde a la consigna, la lectura y el reto? ¿Algo no se entiende, se corta, se pisa, sale vacío, dice «NaN» o «undefined», le falta unidad, o el reto ya sale cumplido? ¿La figura se reconoce? ¿Es una mesa pobre (un deslizador y un número) frente al «2D bello, muy interactivo» que pide Gerson?
2. **Las mesas 3D de tandas anteriores** (en mesas.tsv dicen 3D y no están en p52.txt) se miran un poco más: corre `node herramientas/auditoria-lab/capturar.js <curso>.<unidad> /tmp/claude-0/s/505738692566/scratchpad/bar/<unidad>-<id> <id de la mesa>` y abre al menos dos capturas de frente y una girada de cada una. La máquina tiene 4 núcleos y hay otros agentes: una captura por vez.
3. Si una mesa 2D te deja dudas serias (sospecha de error de ciencia, o la hoja no deja ver qué pasa), mírala también con `capturar.js` o lee su tramo en `contenido/teoria/<curso>/<unidad>.js` (ubícalo con `grep -n "id: '<id>'"`; no leas el archivo entero). No hace falta recalcular números en este barrido, pero si ves uno que huele mal, recalcúlalo y dilo.

## Qué entregar

`herramientas/auditoria-lab/informes/barrido-<curso>.md` con:

1. Una tabla con **una fila por mesa** (todas las del curso menos las 52), en este orden de columnas:

   `| unidad | mesa (id) | hoy | dimensión | motivo | problema de sentido | gravedad | qué miré |`

   - `hoy`: 2D o 3D. `dimensión`: bien / debería ser 2D / debería ser 3D / las dos.
   - `problema de sentido`: «ninguno a la vista» o el problema en una frase.
   - `gravedad`: — / baja / media / alta (alta: el alumno aprende algo falso o no puede usar la mesa; media: se traba o un rótulo no se lee; baja: pulido).
   - `qué miré`: literal: «hoja + texto», «hoja + texto + 3 capturas con giro», «hoja + texto + código»…
2. Debajo, tres listas cortas: **las que cambiaría de dimensión** (con el motivo), **las que fallan en sentido** de gravedad media o alta (con la ruta de la captura que lo muestra), y **las más pobres** como interacción (candidatas a rehacerse con el molde 2D).
3. Al final, «No miré»: lo que no abriste o no pudiste ver, literal.

Tu respuesta final a quien coordina: la ruta del informe, cuántas mesas miraste, cuántas cambiarías de dimensión, cuántas fallan en sentido (media o alta) y las tres peores con una línea cada una.
