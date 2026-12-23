# Auditoría · quimica.ambiente-y-quimica-aplicada

23 dic 2026. Auditor que no escribió la unidad. Árbol `wt-ambiente`; se comparó con main (v336).

## Qué se rehízo por otro camino

- **Ejemplos (90), Predice y sus distractores, misiones:** todas las cuentas a mano. Sin errores.
- **Práctica:** 20 tipos × 2 bancos × 400 semillas (16 000 casos) y 3000 del generador, recalculados desde el texto del
  enunciado con un programa aparte. Todas las respuestas coinciden. Papel de la práctica (8) y p6, p7 y p9 de
  `quimica-ambiente`: bien.
- **Validador con `calidad: 2` y 200 semillas:** 0 faltas.
- **Fuentes de «En el mundo», abiertas otra vez:** Ilo (Ingemmet: cerca de 35 % en 1998, más de 92 % desde 2007), D.S.
  031-2010-SA art. 66 (0,5 mg/L en el 90 %, ninguna bajo 0,3), Canales-Gutiérrez en Ecología Aplicada (6,94 kg/m²),
  Anuario MINAM 2025 (2,6 %; 56,5 %; 22,1 %), OpenStax tabla 8.1 (teflón) y OSHA (polvo combustible). Todos los datos
  están en su fuente; no se quitó ninguno por falta de fuente.
- **Lo guardado:** ids de ideas, opciones de Predice, mesas, controles y retos iguales a main. Solo hay añadidos (control
  `c` en la idea 2, opción «regular» en la 3, control `m` en la 5), cubiertos en `nucleo/avance.js` y en
  `nucleo/juegos-cambiados.test.js`.
- **Figuras:** hojas de contacto de celular en claro y oscuro, las seis ideas (Juega, Predice, Mira, La regla).

## Graves

Ninguna.

## Medias (todas corregidas)

1. **«En el mundo» de la idea 6 contaba un accidente con 14 muertos.** Se quitó; queda la advertencia de la agencia y
   el terrón de azúcar. Prueba.
2. **Los títulos de las ideas 2, 3 y 5 daban la respuesta de su Predice** en la misma pantalla («Agua clara no es
   segura», «Más nutrientes, menos oxígeno», «No toda unión suelta agua»). Venían de main. Ahora: «Las etapas del agua
   potable», «Un lago con demasiados nutrientes», «Cómo se arma un plástico». Prueba.
3. **Práctica, «qué etapa falta»:** dos plantas sin cloro tampoco coagulaban, así que había dos respuestas defendibles
   y un «si fuera» falso. Las frases dicen ahora que sí coagulan. Prueba.
4. **Idea 4: «Así se resuelve» y «Ahora tú» eran el mismo ejercicio** con otro material (misma semilla en los dos
   bancos). Semilla distinta y prueba sobre 120 posiciones.
5. **Idea 2: el dibujo de la planta repetía los mismos flóculos en tres tanques.** La pieza dibuja cada grano una vez;
   la prueba cuenta 24 en cada etapa.

## Menores (corregidas)

- Distractores a menos del 2 % de la correcta en tres tipos (545 casos de 16 000): el motor los descarta. Prueba.
- Cloro: un distractor salía en gramos y con V = 1000 L coincidía con la correcta. Siempre en mg. Prueba.
- Práctica: «arsénico» presentado como metal → cobre.
- Regla de la idea 1: el texto anunciaba cuatro eslabones y la fórmula no cabía en el celular (la flecha quedaba al
  final del renglón). Texto rehecho y fórmula «gas → cambio → daño». `ecuaciones-ancho`: todo cabe.
- Lectura del cubo: «k = 5 · 125 cubitos · A = …» se leía como producto → «k = 5 → 125 cubitos, A = 30 cm²».
- «Empaques» (teflón) → «juntas que sellan tuberías», como dice la fuente. Título «Hasta la micra» → «Diez mil cortes».
- Misión de la idea 3: el mensaje de acierto decía un número que no salía en la pantalla.
- Un caso de práctica de la idea 1 usaba «nutrientes» y se llevaba esa palabra del glosario a la idea 1 (cinco palabras
  en el Resumen; con calidad 2 van de 2 a 4). Se cambió la frase. Prueba.
- Del lector en frío: columna vacía con «?», «neto» → «en total», Datos que regalaban dos tarjetas, voz de Bruna en
  la idea 5, leyenda de bacterias y algas muertas, rótulo del desagüe. Detalle en `rutinas/frio/`.

## Decidido por la sesión; Gerson revisa después

- **Títulos nuevos de las ideas 2, 3 y 5** (arriba). El de la idea 1, «Cada problema, su cadena», se dejó: no contesta
  su Predice.
- **Fórmula de la regla 1 con tres términos** («gas → cambio → daño») en vez de cuatro, para que quepa en 390 px.
- **La laguna, sus plantas y el tubo del desagüe** siguen como dibujo de prueba; el lector no los reconoció. Si Gerson
  quiere vectores, son tres: tubo de desagüe, planta acuática y bacteria.
- **Tarjeta 01** deja las tres definiciones en Datos (nivel 1).
- `npm run catalogo` cambió `app/datos/catalogo.json` y `app/datos/glosario/quimica.json` (títulos y calidad). No se
  tocó nada más de `app/` ni `VERSION`.

## Reglas que el validador podría tener

| Regla | Qué atraparía |
|---|---|
| El título de la idea no contiene la opción correcta de su Predice (ni su negación) | Media 2 |
| Ningún distractor numérico a menos del 2 % de la correcta, en la misma unidad | Menor 1 (hoy es lección, no regla) |
| `resuelve.generar(s)` y `ahoraTu.generar(s)` no comparten todos sus números | Media 4 |
| «En el mundo» sin «mató», «murieron», «muertos» | Media 1 |
| La lectura de un juego no separa cantidades con « · » cuando lleva números a los dos lados | Menor 5 |

## Pruebas (23 dic, todo en verde)

- Unidad (21), pieza, práctica y `quimica-ambiente`, `nucleo/avance`, `juegos-cambiados`, `papel-reglas`, glosario: 224
  pasan, 0 fallan.
- `contenido/teoria/teoria.test.js`: 163 pasan; falla solo fisica-moderna (idea 5, de la base, corregida en otra rama).
- `papel-reglas.js`: ningún pendiente de esta unidad ni de su práctica.
- `ecuaciones-ancho.js` (lee, mira, regla, resuelve, ejemplos, ahora-tu): 83 pantallas, todo cabe.
- `barrer.js` en pc-1366 y cel-360: laboratorio 5 de 5, juega 6 de 6, mira 6 de 6, sin errores. (El barrido usa
  `LAB_BASE`, no `MESA_URL`.)
- Capturas en claro y oscuro: sin errores de página.

**calidad 2: puesta.**
