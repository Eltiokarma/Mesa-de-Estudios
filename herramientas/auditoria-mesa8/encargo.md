# Encargo: auditar una mesa 3D de la Mesa 8 (22 dic 2026)

Gerson pidió auditar las 22 mesas 3D de la Mesa 8 igual que se auditó la Mesa 7 (`docs/auditoria-laboratorio.md`). Las construyó otra cuenta; cada una vive en su rama `mesa8/<unidad>`, sin integrar. **Solo se audita: no se corrige nada.** Gerson decide después.

Tú auditas **una** mesa. El mensaje te da: la unidad (`<curso>.<unidad>`), su árbol de trabajo (una copia de su rama, solo para leer y capturar), tu carpeta temporal y la ruta de tu informe.

## Reglas de trabajo

- **No cambies nada** en el árbol de la mesa ni en `/home/user/Mesa-de-Estudios`, salvo escribir tu informe en la ruta que te dio el mensaje. Sin commits, sin `git add`, sin `npm run catalogo`, sin la suite entera. Los scripts y temporales van en tu carpeta temporal.
- Cuida el gasto: no leas enteros los archivos de `contenido/teoria/` (ubica la mesa con grep y lee ese tramo), no abras más capturas de las necesarias (junta varias en una hoja con `hoja.py` y abre la hoja) y no repitas capturas que ya tienes.
- Ningún identificador de modelo de IA en el informe.

## Cómo mirar la mesa

Qué cambió la rama (motor, pieza, mesa): `git -C <árbol> diff --stat origin/main...HEAD -- . ':!app/datos'` y `git -C <árbol> log --format='%s%n%b' origin/main..HEAD` (los mensajes cuentan qué decidió quien la hizo y qué Predice dijo rozar).

Capturas en la app real, computadora (1333 px) y celular (360 px), cada caso de frente y, en computadora, girado; `texto.txt` trae lo que lee el alumno:

```bash
H=/tmp/claude-0/s/665393721179/scratchpad/herr/mesa-8
bash $H/mirar.sh <árbol> <curso.unidad> <id de la mesa> <tu carpeta>/claro
bash $H/mirar.sh <árbol> <curso.unidad> <id de la mesa> <tu carpeta>/oscuro --oscuro
python3 $H/hoja.py <salida.webp> 4 <png> <png> …     # junta capturas en una hoja (4 por fila)
```

Celular girado y las demás opciones de los controles (visor, 360 × 780), desde el árbol de la mesa:
`(cd <árbol> && node herramientas/auditoria-lab/capturar.js <curso.unidad> <tu carpeta>/visor <id de la mesa>)` (deja `NN-<caso>.png` y `NN-<caso>-giro.png`; con `--todo` a veces se cuelga: si falla, sigue sin él).

Para otra interacción (un deslizador en su extremo, cumplir un reto, ver el «bien»), escribe un script corto de Playwright en tu carpeta y córrelo con `LAB_SCRIPT=<ruta.js> bash $H/mirar.sh <árbol> <curso.unidad> <id> <carpeta>`; copia el arranque de `$H/ver-mesa.js` (usa `require('/home/user/Mesa-de-Estudios/herramientas/laboratorio/lib.js')`).

**Abre con Read** las hojas: todos los casos en celular claro, todos girados, y el tema oscuro (celular) de todos los casos. Mira además la hoja que entregó quien la hizo: `<árbol>/herramientas/mesa-8/<unidad>-hoja.webp`.

Código: el motor (`nucleo/<…>3d.js`) se lee entero; de la pieza, lo necesario; de la unidad, el tramo de la mesa. `node herramientas/mapa-unidad.js <curso.unidad>` (desde el árbol) da el mapa de ideas, y `node herramientas/mapa-unidad.js <curso.unidad> <n> --texto predice` las Predice de la idea n como las ve el alumno. **Lee las Predice de todas las ideas de la unidad**, no solo las de la idea de la mesa: el laboratorio se puede abrir antes de cualquiera.

## Qué revisar

1. **Sentido:** ¿lo que se ve corresponde a la idea (`laboratorioIdeas`), a la consigna, a la lectura y a los retos? ¿Cada caso es una situación reconocible sin leer el rótulo? ¿Algo confunde o sobra?
2. **Datos y cuentas:** recalcula **aparte** (a mano o con un script propio que no use el motor) los números de la lectura, de los rótulos y de los retos en **todos los casos** si son pocos, y en al menos tres si son muchos; compara con lo que muestra la captura. ¿La escena es creíble (medidas reales, escala)? ¿Avisa cuando algo va fuera de escala? Términos que el examen distingue. Unidades: `cm³`, no `cm3`; coma decimal; espacio entre número y unidad.
3. **Regla 3:** ¿la mesa abre con el caso de una Predice, o la consigna, la lectura, un rótulo, un reto o su «bien» escriben la respuesta de una Predice o la regla que la da? ¿Algún reto usa los mismos números de una Predice? Cita la Predice textual y lo que la adelanta.
4. **Retos:** para cada reto, ¿se cumple solo al abrir la mesa o al elegir un caso, sin hacer lo que pide? ¿Se puede cumplir de verdad (pruébalo con clics reales en al menos dos, y revisa en el código la condición de todos)? ¿Lo que dice el «bien» es cierto?
5. **Alineación:** rótulos legibles a 360 px, pegados a lo que nombran, sin pisarse ni tapar la figura, de frente y al girar. Paredes o fondos que tapan la figura al girar. Un color por variable, el mismo en figura, rótulo y lectura, y de la paleta (`--c-o`, `--c-i`, `--c-h`, `--c-d`, `--c-f`).
6. **Celular a 360 px:** en la primera pantalla se ven la figura y el primer control; nada se corta ni desborda; consigna de dos o tres líneas.
7. **Tema oscuro:** líneas, rótulos y fondos que se pierden.
8. **Controles:** ¿cada control hace algo visible en cada caso?
9. **Texto:** frases completas, español claro y neutro para 5.º de secundaria, tildes, sin jerga ni marcas.
10. **Dimensión:** `3D`, `2D` o `las dos`, con un motivo concreto en una frase, **caso por caso**: ¿qué se pierde si se mira desde una vista fija? No defiendas el 3D porque ya esté hecho. Si solo uno o dos casos ganan con volumen, dilo.
11. **Lo que ya había:** si la rama cambia o reemplaza una mesa que ya existía en `main`, ¿se pierde algo que servía?

## Qué entregar

Escribe el informe en la ruta del mensaje, con este formato exacto:

```
## <curso>.<unidad> · «<título de la mesa>» (id `<id>`, pieza `<pieza>`, rama `mesa8/<unidad>` en <commit corto>)
- Veredicto: entra | entra con correcciones | no entra — <motivo en una frase>
- Dimensión: 3D | 2D | las dos — <motivo en una frase>; por caso: <caso: gana/no gana, por qué>
- Casos vistos: <lista> · capturas abiertas: <n> · tema oscuro: sí/no · giro: sí/no · celular 360: sí/no
- Recalculado aparte: <caso: qué número, tu cuenta, lo que muestra la mesa, coincide sí/no> (uno por caso)
- Regla 3: <no adelanta | adelanta la Predice de la idea X («texto»), porque…>
- Retos: <n> · se cumplen solos: <cuáles y cómo> · imposibles: <cuáles> · probados con clics: <cuáles>
- Problemas:
  - [alta|media|baja] <qué pasa, dónde (archivo:línea o caso)> — prueba: <captura, cuenta o línea de código> — arreglo propuesto: <qué> (<chico: texto o número | mediano: pieza o reto | grande: rediseño>)
- Pregunta para Gerson (si el mensaje dice que la mesa trae una): <qué encontraste, qué opciones ves, tu recomendación y por qué>
- Mejor captura para mostrar el problema principal: <ruta>
- No miré: <lo que no comprobaste, literal>
```

Gravedad: **alta** si el alumno aprende algo falso, la mesa adelanta una Predice o no se puede usar; **media** si se traba, duda o un rótulo no se lee; **baja** si es pulido. Sé literal con lo que no comprobaste: no escribas «todo bien» de algo que no abriste.

Tu respuesta final a quien coordina, en 12 líneas como máximo: la ruta del informe; veredicto, dimensión y problema principal en una línea cada uno; cuántas capturas abriste.
