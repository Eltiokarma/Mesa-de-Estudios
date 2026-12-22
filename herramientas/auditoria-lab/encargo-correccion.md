# Encargo: corregir mesas del laboratorio según la auditoría (22 dic 2026, segunda parte)

Gerson aprobó publicar las 28 mesas listas y **corregir las otras 24 con las recomendaciones de la auditoría** (`docs/auditoria-laboratorio.md`; el detalle de cada unidad está en `herramientas/auditoria-lab/informes/<curso>.md`, sección de la unidad y «Preguntas abiertas»). Tu parte son las unidades que te indique el mensaje. Trabajas en `/home/user/Mesa-de-Estudios`, rama `claude/auditoria-contenido-lab`, a la vez que otros agentes con otras unidades.

## Antes de tocar nada

1. Lee `CLAUDE.md` y, de tu informe de curso, **la sección entera de cada unidad tuya** (problemas, Regla 3, propuestas) y su parte de «Preguntas abiertas».
2. No leas enteros los archivos de `contenido/teoria/`: `grep -n` para ubicar la mesa o la Predice y lee ese tramo. `node herramientas/mapa-unidad.js <curso>.<unidad>` da el mapa; `… <n> --texto predice` da la Predice de la idea n como la ve el alumno; `… <n> predice` da su código.

## Criterios aprobados

- **Corrige todo lo que el informe marcó** en tus unidades: lo de gravedad media primero, y lo de gravedad baja que sea seguro (textos, unidades, rótulos). Si algo no se puede sin tocar la pantalla común, dilo y no lo fuerces.
- **Regla 3:** ninguna mesa **abre** con el caso de una Predice de su unidad ni **escribe la regla** en la lectura, en un rótulo o en el «bien» de un reto. Se arregla cambiando el caso o el valor de partida, los números del caso, o la redacción. Si el caso es el corazón de la mesa (no se puede quitar sin vaciarla), **se cambia la Predice**: otra situación u otros datos que pregunten la misma idea sin que la mesa la muestre.
- **Una Predice nueva** lleva: pregunta sobre algo que el alumno todavía no vio; opciones incorrectas que salen de **errores reales de postulantes** (usa los códigos de error que la unidad ya tiene, `docs/investigacion/` o los `siFuera` vecinos; no inventes errores); la respuesta **comprobada con un cálculo aparte**, que anotas en el informe; `siFuera` que dice qué tendría que cambiar para que esa opción fuera cierta, sin retar. Mira cómo están hechas las otras Predice de la unidad y respeta su formato y sus topes de palabras. Si la unidad tiene pruebas que citan la Predice vieja, actualízalas con el mismo rigor (no borres comprobaciones).
- **Controles que no actúan:** la pantalla nueva ya los apaga sola con «No cambia nada en este caso.» (`Teoria.actuan`, `docs/laboratorio.md`). No hace falta esconderlos; sí corregir la consigna si promete algo que el control no hace.
- **Logros guardados:** los retos logrados se guardan por **número de reto dentro del id de la mesa**. No cambies el `id` de una mesa. No reordenes retos, salvo que el mensaje lo pida; un reto nuevo va al final.
- **No pases mesas a 2D** ni rediseñes escenas: eso espera el visto bueno de Gerson a la muestra de MRU.
- **Texto del alumno** (antes de escribir cualquiera): oración completa con verbo conjugado; una idea por campo; de tú; sin raya (—); coma decimal; espacio entre número y unidad; cada letra presentada; nada de «fácil», «obvio», «simplemente»; el término de la unidad, no un sinónimo. Topes: consigna 25 palabras, lectura 12, reto, `bien` y pista 16. La verdad antes que la sencillez: recalcula cada cifra.
- La física vive en el motor (`nucleo/*3d.js`): un número nuevo sale de ahí, con su prueba calculada a mano. Un color por variable.

## Lo que no se toca

`app/teoria.js`, `app/estilos.css`, `nucleo/kit/vivo3d.js`, `nucleo/kit/ambiente3d.js`, `nucleo/kit/kit.css`, `nucleo/teoria.js`, `app/sw.js`, `docs/`. Archivos de unidades que no son tuyas. **No hagas commits ni `git add`.** No mates ni reinicies el servidor del puerto 4174.

## Comprobar

- Pruebas de lo tocado: `node --test nucleo/<tema>3d.test.js nucleo/kit/piezas/<pieza>.test.js contenido/teoria/<curso>/<unidad>.test.js` (las que existan) y el validador común **solo de tu unidad**: `timeout 170 node --test --test-name-pattern="<unidad>" contenido/teoria/teoria.test.js` (debe decir pass 1 o más, fail 0). No corras `npm test`.
- Si cambias glosario o `requiere`: `npm run catalogo`.
- **Mira cada mesa corregida en la app real**, con la pantalla nueva, en computadora y celular, con clics reales y girándola:
  `node herramientas/auditoria-lab/ver-mesa.js <curso>.<unidad> <id de la mesa> /tmp/claude-0/s/505738692566/scratchpad/corr/<unidad>` (el servidor ya corre en el puerto 4174; deja capturas `pc-1333-…` y `cel-360-…`, las `-giro` y `texto.txt`). **Abre con Read** las capturas de cada caso que tocaste, en las dos pantallas, y al menos una girada. Si lo que corregiste necesita otra interacción (un deslizador, un valor extremo), escribe un script corto copiando el arranque de `ver-mesa.js`. La máquina tiene 4 núcleos y hay otros agentes: una captura por vez.

## Entrega

`herramientas/auditoria-lab/informes/correccion-<grupo>.md` (el nombre lo da el mensaje), con una sección por unidad:

```
## <curso>.<unidad> · «<mesa>» (id `<id>`)
- Cambios:
  - <qué decía o hacía> → <qué dice o hace ahora> (`archivo:línea`) — por qué
- Regla 3: <cómo quedó: qué abre ahora la mesa, qué dice la lectura; o la Predice vieja y la nueva, textuales, con sus opciones y el cálculo aparte de la respuesta>
- Sin corregir: <qué y por qué> (o «nada»)
- Pruebas: <comandos y resultado>
- Visto en la app: <casos y pantallas que abriste; ruta de la mejor captura de «después» en computadora y en celular>
- No miré: <literal>
```

Respuesta final a quien coordina: ruta del informe; archivos cambiados por unidad; pruebas con su resultado; por cada unidad, una línea con lo que quedó listo y lo que no; y la lista de **Predice cambiadas** (unidad, idea, número) para pasarlas a un lector en frío.
