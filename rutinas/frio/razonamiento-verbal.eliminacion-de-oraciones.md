# Lector en frío: «Eliminación de oraciones» (razonamiento-verbal.eliminacion-de-oraciones)

2 dic 2026. Un lector (alumno de 5.º de Juliaca, solo capturas `--entera --lector`) leyó los momentos de las cinco ideas y
15 tarjetas de ejemplos. Informe completo en
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e11/rv-cierre/informe-lector.md`.
Acertó las 15 tarjetas. Lo que lo trabó:

1. Dudó entre dos oraciones en cinco textos: «La cocina mejorada» (Lee), «El reloj de sol» (Ahora tú), «La cosecha de
   habas» (Ahora tú: «Aun así, el precio bajó» dependía de la que sobra), el cuaderno de Elena (la 3, el chuño, también
   parecía impertinente) y «La cuota de la promoción» (la 4 chocaba con la 2).
2. Juega: el aviso dice «usa − y +» y no hay esos botones; la misión «el folleto no extraña» suena torpe.
3. Tarjetas 03, 06, 09, 12 y 15: las alternativas salían dos veces y en otro orden que las oraciones.
4. Frases que no se entienden: «habla del aspecto con otras palabras», «repite una palabra, pero aporta» y «habla de otro
   momento» (suena a motivo para eliminar).
5. Las tarjetas de examen de las ideas 4 y 5 que vio eran todas de incompatibilidad.
6. Predice de la idea 5 (paneles): la oración 5 («a oscuras cuando estaba nublado») confunde.
7. «En el mundo» del compilador GCC: lejano; el de los archivos ZIP, algo lejano.
8. La raya punteada al pie de los folletos parece decir que el texto sigue.
9. La regla de la idea 1: «La que habla de ese aspecto con otras palabras se queda» se entiende a la segunda lectura.

## Correcciones de la ronda 1

Cada una con su prueba en `eliminacion-de-oraciones.test.js` (o en la de la pieza), que falla con la versión anterior.
- **1. Dos candidatas.** Cocina: la 4 ya no empieza por «Con ella» («El humo de la leña ya no se queda dentro de la
  casa»). Reloj de sol: «Esa mancha oscura sirve para saber la hora» (no aporta nada). Habas: «Por eso, en la feria hubo
  muchas habas para vender», que retoma la 1 y no la 3. Elena: «Por eso, esa papa se siembra en las partes más altas,
  donde otras se hielan» (resistir heladas, el mismo aspecto). Cuota: «Al mes, la cuota que se aporta es de diez soles»,
  que dice lo de la 1 y no niega el caso aparte. Con el mismo criterio se arreglaron tres textos más de la idea 4
  (préstamo de libros, tarjeta del bus, entrada al museo) y los de la auditoría (A1 a A9). La clave del juez trae ahora
  una nota por texto: por qué se queda cada oración que no sobra (`NOTAS`, en la prueba de la unidad y en la del
  generador; una prueba exige que nombre todas las que se quedan).
- **2. Juega.** Misión: «Tapa la oración que se puede quitar sin que el folleto (el afiche, el aviso) pierda nada.» El
  aviso «usa − y +» lo escribe la app para todo juego con arrastre (`app/teoria.js:1283`), fuera del alcance de la unidad:
  queda para la sesión (si todos los controles son de opciones, «o toca los botones de abajo»; subir `VERSION`).
- **3. Alternativas.** La hoja de nivel 3 de los ejemplos va sin alternativas dentro; salen una vez, en la lista. El
  orden sigue rotando (así la letra correcta se reparte), y el Resuelto nombra cada alternativa con su oración: «A
  (oración 4)…».
- **4. Frases.** «sigue en el tema, aunque no repita el título», «repite una palabra, pero trae algo nuevo», «contrasta,
  pero no niega nada» y, para otro momento, «no choca, porque habla de otro momento» en incompatibilidad y «cuenta otro
  momento, que ninguna otra dice» en las demás.
- **5. Tipos mezclados.** En las ideas 4 y 5 los criterios ya estaban mezclados (idea 5: 5 de 15 ejemplos de cada uno);
  la muestra del lector cayó en los tres de incompatibilidad. Se intercambiaron ejemplos dentro de su nivel para que los
  ejemplos 3, 8 y 14 de cada idea mezclen criterios (la letra del nivel 3 no cambia).
- **6. Paneles.** «Antes de los paneles, la escuela no tenía luz eléctrica.»
- **7. En el mundo.** GCC sale; entra el triaje en la emergencia de un hospital (NTS 042-MINSA). Los enlaces rotos salen;
  entra el drenaje bajo Machu Picchu. El de los archivos ZIP se queda, reescrito sin palabras de computación.
- **8. Folleto.** `rv-soporte` dibuja el folleto sin la raya punteada del doblez (prueba en `rv-soporte.test.js`).
- **9. Regla.** «Una oración puede seguir en ese aspecto sin repetir ninguna palabra del título, y se queda.»

Capturas después de corregir: `/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e11/rv-cierre/despues`
(115, sin errores de página ni md5 repetidos).
