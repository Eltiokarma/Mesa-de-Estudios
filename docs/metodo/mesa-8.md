# Encargo: una mesa 3D por unidad (Mesa 8, 22 dic 2026)

Tú haces **una** unidad, en su rama `mesa8/<unidad>`. El encargo base es `docs/metodo/mesa-3d.md` (léelo primero); aquí va lo que cambia y lo que enseñó la auditoría de la Mesa 7 (`docs/auditoria-laboratorio.md`). Si chocan, manda este archivo.

## Dónde trabajas

- En el árbol de trabajo que te dio el mensaje, ya en tu rama y salido de `origin/main`. **No toques** otro árbol, otra rama ni otra unidad.
- No toques `nucleo/kit/vivo3d.js`, `nucleo/kit/ambiente3d.js`, `nucleo/teoria.js`, `nucleo/teoria-reglas.js`, `kit.css`, `app/` (salvo lo que genera `npm run catalogo`) ni `docs/`. No cambies ninguna Predice ni otra mesa de la unidad. Si necesitas algo de ahí, dilo en el informe.
- Los temporales van en la carpeta temporal que te dio el mensaje, no en el repo.

## Qué se entrega

Motor y pieza **con los nombres que te dio el mensaje** (hay nombres ya usados en otras ramas), sus dos pruebas, la mesa en la unidad (primera de `laboratorio`, con su línea en `laboratorioIdeas` y sus archivos en `requiere`, motor antes que pieza) y la hoja de capturas. **De 4 a 5 casos y de 4 a 6 retos** (un control admite 5 opciones o 6 si ya hay una mesa que lo hace; mira el validador). Los casos del mensaje son ideas de partida: cámbialos si encuentras mejores, siempre que cumplan lo de abajo.

## Las cuatro condiciones

1. **Cada caso gana con volumen.** Pregúntate por cada uno: ¿qué se pierde desde una vista fija? Si la respuesta es «nada», cambia el caso. Al terminar, el informe responde esa pregunta en una línea por caso.
2. **Regla 3.** Lee las Predice de tu unidad (`node herramientas/mapa-unidad.js <curso.unidad> <idea> predice`). La mesa no abre con el caso de ninguna, y ni la consigna, ni la lectura, ni un rótulo, ni un «bien» escriben su respuesta o la regla que la da. Tampoco uses sus mismos números en un reto. Si el corazón de la mesa roza una Predice, dilo en el informe con la Predice textual.
3. **El alumno puede comprobar la cuenta.** Todo número de la lectura sale de medidas que se ven rotuladas en la figura o en los controles.
4. **Números correctos.** El cálculo vive en el motor. Los valores de la prueba se calculan a mano, con la cuenta escrita en un comentario, no con el mismo código.

## Lo que la auditoría encontró mal (revísalo antes de entregar)

- Rótulos que se pisan o tapan el objeto, sobre todo **después de girar**: sepáralos en cada cuadro (función `separar` en `nucleo/kit/piezas/arit-estadistica-3d.js`).
- Paredes, pizarras y papeles que tapan la figura o se ven por detrás: el fondo se esconde cuando la cámara pasa detrás.
- Controles que no hacen nada en algún caso. Si uno no aplica, el laboratorio lo apaga solo, pero mejor que todos actúen en todos los casos.
- Letras o medidas que no son las de la unidad; colores fuera de la paleta (`--c-o`, `--c-i`, `--c-h`, `--c-d`, `--c-f`); la misma variable con otro color que en las mesas vecinas.
- Retos que se cumplen solos al elegir el caso, o que no se pueden cumplir con algunas combinaciones.
- Objetos imposibles o fuera de escala sin avisar. Si algo no está a escala o va en cámara lenta, la consigna lo dice.
- Tema oscuro: líneas claras y paredes grises que se pierden.
- La primera pantalla: a 360 px deben verse la figura y el primer control. Consigna de dos o tres líneas, títulos cortos, opciones de una o dos palabras.

El texto lo lee un alumno de 5.º de secundaria: español claro y neutro, frases completas, sin jerga. Antes de escribir los textos carga la skill `escribidor-escribano:escribidor-escribano` si la tienes. Sin nombres de marcas.

## Comprobar (la máquina tiene 4 núcleos y somos 8)

- Tus pruebas, en paralelo con nada pesado:
  `node --test nucleo/<motor>.test.js nucleo/kit/piezas/<pieza>.test.js`
- El validador, **solo tu unidad** (20 s; entero tarda minutos, no lo corras):
  `node --test --test-name-pattern='<curso>/<unidad>\.js' contenido/teoria/teoria.test.js`
- La prueba propia de la unidad, si existe: `contenido/teoria/<curso>/<unidad>.test.js`.
- `npm run catalogo` (30 s) una vez, cuando la mesa ya está puesta, y luego
  `node --test --test-name-pattern='catálogo construido|glosario' contenido/teoria/teoria.test.js`.
- Capturas en la app real, en computadora y celular, cada caso de frente y girado. Solo con esta herramienta, que reparte turnos de navegador:
  `bash /home/user/mesa-de-estudios/herramientas/mesa-8/mirar.sh <tu árbol> <curso.unidad> <id de la mesa> <carpeta temporal>` y otra vez con `--oscuro` al final.
  Lee `texto.txt` y **abre con Read** las capturas de todos los casos (para gastar menos, júntalas con `hoja.py` y abre la hoja). Corrige y repite hasta que cada objeto se reconozca sin leer su rótulo y nada se pise. Para otra interacción (un deslizador en su extremo), escribe un script corto en tu carpeta temporal y córrelo con `LAB_SCRIPT=<ruta> bash …/mirar.sh …`.
- Nunca la suite entera: va al integrar. Nunca `pkill`: apaga solo lo tuyo.

Entrega de capturas: `herramientas/mesa-8/<unidad>-hoja.webp` en **un commit aparte**:
`python3 /home/user/mesa-de-estudios/herramientas/mesa-8/hoja.py herramientas/mesa-8/<unidad>-hoja.webp 4 <cel-360 de cada caso> <pc-1333 …-giro de cada caso>`.

## Subir

Un commit por parte (motor, pieza, mesa, capturas), con «EN CURSO» en el mensaje mientras falte algo, y `git push -u origin mesa8/<unidad>` **después de cada commit**: si se corta la sesión, lo subido se salva. Los mensajes de commit terminan con las líneas de atribución que te dio el mensaje. No abras PR ni integres a `main`.

## Informe final (tu última respuesta, 15 líneas como máximo)

Rama y último commit; título e id de la mesa y sus casos; una línea por caso con lo que se perdería en vista fija; Regla 3 (qué Predice roza, si alguna); pruebas corridas con su resultado; qué capturas abriste; qué no miraste o quedó mal, literal.
