# Encargo: revisar un grupo de mesas 3D del bloque Mesas 1 a 6 (22 dic 2026)

Gerson pidió revisar, antes de publicar en `main`, las 34 escenas 3D del bloque Mesas 1 a 6. Quien coordina decide cuál va, cuál va con mejoras y cuál no va; tú le das la evidencia de tu grupo. Trabajas en `/home/user/mesa-de-estudios`, en la rama que ya está puesta (`revision/mesas-1-a-6`), a la vez que otros cinco revisores con otras unidades. La app ya está servida en `http://localhost:4174` (si no responde: `cd /home/user/mesa-de-estudios && python3 -m http.server 4174 &`). No cambies de rama.

Cada mesa tiene: motor en `nucleo/<tema>3d.js` o `plantillas/<tema>/motor.js`, pieza en `nucleo/kit/piezas/<pieza>-3d.js` y la mesa dentro de `laboratorio` en `contenido/teoria/<curso>/<unidad>.js`. Lee primero `docs/3d.md` (secciones 2, 3, 6 y 7) y `CLAUDE.md` (las seis reglas).

## Cómo jugar cada mesa (en la app real, no solo en el código)

```bash
S=/tmp/claude-0/s/085848463552/scratchpad/rev/<unidad>
node herramientas/revision/jugar.js <curso>.<unidad> <id de la mesa> $S
```

Tarda de 2 a 5 minutos por mesa (la máquina tiene 4 núcleos y la comparten seis revisores: lanza una mesa a la vez). Deja capturas con toques reales y la animación corriendo: celular 360 × 780 en claro (entrada a los 350 ms, a los 3 s, cada opción de cada control de frente, las del primer control también giradas, cada deslizador en su mínimo y su máximo), celular en oscuro, computadora 1366 × 768 en claro y oscuro, y el celular echado; y `texto.txt` con lo que lee el alumno en cada paso, los rótulos visibles, los errores de JavaScript y un aviso «SE PISAN» cuando dos rótulos se cruzan.

**Abre las capturas con Read**: de cada mesa, todas las de celular claro de frente y giradas del primer control, la entrada (`-00-entrada`), al menos tres en oscuro, dos de computadora y la echada. El aviso «SE PISAN» es una pista, no un veredicto: míralo en la captura. Si necesitas otra interacción (un valor intermedio, pausar, un reto con «Muéstrame», arrastrar una manija, la lupa), escribe un script corto de Playwright en `$S` copiando el arranque de `herramientas/revision/jugar.js` (usa `herramientas/laboratorio/lib.js`: `navegador`, `pagina`, `abrirLab`).

Para el código, **no leas enteros** los archivos de `contenido/teoria/`: ubica la mesa con `grep -n "<id de la mesa>" contenido/teoria/<curso>/<unidad>.js` y lee ese tramo. `node herramientas/mapa-unidad.js <curso>.<unidad>` da el mapa de ideas; `node herramientas/mapa-unidad.js <curso>.<unidad> <n> --texto predice` da la «Predice» de la idea n como la ve el alumno. El motor sí se lee entero; de la pieza, lo que haga falta.

## Qué revisar en cada mesa

1. **Ciencia y cuentas.** Recalcula **aparte** (a mano o con un script tuyo que no use el motor) los números de la lectura, de los rótulos y de los retos en **al menos tres casos por mesa**, y compáralos con lo que muestra la captura. Constantes y datos (potenciales, densidades, radios, afinidades, índices): ¿son los valores aceptados? Di de dónde lo sabes; si dudas de un dato y no puedes abrir la fuente, márcalo como duda, no lo cambies. ¿La escena es creíble (sentido de las flechas, de la corriente, del giro, de la imagen)? ¿La consigna avisa cuando algo va fuera de escala o en cámara lenta? Términos que el examen distingue (masa/peso, rapidez/velocidad, calor/temperatura…).
2. **Qué aporta el 3D.** ¿Girar o la profundidad muestra algo que en plano se pierde? Pregunta de control: ¿qué se pierde si se mira desde una sola vista fija? Di «3D necesario», «3D de contexto» o «viviría mejor en 2D», con un motivo concreto. No defiendas el 3D porque ya esté hecho.
3. **Se entiende sin profesor.** Un alumno de 5.º de secundaria solo, con el celular: ¿sabe qué hacer al abrir?, ¿la consigna dice qué girar y qué mover?, ¿la lectura dice lo que importa?, ¿cada caso es una situación reconocible?, ¿algo confunde o sobra?
4. **Regla 3.** ¿La mesa deja ver (en la lectura, en un rótulo, en el dibujo) la respuesta de una «Predice» de la unidad? Revisa las Predice de **todas** las ideas de la unidad, no solo las de `laboratorioIdeas`. Anota la idea, la pregunta, la respuesta y dónde se ve en la mesa. Ojo: la mesa es exploración libre y no bloquea, pero el alumno puede entrar al laboratorio antes de predecir.
5. **Alineación y lectura.** Rótulos legibles a 360 px, pegados a lo que nombran, sin pisarse ni tapar la figura; mira en especial **la entrada** (los primeros 350 ms y los 3 s), al girar, en oscuro y en computadora. Contraste en oscuro. Un color por variable, el mismo en figura, rótulo y lectura. La figura ¿se ve de buen tamaño o queda chica en el marco?
6. **Controles y retos.** ¿Cada control hace algo visible? ¿Los retos se pueden lograr, piden algo que se ve y no vienen ya cumplidos? Prueba «Pista» y, si existe, «Muéstrame» en al menos dos retos.
7. **Texto.** Frases completas, español claro y neutro, de tú, tildes, coma decimal, espacio entre número y unidad, sin raya (—). Lectura de 12 palabras o menos.
8. **Errores de JavaScript** en `texto.txt`.

## Qué corregir y qué no

- **Corrige tú** los errores claros y chicos: un número o un dato mal (con fuente), una tilde, un rótulo que se pisa o queda lejos de su objeto, una unidad que falta, un contraste bajo en oscuro, un reto imposible o ya cumplido, una lectura o un rótulo que adelanta una Predice (escóndelo o cámbialo por algo que no la adelante, si es un cambio chico). Solo en los archivos de **tus** unidades: su `contenido/teoria/<curso>/<unidad>.js`, su pieza, su motor y sus pruebas.
- **No** rediseñes escenas, no cambies `id` de mesas ni el orden de los retos, no conviertas nada a 2D. **No toques** `app/`, `nucleo/kit/vivo3d.js`, `nucleo/kit/ambiente3d.js`, `nucleo/kit/kit.css`, `nucleo/teoria.js`, `docs/`, ni archivos de otras unidades. Si algo depende de esos archivos, anótalo con la propuesta.
- Texto que lee el alumno: oración completa con verbo, una idea por campo, de tú, sin raya, coma decimal, espacio entre número y unidad; lectura de 12 palabras o menos; reto y pista de 16 palabras o menos.
- **No hagas commits, `git add`, `git stash` ni `git checkout`**; no corras `npm run catalogo`, `npm test` ni `contenido/teoria/teoria.test.js`. Después de un cambio corre solo las pruebas de lo tuyo: `node --test nucleo/<tema>3d.test.js nucleo/kit/piezas/<pieza>.test.js` y `contenido/teoria/<curso>/<unidad>.test.js` si existe; y **vuelve a jugar la mesa** (`jugar.js … --rapido` en otra carpeta, o tu script) para ver que quedó bien. Mira la captura de después.
- Ningún identificador de modelo de IA en archivos del repo.

## Qué entregar

Escribe `herramientas/revision/informes-mesas-1-a-6/<tu grupo>.md` con una sección por mesa, en este formato:

```
## <curso>.<unidad> · «<título de la mesa>» (id `<id>`, pieza `<pieza>`)
- Recomendación: va | va con mejoras | no va — <motivo en una o dos frases>
- Qué aporta el 3D: necesario | de contexto | viviría mejor en 2D — <motivo>
- Jugada: casos vistos <lista> · capturas abiertas <n> · oscuro sí/no · computadora sí/no · girada sí/no · echado sí/no
- Recalculado aparte: <caso: qué número, tu cuenta, lo que muestra la mesa, coincide sí/no> (tres o más)
- Regla 3: no adelanta | adelanta la Predice de la idea N («<pregunta>» → <respuesta>) porque <dónde se ve>
- Se entiende sin profesor: sí | a medias | no — <qué confunde>
- Problemas:
  - [alta|media|baja] <qué pasa y dónde (caso, archivo:línea)> — corregido: sí (<qué cambiaste>) | no (<por qué; propuesta concreta>)
- Mejoras que quedan por hacer: <lista concreta, o «ninguna»>
- Capturas clave: <rutas: la que muestra el problema y la de después de corregir>
- No miré: <lo que no comprobaste, literal>
```

Gravedad: **alta** si el alumno aprende algo falso, la mesa adelanta una Predice o no se puede usar; **media** si se traba, duda o un rótulo no se lee; **baja** si es pulido. Sé literal con lo que no comprobaste: no escribas «todo bien» de algo que no abriste. No inventes datos ni fuentes.

Si tu mensaje trae **preguntas abiertas**, agrega al final `## Preguntas abiertas` con lo que encontraste al mirarlas, tu recomendación y por qué.

Tu respuesta final a quien coordina (texto corto): la ruta del informe, los archivos que cambiaste, las pruebas que corriste con su resultado y, en una línea por mesa: recomendación, Regla 3, problema principal.
