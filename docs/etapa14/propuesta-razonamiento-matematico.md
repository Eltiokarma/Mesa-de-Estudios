# Propuesta de ideas: «Relojes y calendarios» (`razonamiento-matematico.cronometria-y-calendarios`)

3 dic 2026 · Etapa 14 del plan de calidad, rama «Números y patrones» de razonamiento matemático (con `calidad: 2`
simulada en las pruebas, no escrita en el archivo) · encargo con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`, lecciones de `docs/metodo/unidad/lecciones-e10-e11.md`). Gerson delegó el
criterio: esta propuesta ya está aplicada en la unidad. Las dudas van al final, en «Decisiones tomadas (Gerson revisa
después)». **No hay ningún conflicto crítico.**

Leído: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e a 4k y §5),
`docs/metodo/unidad/` (etapa-delegada, lecciones-e10-e11, reglas-validador), la propuesta de la unidad anterior de la
rama (`docs/etapa12/propuesta-razonamiento-matematico.md`), la unidad modelo (Cortes, pesadas y balanzas: código, pieza
`rm-pesadas` y sus pruebas), la teoría de antes de esta unidad (v0.2.0, cinco ideas), su ficha en
`catalogo/cursos/razonamiento-matematico.json`, sus dos plantillas (`relojes-calendarios`, escena; `rm-relojes`,
generador), las preguntas de San Marcos de la unidad en `docs/datos/admision-unmsm.csv` y la investigación de ChatGPT
(`docs/investigacion/etapa14/razonamiento-matematico.cronometria-y-calendarios.md`, por verificar). Revisada para no
repetir ni contradecir: la idea del reloj de Trigonometría (las agujas se juntan 22 veces al día): esta unidad no dice
cuántas veces se juntan en un día (hay una prueba que lo comprueba).

## Qué se pregunta en San Marcos (2019-I a 2027-I)

| Qué piden | Cuántas (aprox.) | Idea |
| --- | --- | --- |
| Calendarios: día de la semana de una fecha, dentro de n días, meses de 31 días, años bisiestos | 25 | 5 y 6 |
| Adelantos y atrasos: hora que marca, hora real, cuándo vuelve a marcar bien | 13 | 4 |
| Hora que marca un ángulo (o una posición) de las agujas | 12 | 3 |
| Ángulo entre las agujas a una hora | 11 | 2 |
| Planteo con horas: lo que pasó y lo que falta del día o de una jornada | 8 | 1 |
| Campanadas (intervalos entre toques) | 1 | sale (vive en Frecuencia de sucesos) |

---

## 0. Diagnóstico de la teoría de antes contra el contrato

Cinco ideas (`angulo-agujas`, `adelantos`, `campanadas`, `bisiestos`, `dia-de-la-semana`), tres mesas
(`rm-reloj`, `rm-tablero` con arrastres).

1. **Punto 1:** las primeras pantallas no mostraban un objeto que se reconozca de la vida (un reloj sin minutero que
   corriera el horario, una tabla).
2. **Puntos 2, 3, 12 y 13:** sin misión comprobable, sin `leyenda`, `lee`, `resuelve`, Datos ni ejemplos por niveles;
   glosario sin `simple`.
3. **Faltaban dos tipos frecuentes:** el planteo con horas (8 preguntas) y la hora que marca un ángulo (12).
4. **Campanadas** ocupaba una idea con una sola pregunta de San Marcos; el conteo de intervalos ya vive en Frecuencia de
   sucesos.

---

## 1. Las ideas, en orden

**Seis** (el tope). Hilo: **lo que pasa con el tiempo se cuenta en partes que se repiten** (24 h, 360°, 720 min, 7
días, 365 o 366 días). Conservan su `id` con otra Predice `angulo-agujas`, `adelantos`, `dia-de-la-semana` y
`bisiestos`; entran `que-hora-es` y `hora-por-angulo`; sale `campanadas`.

1. `que-hora-es` «Lo pasado más lo que falta» · la barra del día · misión P = 3F (18:00) · Predice: jornada de 7:00 a
   13:00 con P = 2F → 11:00 (distractores 16:00, 4:00, 9:00).
2. `angulo-agujas` «El horario también camina» · reloj de pared (H y M) · misión 75° (3:30) · Predice 8:20 → 130°
   (120°, 140°, 230°).
3. `hora-por-angulo` «La hora que pide un ángulo» · reloj desde las 3:00 · misión: agujas a menos de 3° (3:16) ·
   Predice: después de las 12:00, la próxima vez que se juntan → «un poco después de la 1:05».
4. `adelantos` «El adelanto va por hora real» · reloj del puesto junto al celular · misión 12 min de adelanto (t = 6) ·
   Predice: 2 min por hora → vuelve a marcar bien en 15 días (30 días, 30 horas, nunca).
5. `dia-de-la-semana` «Las semanas completas no cuentan» · hoja de setiembre de 2025 · misión: último domingo (28) ·
   Predice: lunes + 100 días → miércoles (martes, lunes, sábado).
6. `bisiestos` «Uno o dos días por año» · lista de años del 28 de julio (Fiestas Patrias) · misión: primer año en que
   vuelve a caer lunes (2031) · Predice: 10 de enero de 2027, domingo → 10 de enero de 2028, lunes (el 29 de febrero de
   2028 queda después: martes es el error).

## 2. Objeto de la primera pantalla

Pieza nueva `nucleo/kit/piezas/rm-cronos.js` (dibujo de prueba, `data-prueba`): la barra del día, el reloj de pared (el
horario se corre 0,5° por minuto), el reloj del puesto junto al celular, la tira de la semana, la hoja del mes y la
lista de años. No reemplaza a `rm-reloj` ni a `rm-tablero`, que siguen en otras unidades.

## 3. Misión de «Juega»

Cada misión la cumple un solo valor de la grilla y ninguna está cumplida al abrir (prueba en
`cronometria-y-calendarios.test.js`).

## 4. La predicción de cada idea

Ver §1. Todas piden algo que el juego no mostró: un tramo que no empieza a las 0:00, una hora con el horario corrido,
la siguiente superposición, cuándo vuelve a marcar bien, un salto de 100 días y una fecha de enero de un año bisiesto.

## 5. Letras

P, F, J (idea 1) · H, M, θ (ideas 2 y 3) · g, t, A (idea 4) · D, q, r (idea 5). La idea 6 no usa letras: la lista dice
«Salto» y «29 feb».

## 6. Colores

Naranja: lo primero que se mide (P, M y el minutero, t, D, el día de partida). Turquesa: el segundo dato (F, H y el
horario, g, r). Carmín: el ángulo θ. Violeta: lo pedido, ya hallado. Sin verde (va junto al naranja).

## 7. Práctica

- Teoría: «Así se resuelve» y «Ahora tú» con tres tipos por idea, 15 ejemplos por idea (5 de nivel 3 con letras A a E).
- Plantilla nueva `rm-cronos-ideas` (18 tipos, tres por idea; casos verificados aparte en Python; papel de 8 problemas
  que pasa por las seis ideas).
- `rm-relojes` y `relojes-calendarios` pasan a «Más mesas del tema» (`rehacer: true`).

## 8. «En el mundo»

1. Mitad del año: el 2 de julio a las 12:00; el triple de lo que falta, el 1 de octubre a las 18:00 (cuenta propia).
2. Los relojes de los anuncios marcan 10:10: 115° (Karim et al., 2017).
3. Júpiter y Saturno se alinearon el 21 de diciembre de 2020 (11,86 y 29,46 años de vuelta).
4. El GPS corrige 38 µs por día: una semana, 266 µs (Ashby, 2003).
5. Día de la Madre (2.º domingo de mayo, del 8 al 14) y Día del Padre (3.º domingo de junio, del 15 al 21): costumbre en
   el Perú, sin fuente escrita citada.
6. 2100 no tendrá 29 de febrero; de 2001 a 2100 hay 24 (US Naval Observatory, «Leap Years»).

## 9. Riesgos de orden (`requiere`)

- La regla de los bisiestos se enseña en «Lee» de la idea 6 y va en Datos de cada ejercicio.
- Las fracciones de 11 (5 5/11 min) salen de la regla de la idea 3; en Datos va solo «el minutero gira 6° y el horario
  0,5° por minuto».

## 10. Investigación de ChatGPT: qué se usó y qué no

- **Usado:** los códigos R-E06, R-E08, R-E10, R-E11, R-E12, R-E13, R-E14, R-E16 a R-E21, todos hipótesis como dice la
  ficha; Karim et al. (10:10), Ashby (GPS) y US Naval Observatory (bisiestos), con las cuentas rehechas aquí.
- **No usado:** R-E01 a R-E04 (restar horas y minutos, decimales de hora, campanadas: no entran en las seis ideas);
  R-E07; R-E22 (que el día de la semana decide si febrero tiene 29): no se observó en las preguntas de San Marcos.
- **Nuevos** (hipótesis, sin ficha): R-E23 sumar las velocidades de las agujas (solo en la práctica) y R-E24 contar un
  29 de febrero que no cae entre las dos fechas.

## 11. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas por tipo de examen**: entran `que-hora-es` (8 preguntas) y `hora-por-angulo` (12); sale `campanadas`
   (1 pregunta; el conteo de intervalos vive en Frecuencia de sucesos). Avance: `REHECHAS_E6` con `prediccionCC` y
   `estudiadaCC`; quien terminó las cinco de antes conserva «Ya la estudié».
2. **Sin laboratorio propio.** Las tres mesas viejas usaban `rm-reloj` y `rm-tablero` con arrastres; cada idea aporta
   su juego. Se puede rehacer después si Gerson quiere retos.
3. **Día de la Madre y del Padre** en «En el mundo» de la idea 5 sin fuente escrita (costumbre peruana); si Gerson
   prefiere, se cambia por otro hecho con fuente.
4. **Fiestas Patrias** como fecha del juego de la idea 6 (28 de julio de 2025, lunes).
5. **Verbo según la fecha:** «cayó» antes de diciembre de 2026 y «cae» después, para que una fecha pasada no se lea
   como futura.
6. **Sin ítem nuevo en la reserva de la prueba del curso** (rm-38 y rm-39 quedan libres para quien siga).
