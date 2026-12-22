# Encargo: una mesa 3D por unidad (Mesa 7, 22 dic 2026)

Gerson pidió seguir con las mesas 3D en todos los cursos, **con la misma profundidad** que las de Mesa 4: atmósfera, color y varios casos. Una sesión por unidad, en su rama `mesa7/<unidad>`.

## Qué se entrega

1. **Motor** `nucleo/<tema>3d.js` (sin DOM) con `nucleo/<tema>3d.test.js`: calcula cada caso y ubica los objetos. Si ya hay un motor en `plantillas/<tema>/motor.js` o en `nucleo/`, el cálculo sale de ahí. Los valores de prueba se calculan a mano, no con el mismo código.
2. **Pieza** `nucleo/kit/piezas/<curso>-<tema>-3d.js` con su prueba: `dibujar` (respaldo plano), `alt` y `montar`; `ambiente: 'mesa'`; `forma` y `mover` si algo se mueve en el tiempo.
3. **Mesa** en `contenido/teoria/<curso>/<unidad>.js`, **primera de `laboratorio`** (máximo 5 mesas; si ya hay 5, avisa en el informe cuál juntarías y no borres ninguna sin decirlo): **de 4 a 6 casos** elegibles, de situaciones distintas y reconocibles, y de 4 a 6 retos comprobados con el motor (uno toca la idea central y uno compara dos casos guardados). Las palabras nuevas van al glosario de la unidad.
4. **Capturas** en `herramientas/mesa-7/`: `<unidad>-hoja.webp` (una sola hoja con todos los casos a 360 × 780, menos de 400 KB) y, si da el tiempo, `<unidad>-anim.webp` (menos de 1 MB). Van en **un commit aparte**, para poder dejarlas fuera al integrar.

No cambies el `id` de una mesa que ya existe ni borres piezas que usen otras unidades. No toques `nucleo/kit/vivo3d.js`, `nucleo/kit/ambiente3d.js`, `kit.css`, `app/sw.js` ni `docs/`: los comparten las demás sesiones. Si necesitas algo de ahí, dilo en el informe.

## Qué leer (y nada más)

- `CLAUDE.md` y `docs/3d.md`, secciones 2, 3, 6 y 7.
- El modelo: `nucleo/dinamica3d.js`, `nucleo/kit/piezas/fis-dinamica-3d.js`, y la mesa en `contenido/teoria/fisica/dinamica.js` (ubícala con grep `fis-dinamica-3d`).
- Tu unidad con `node herramientas/mapa-unidad.js contenido/teoria/<curso>/<unidad>.js` (si no acepta la ruta, mira su encabezado). No leas el archivo entero.

## Qué hace buena una mesa

- **El 3D trabaja:** al girar se ve algo que en el plano no se ve. Si un caso se entiende igual en plano, cámbialo.
- **Escenario, no figura suelta:** un lugar reconocible armado con código (mesada, patio, taller, cielo de noche), con primer plano y fondo, y objetos que se reconocen sin leer el rótulo.
- **Color con sentido:** un color por variable, el mismo en figura, rótulo y lectura (`h.varCss('--c-…')`). El escenario usa otros tonos, menos saturados, para que las variables resalten.
- **Vida:** lo que ocurre en el tiempo avanza solo (`auto`). Ninguna medida se exagera para adornar; si algo va en cámara lenta o fuera de escala, la consigna lo dice.
- **Texto** en español claro y neutro para el alumno, con frases completas y corto.
- Presupuesto: 20 000 triángulos y 60 mallas. Rótulos legibles a 360 px, sin pisarse ni tapar la figura.

## Reloj

Corte duro: **00:52 UTC del 22 dic** (`date -u`). El límite de uso se reinicia a la 01:00 y lo que no esté subido se puede perder.

- Trabaja directo, sin subagentes. Haz `git push` después de cada parte: motor, pieza, mesa, capturas.
- 00:38: motor y pieza subidos. 00:45: mesa puesta y pruebas en verde. Después, mirar las capturas y corregir.
- Si no llegas, sube lo que haya con «EN CURSO» en el mensaje del commit y di qué falta. Menos casos bien hechos valen más que seis a medias; nunca dejes una prueba en rojo sin decirlo.

## Comprobar

`npm run catalogo`; luego solo lo tuyo: `node --test nucleo/<tema>3d.test.js nucleo/kit/piezas/<pieza>.test.js contenido/teoria/teoria.test.js` y la prueba de la unidad si existe. **No corras la suite entera** (8 minutos): va al integrar.

Mira cada caso con Playwright a 360 × 780, con `chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })`; `herramientas/mesa-1/ciclar.js` sirve de ayuda. Abre las capturas y corrige lo que se corte, se tape o no se reconozca.

## Al terminar

No abras PR ni integres a `main`: Gerson revisa primero. Cierra con un informe de 8 líneas como máximo: rama y último commit, casos, qué pruebas corriste y su resultado, qué miraste en las capturas, qué falta.
