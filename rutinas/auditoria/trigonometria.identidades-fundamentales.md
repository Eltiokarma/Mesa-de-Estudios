# Auditoría de contenido: «Identidades trigonométricas fundamentales» (trigonometria.identidades-fundamentales)

3 dic 2026. La hizo un auditor externo que no escribió la unidad (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`).
Se revisó idea por idea contra `docs/metodo/unidad/lecciones-e10-e11.md`.
- Contrato: `docs/plan-calidad.md` §3.
- Vara: `docs/molde-unidad.md`.
- Decisiones: `docs/etapa14/propuesta-trigonometria.md`.
- Lo que vio el lector en frío: `rutinas/frio/trigonometria.identidades-fundamentales.md`.

**Qué se revisó.**
- **La teoría** (`contenido/teoria/trigonometria/identidades-fundamentales.js`): las 5 ideas con sus 8 momentos, los 75 ejemplos, el glosario y la cabecera.
- **La práctica:** `plantillas/trig-fundamentales/` (generador, juez, casos y los 10 problemas de papel), el `papel.json` de `identidades-trig` y las fichas de `identidades-trig`, `trig-extremos` y `trig-identidades`.
- **Lo compartido:**
  - `tri-28` y `tri-29` de `catalogo/pruebas/trigonometria.json` y `verificar.js`, con las dos formas recalculadas a mano;
  - `prediccionIF` y `estudiadaIF` de `nucleo/avance.js`, con su prueba;
  - `nucleo/repaso-tipos.js` (que `trig-identidades` deje de repasar esta unidad) y la línea de `catalogo/cursos/trigonometria.json`.
- **La app a 390 px** en un servidor propio (puerto 4598): 40 momentos y 75 ejemplos para el lector, y dos tandas más después de las correcciones (115 capturas sin errores de página; luego los Mira).
- **Validador con `calidad: 2` simulada** en 200 semillas: sin avisos al empezar. Las correcciones hicieron saltar el tope de la regla 5 (más de 60 palabras), un resuelto de más de 50, una fuente de más de 140 caracteres y una pregunta del mundo que no terminaba en «?». Se corrigió todo. Al cerrar, sin avisos.
- **`ecuaciones-ancho`** a 390 px: al cerrar daba tres ecuaciones partidas en mal sitio, por las correcciones (la regla 5, los datos de aux-14 y el resuelto de simp-12). Se pegaron con espacios duros dentro de los paréntesis. Al final: 45 pantallas y 406 renglones, ninguna ecuación se corta.

## Los cinco puntos del encargo

1. **Dominio en cada identidad y simplificación.** Faltaba. Las reglas 2 a 4 sí tenían su «Vale si», pero los cocientes y recíprocas de los Datos, las soluciones de «Simplifica» y «Reduce» (de la teoría y de la práctica), tres ejemplos y el problema 2 del papel de `identidades-trig` daban «E = sen x» sin decir dónde vale. Es grave G1.
2. **Ninguna alternativa incorrecta equivalente a la correcta.** Se hizo un barrido propio en 720 ángulos con un intérprete aparte (`eval.js`, que no usa el juez de la unidad). No hay ninguna equivalente. Cinco distractores, en cambio, no salían de la cuenta que decía su explicación (M1).
3. **Misiones.** Se juzgan por valor y aceptan todos los giros que cumplen: sen²x = 0,75 en 60°, 120°, 240° y 300°; tan = cot en 45°, 135°, 225° y 315°; |sec x| = 2 en 60°, 120°, 240° y 300°; la del vitral, en 45° y 225°. Bien.
4. **Predice de la idea 5.** Preguntaba «¿cuánto vale…?» sin decir de qué cantidad, y daba «unos 0,13» sin el valor exacto. Ahora pregunta por el cuadrado de la resta, (sen x − cos x)², en 30°, junto al área de la suma (unos 1,87). La correcta es «1 − √3/2, unos 0,13»; el «unos» se justifica porque 1 − √3/2 = 0,1340. El dibujo ya no rotula la suma como si fuera la resta (M2).
5. **«En el mundo» en sus fuentes primarias:** ver la tabla de abajo.

## Hechos de «En el mundo» (fuente primaria)

En esta sesión no se llega a `www.cs.cmu.edu` ni a `cdn.www.gob.pe` (la red no los permite). Los dos documentos se verificaron por lo que citan el buscador y las páginas que los reproducen. Se dice con esa cautela.

| Idea | Hecho | Verificación |
| --- | --- | --- |
| pitagoricas | Paneo de potencia constante: el canal izquierdo recibe cos x y el derecho sen x; la suma de los cuadrados es constante | Øland y Dannenberg (CMU), «Loudness Concepts & Panning Laws»: la ley de seno y coseno da potencia constante, con el centro 3 dB por debajo de cada extremo. «Todos los programas» se cambió por «Muchos programas de mezcla»: la ley lineal también se usa. Fuente acortada y precisa |
| reciprocas-division | Sombra = h · cot x | Geometría pura; Duffie y Beckman, cap. 1. Bien (6 · cot 30° = 6√3 ≈ 10,4 m) |
| otras-pitagoricas | Norma A.120 del RNE: pendiente máxima de las rampas | Hay dos versiones. La de 2019 da 12 % hasta 0,25 m de desnivel y 8 % de 0,76 a 1,20 m; la de 2023 da 8 % entre 0,31 y 0,72 m, con un tramo de 9 m como máximo. Se eligió una rampa de 6 m al 8 % (sube 0,48 m), que vale en las dos. Gerson confirma la versión vigente |
| simplificar-demostrar | Lander y Parkin (1966) refutan la conjetura de Euler con 27⁵ + 84⁵ + 110⁵ + 133⁵ = 144⁵ | Bull. AMS 72 (1966), p. 1079, una página. Comprobado: 61 917 364 224 en los dos lados. Bien |
| auxiliares | En mono, la señal es sen x + cos x y la voz del centro sale con el doble de potencia | Misma fuente de CMU (la suma en mono de la ley de potencia constante sube 3 dB en el centro). La pregunta estaba en 45°, cuyo valor ya daba el texto; ahora va en 37° con sen ≈ 0,6 y cos ≈ 0,8: (1,4)² = 1,96 |

## Cuentas rehechas aparte

Con scripts propios que leen el texto que ve el alumno, sin el código de la unidad (scratchpad del auditor: `eval.js`, `auditar.js`, `ejemplos12.js`, `practica.js`):
- **«Ahora tú» y «Así se resuelve»:** 200 semillas por idea, más los 75 ejemplos con alternativas. Son 2021 casos con una sola correcta, la marcada, y ningún distractor numérico a menos del 2 %. Dos ejemplos de idea 4 (la 11 y la 15, que no son de cuenta) se revisaron a mano. Se repitió después de cada tanda de cambios, siempre con 0 fallas.
- **Ejemplos de niveles 1 y 2:** todos rehechos a mano o con el intérprete. Bien.
- **`trig-fundamentales`:** 15 tipos × 120 semillas, 1800 casos, 0 fallas; más los 10 del papel.
- **Predice, misiones y mundos:**
  - 240° da 3/4 + 1/4 = 1;
  - tan·cot no existe en 180°;
  - csc² − cot² = 1;
  - sen + cos ≠ 1 en 45°;
  - (sen x − cos x)² en 30° vale 1 − √3/2;
  - 0,8;
  - 6√3 m;
  - 6(√1,0064 − 1) = 0,0192 m, unos 1,9 cm;
  - 1,96.
- **`tri-28` y `tri-29`:** las dos formas, a mano. Bien.

## Hallazgos

### Graves (un alumno aprende algo falso o no puede leerlo)

| # | Lección | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| G1 | L5, L14 | Datos D2 (cocientes y recíprocas); soluciones de «Simplifica/Reduce» en «Ahora tú» (ideas 2 a 5) y en `trig-fundamentales`; ejemplos rec-09, otras-02, otras-04 y otras-13; papel p2 de `identidades-trig` | «E = sen x» a secas, cuando la expresión de partida no existe donde sen x = 0 o cos x = 0. Enseña que el dominio crece al simplificar, justo lo contrario de la regla 4 | Cada fila de simplificación lleva su restricción (`COND`: «con sen x ≠ 0», «con cos x ≠ 0» o las dos), calculada de la expresión de partida. Pruebas: en la unidad, la restricción anotada es la que de verdad tiene la expresión (300 semillas por idea); en `generador.test.js`, lo mismo en la práctica |
| G2 | L15 | simp-12 (explicación de C) | «C toma tan x + cot x como 2»: con eso no da 2, da 2 sen x cos x (lo halló el lector) | Alternativa C = «2 sen x cos x», con su explicación en dos renglones. Prueba |
| G3 | L2 | pit-12, rec-12, otras-13, simp-11, simp-12, simp-14, simp-15 y aux-15 | «**A**» en crudo: la app no tiene markdown | `neg('A')`. Prueba: ningún «**» a la vista. **`texto-crudo` no lo detecta** |

### Medias (el alumno se traba o duda)

| # | Lección | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | L15 | pit-14, pit-15, rec-13, simp-12, aux-15 | Distractores que no salen de la cuenta de su explicación. En pit-14, «0» no es restar en vez de sumar: eso da 1 − 2 sen²x. En pit-15, «−22,04» no sale (es −23,04). En rec-13, «sen x» no es olvidar la secante: eso da cos x. En simp-12, la explicación de D (multiplicar solo la tangente) no coincidía con su valor: eso da sen²x. En aux-15, «0» no sale de restar 2 cos²x: eso da sen²x − 3 cos²x | Cada distractor con el valor exacto de su error. Prueba con equivalencias |
| M2 | L16 | Predice 5 | Ver punto 4 de arriba | Pregunta, datos y opciones rehechos. Prueba |
| M3 | L12 | simp-03 (contraejemplo) | Los Datos daban solo los valores de 180°: apuntaban a la respuesta | Da sen y cos de 0°, 90° y 180°. Prueba |
| M4 | L19 | Mundos 1, 3 y 5 | «Todos los programas» (lo hacen muchos); una rampa con medidas que no calzaban con la A.120; el mundo 5 preguntaba en 45° el valor que daba el texto | Ver la tabla de hechos |
| M5 | L11 | ideas 2 y 3 (lámpara) | tan y csc en naranja, y cot y sec en turquesa, en el mismo dibujo (también lo halló el lector) | Ver ronda 1 del lector, n.º 2 |
| M6 | L10 | Mira 1, Mira 2, Juega 3, regla 1 | Rótulos encimados (lector) | Ver ronda 1 del lector, n.º 4 |

### Menores

- rec-15: la explicación de −60/13 se leía rara. Reescrita.
- aux-13: «1/2 invierte y multiplica por 2» era confusa. Reescrita.
- pit-12 respondía «B: no» en minúscula. Ahora dice «No».
- pit-02: «valores de academia» pasa a «valores redondeados que se usan en los problemas».
- La lámpara es un rectángulo gris que no se reconoce sin el texto (lector). Es dibujo de la pieza `trig-ct`; no se tocó.
- En pit-06, «3/5» toca una canastilla. Se dejó.

## Lecciones, idea por idea

| Lección | 1 Pitagóricas | 2 Recíprocas | 3 Otras dos | 4 Simplificar | 5 Auxiliares |
| --- | --- | --- | --- | --- | --- |
| 1-2 ecuación aparte, sin crudo | «**» (G3) | «**» | «**» | «**» | «**»; regla en 5 renglones |
| 3 nada antes de presentarlo | bien | bien | ahora rotula O, A y el haz hasta Q | fichas nombradas en Lee | la regla define m |
| 5 «Vale si» | bien | con restricciones (G1) | con restricciones | bien | bien |
| 7 dibujo = ecuación de la regla | bien | `lamp(35)` sin secante | 60°: 1 + (√3)² = 2², ahora nombrado | bien | bien |
| 8 nada adelanta la Predice | Predice 1 daba sen y cos de 240°: ahora no | bien | bien | bien | el dibujo ya no rotula la resta |
| 10 rótulos | arreglado | arreglado | arreglado | bien | rótulo del violeta de abajo |
| 11 color | bien | una vertical y una horizontal por pantalla | ídem | bien | bien |
| 12 Datos | arreglado (pit-15 da √0,9216) | bien | √1,0064 en la pregunta del mundo | simp-03 (M3) | aux-14 da la suma de los cuadrados |
| 15 distractores | M1 | M1 | bien | G2, M1 | M1 |
| 16 Predice calculable | bien | bien | bien | bien | M2 |
| 18 voz de Mara | bien | bien | bien | «Ahora tú» ya no dice «busca un contraejemplo» | Juega: «¿Cuánto vale el vitral sin las dos piezas violetas?» |
| 19 mundo | M4 | bien | M4 | bien | M4 |
| 20-21 misiones e integración | bien | bien | bien | bien | bien; solo los bloques IF |

## Lo que está bien y hay que copiar al molde

- Un juez aparte (`plantillas/trig-fundamentales/juez.js`) que evalúa las identidades en 720 ángulos y resuelve condiciones por bisección: así la equivalencia de alternativas no depende de quien escribió la unidad.
- Misiones juzgadas por valor, no por un ángulo fijo.
- La regla de color de la rama (lo vertical en naranja, lo horizontal en turquesa), ahora con una sola de cada una por dibujo.
- Euler y Lander-Parkin para «un contraejemplo basta»: un hecho real, corto y sin jerga.

## Reglas que faltan en el validador

| Regla | Qué mira | ¿Automática? |
| --- | --- | --- |
| `texto-crudo` con «**» | Ningún «**» de markdown en lo que ve el alumno (hoy no lo mira) | Sí. Está como prueba propia aquí |
| `dominio-al-simplificar` | Si una solución dice «E = f(x)» y la expresión de partida no existe donde f sí, la solución anota la restricción | Sí, con un intérprete de expresiones (aquí, `juez.js`) |
| `mundo-2-por-ciento` | En «En el mundo», ningún distractor numérico a menos del 2 % de la correcta (el validador lo mira en los ejemplos, no en el mundo) | Sí. Prueba propia aquí |
| `un-color-por-direccion` | En un dibujo, dos rótulos de la misma variable de color no salen a la vez | Sí, por pieza. Prueba propia aquí |

## Correcciones (3 dic)

Todo lo grave y lo medio quedó corregido, y lo del lector en frío también (ver `rutinas/frio/trigonometria.identidades-fundamentales.md`, «Correcciones de la ronda 1»). Cada cambio tiene una prueba que falla con la versión anterior:
- `identidades-fundamentales.test.js`: 24 pruebas, 6 de auditoría y 9 del lector;
- `trig-fundamentales/generador.test.js`: «Simplifica» anota dónde vale.

Se corrieron:
- la prueba de la unidad (24);
- `trig-fundamentales` (11);
- `catalogo/pruebas/pruebas.test.js` (297);
- el validador con `calidad: 2`, sin avisos;
- `ecuaciones-ancho`: todo cabe;
- `npm run catalogo`, sin errores;
- `auditar.js` (2021 casos, 0 fallas) y `practica.js` (1800 casos, 0 fallas).

El papel de `trig-fundamentales` se regeneró con `herramientas/papel-generador.js`.

**Decidido por la sesión (Gerson revisa después):**
- Se mantiene el color por dirección (sen, tan y csc en naranja; cos, cot y sec en turquesa), como en «Circunferencia trigonométrica». Para que no se repita, en cada dibujo solo una vertical y una horizontal van en color, y en las ecuaciones de las reglas 2 y 3 la otra pareja va en tinta.
- Los dibujos del mundo (consola, poste, rampa y celular) son de prueba (`data-prueba="si"`).
- La rampa del mundo 3 se eligió para que valga en las dos versiones de la A.120.
