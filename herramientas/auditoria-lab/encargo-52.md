# Encargo: auditar las mesas 3D de la «Mesa 7» de un curso (22 dic 2026)

Gerson pidió auditar el contenido de las mesas del laboratorio: «que lo que se muestre esté bien alineado y tenga sentido. Existen módulos que están mejor explicados de forma 2D y algunos otros mejor de forma 3D. Por ejemplo, si vamos a mostrar un plano cartesiano o algo como MRU, podemos usar solamente 2D, pero tiene que ser un 2D bello, muy interactivo.»

Trabajas en `/home/user/Mesa-de-Estudios`, rama `claude/auditoria-contenido-lab`, a la vez que otros agentes (uno por curso). Tu parte: las unidades que te indique el mensaje. Cada una tiene una mesa 3D nueva: motor en `nucleo/<tema>3d.js`, pieza en `nucleo/kit/piezas/<pieza>-3d.js`, mesa primera de `laboratorio` en `contenido/teoria/<curso>/<unidad>.js`.

## Cómo mirar cada mesa (en el navegador, no solo en el código)

```bash
S=/tmp/claude-0/s/505738692566/scratchpad/aud/<unidad>
node herramientas/auditoria-lab/capturar.js <curso>.<unidad> $S --oscuro --todo
```

Deja en `$S` una captura por caso (`NN-<caso>.png`, 360 × 780), otra girada (`-giro.png`), las de tema oscuro, las de cada opción de los demás controles, y `texto.txt` con lo que lee el alumno. **Abre las capturas con Read** (todas las de frente y giradas; del tema oscuro, al menos dos). Si necesitas otra interacción (mover un deslizador, pausar, un valor extremo), escribe un script corto de Playwright en `$S` copiando el arranque de `capturar.js` (`chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })`, clics reales).

Para el código, **no leas enteros** los archivos de `contenido/teoria/`: ubica la mesa con `grep -n "<id de la pieza>" contenido/teoria/<curso>/<unidad>.js` y lee ese tramo (unas 60 a 100 líneas). `node herramientas/mapa-unidad.js <curso>.<unidad>` da el mapa de ideas; `node herramientas/mapa-unidad.js <curso>.<unidad> <n> --texto predice` da las «Predice» de la idea n tal como las ve el alumno. El motor y la pieza sí se pueden leer (el motor entero; de la pieza, lo que haga falta).

## Qué revisar en cada mesa

1. **Sentido:** ¿lo que se ve corresponde a la idea que dice enseñar (`laboratorioIdeas`), a su consigna, a su lectura y a sus retos? ¿Cada caso es una situación reconocible? ¿Algo confunde o sobra?
2. **Ciencia:** recalcula **aparte** (a mano o con un script propio que no use el motor) los números de la lectura y de los retos en **al menos dos casos por mesa**, y compáralos con lo que muestra la captura. ¿La escena es creíble? ¿Avisa la consigna cuando algo va fuera de escala o en cámara lenta? Términos que el examen distingue (masa/peso, rapidez/velocidad, calor/temperatura…).
3. **Regla 3:** ¿la mesa deja ver la respuesta de alguna «Predice» de la unidad? Revisa las Predice de las ideas a las que pertenece la mesa.
4. **Alineación:** rótulos legibles a 360 px, pegados a lo que nombran, sin pisarse ni tapar la figura, también al girar y en tema oscuro. Un color por variable, el mismo en figura, rótulo y lectura.
5. **Controles:** ¿cada control hace algo visible en el caso elegido? Un control que en cierto caso no cambia nada es un hallazgo.
6. **Texto:** frases completas, español claro y neutro, tildes, unidades con espacio, coma decimal. Consigna que dice qué girar o mover.
7. **Veredicto de dimensión:** `3D` (girar o la profundidad revela algo que en plano se pierde), `2D` (la idea vive en un plano o una recta: plano cartesiano, MRU, gráficas, rectas numéricas) o `las dos`. **Un motivo concreto en una frase.** No defiendas el 3D porque ya esté hecho: si la idea vive en un plano, di 2D aunque la escena sea bonita. Pregunta de control: ¿qué se pierde si se mira solo desde una vista fija?

## Qué corregir y qué no

- **Corrige** los errores claros de ciencia, de texto o de rótulo (un número mal, una tilde, un rótulo cruzado, una unidad que falta, un reto imposible o ya cumplido). Cambios chicos y seguros, en los archivos de **tus** unidades solamente.
- **No conviertas** ninguna mesa a 2D ni rediseñes escenas; no cambies `id` de mesas ni el orden de los retos; no toques `app/teoria.js`, `app/estilos.css`, `nucleo/kit/vivo3d.js`, `nucleo/kit/ambiente3d.js`, `nucleo/kit/kit.css`, `app/sw.js` ni `docs/`. Si algo depende de esos archivos, anótalo.
- Antes de tocar un texto que lee el alumno: oración completa con verbo, una idea por campo, de tú, sin raya (—), coma decimal, espacio entre número y unidad, lectura de 12 palabras o menos, reto y pista de 16 palabras o menos.
- **No hagas commits ni `git add`**, no corras `npm run catalogo`, `npm test` ni `contenido/teoria/teoria.test.js` (tarda varios minutos; lo corre quien coordina). Después de un cambio corre solo: `node --test nucleo/<tema>3d.test.js nucleo/kit/piezas/<pieza>.test.js` y la prueba de la unidad si existe (`contenido/teoria/<curso>/<unidad>.test.js`), y vuelve a capturar para ver que quedó bien.
- Ningún identificador de modelo de IA en archivos del repo.

## Qué entregar

Escribe `herramientas/auditoria-lab/informes/<curso>.md` con una sección por unidad, en este formato exacto:

```
## <curso>.<unidad> · «<título de la mesa>» (id `<id>`, pieza `<pieza>`)
- Veredicto: 3D | 2D | las dos — <motivo en una frase>
- Casos vistos: <lista> · capturas abiertas: <n> · tema oscuro: sí/no · giro: sí/no
- Recalculado aparte: <caso: qué número, tu cuenta, lo que muestra la mesa, coincide sí/no> (dos o más)
- Regla 3: <no adelanta | adelanta la Predice de la idea X porque…>
- Problemas:
  - [alta|media|baja] <qué pasa, dónde (archivo:línea o caso)> — corregido: sí (<qué cambiaste>) | no (<por qué; propuesta>)
- Lista para aprobar tal cual: sí | no (<lo que falta>)
- Mejor captura para mostrar el problema (si hay): <ruta>
- No miré: <lo que no comprobaste, literal>
```

Gravedad: **alta** si el alumno aprende algo falso o no puede usar la mesa; **media** si se traba, duda o un rótulo no se lee; **baja** si es pulido. Si no hay problemas, escribe «ninguno» y di qué miraste. Sé literal con lo que no comprobaste: no escribas «todo bien» de algo que no abriste.

Si tu mensaje trae **casos con pregunta abierta**, agrega al final una sección `## Preguntas abiertas` con, para cada uno: qué encontraste al mirarlo, **tu recomendación** y por qué, sin decidir por Gerson.

Tu respuesta final a quien coordina: la ruta del informe, la lista de archivos que cambiaste (por unidad), las pruebas que corriste con su resultado, y en una línea por unidad: veredicto, lista sí/no, problema principal.
