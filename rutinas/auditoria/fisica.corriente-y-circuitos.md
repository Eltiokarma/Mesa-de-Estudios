# Auditoría de contenido: «Corriente eléctrica y circuitos» (fisica.corriente-y-circuitos)

10 dic 2026. Auditor del cierre delegado (Etapa 16), sin haber escrito la unidad. Contrato: `docs/plan-calidad.md` §3.
Vara: `docs/molde-unidad.md`, `docs/metodo/unidad/reglas-validador.md` y `lecciones-e10-e11.md`. Propuesta:
`docs/etapa16/propuesta-fisica.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/fisica/corriente-y-circuitos.js` (v0.2.0, sin `calidad`): las 6 ideas con sus 8
  momentos, los 90 ejemplos, «Ahora tú» y «Así se resuelve» (200 semillas por idea), glosario, letras, historia y la mesa
  del laboratorio «Focos en serie o en paralelo».
- La pieza `nucleo/kit/piezas/fis-electrico.js`.
- La práctica `plantillas/fis-circuitos/` (18 tipos, `casos.json`, `papel.json`), los ítems cir-01 y cir-02 con sus 6
  códigos CIR-* de `catalogo/pruebas/fisica.json` y el bloque `prediccionCIR` de `nucleo/avance.js`.
- La app a 390 px con `--entera` (servidor propio en el puerto 4713): 48 momentos y 90 ejemplos en
  `scratchpad/fisica/aud/lector/`, sacados de nuevo después de las correcciones (md5 sin repetidas, sin errores de página).

**Cuentas, rehechas aparte** (scripts en `scratchpad/fisica/aud/cuentas/`, que solo leen el texto que ve el alumno):
- `rehacer.js`: lee con expresiones regulares el enunciado de cada «Ahora tú» y cada «Así se resuelve» (19 formas) y
  calcula la respuesta y una lista de errores con fórmulas propias. **2400 casos, 0 fallas en la respuesta**; en los
  distractores encontró dos errores que no salían de lo que decía su explicación (M3) y redondeos de más (B1).
- A mano, desde el enunciado: **los 90 ejemplos, con las cinco alternativas de los 30 de nivel 3** (ahora también en la
  prueba de la unidad), las 6 Predice, las 6 misiones, las 6 preguntas de «En el mundo», los pasos de Mira (0,044 mm/s,
  1,1 × 10²⁰, 1936 Ω y 484 Ω, 1/11 A, 16 W y 4 W, la red de 12 V y 6 V con −0,6 A), los 8 problemas del papel y las 4 formas
  de cir-01 y cir-02 (por nudos: 1,6 A y 2 A).
- `practica-rehacer.js`: **3600 problemas de la práctica** (600 por idea) rehechos con fórmulas propias desde sus
  parámetros: 0 fallas; letras A–D repartidas (884–941). Tres semillas por tipo revisadas a mano con sus distractores.
- Validador con `calidad: 2` simulada y 200 semillas: limpio antes y después de las correcciones.

**Hechos de «En el mundo».**
1. Rayo de unos 30 000 A: es la cifra de la página «How powerful is lightning?» del NWS de NOAA (un rayo típico, unos
   300 millones de voltios y unos 30 000 amperes). Bien. No se pudo abrir weather.gov desde la sesión; se confirmó por
   búsqueda.
2. Pt100, IEC 60751: 100 Ω a 0 °C y 138,51 Ω a 100 °C (α = 0,00385). Bien, dato de norma conocido.
3. 220 V y 60 Hz en el Perú (CNE Utilización): bien.
4. Pila AA: la hoja de datos de Energizer E91 que se encontró da unos 146 mΩ nueva; los «150 a 300 mΩ» salen de un
   agregador (Eveready E91). Se dejó «alrededor de 0,15 Ω» y la fuente como aproximada (M7).
5. No mezclar pilas nuevas y usadas: aviso de Energizer, bien.
6. Precio del kWh: «un sol o algo menos» queda alto; las tarifas BT5B de Lima que se encontraron (2026, no oficiales)
   rondan S/ 0,68–0,70. Se dejó «menos de un sol, unos 70 u 80 céntimos», aproximado (M7).

## Hallazgos

### Alta

Ninguno: no hay cuenta falsa en una respuesta ni algo que impida resolver.

### Media

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 3, 9 (presentar antes) | idea 1, Mira y regla | La regla dice «densidad de corriente» y `J = I/A`, e `I = n · e · A · v_d`; ni J ni n se presentan en Lee ni en Mira. | Mira paso 6 presenta J (con su ecuación) y n. |
| M2 | 3 | idea 2, Mira paso 6 | `R = R₀ · (1 + α · ΔT)` sin decir qué son R₀, α y ΔT. | El paso los nombra («coeficiente de temperatura»). |
| M3 | 13 (distractores) | idea 2, «Ahora tú» del nicromo (todas las semillas de ese tipo) | «Pasar el área a metros cuadrados está bien… Al revés sale 0,275 Ω»: con el área en m², ρ · A / L da 2,75 × 10⁻¹³ Ω; 0,275 sale de mezclar mm² con ρ sin su potencia. | El valor es ρ · A / L de verdad y la explicación lo dice. |
| M4 | 13 | idea 2, ejemplo 11 | «0,022 A toma 1 mm² como 10⁻³ m²»: con 10⁻³ m² salen 22 000 A. | Alternativa D: 22 000 A. |
| M5 | 13 | idea 2, ejemplo 14 | «unos 262 °C no resta el 1» (sin sumar los 20 °C) y «unos 242 °C suma el cambio a una resistencia»: ninguna sale del error que dice. | Alternativas «unos 282 °C» (no resta el 1) y «−20 °C» (resta lo que subió). |
| M6 | 4 (Mira) | idea 4, Mira paso 4 | «Dentro de la pila se pierde la corriente por la resistencia interna»: se lee como que la corriente se gasta (C2, lo que la idea 1 desarmó). | «se pierde un voltaje: la corriente por la resistencia interna». |
| M7 | 10, 13 (mundo) | ideas 4 y 6, «En el mundo» | 150–300 mΩ y «un sol o algo menos» no se pudieron confirmar en la fuente primaria (ver arriba). | Cifras más prudentes y fuentes marcadas como aproximadas. |
| M8 | 13 (Datos) | idea 3, ejemplo 13 | Dato «Un cable sin resistencia en paralelo con un foco se lleva toda la corriente»: es el paso que se pide. | Dato «Un cable sin resistencia tiene 0 V entre sus extremos»; el resuelto deduce el resto. |
| M9 | 13 (Datos) | idea 5, ejemplo 9 | Dato «Si la corriente entra por el borne positivo, la caída… se suma a la fem»: es el paso. | Datos: la fórmula de la pila y «I es la corriente que sale por el borne positivo»; el resuelto pone −2 A. |
| M10 | 8 (dibujo) | idea 4, ejemplo 14 | «Un voltímetro en serie»: el esquema dibuja un amperímetro (círculo con A). | La pieza dibuja un medidor V en serie (`tipo: 'V'`); el ejemplo lo usa. |

### Baja

| # | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- |
| B1 | idea 6 «Ahora tú» (hervidor) e idea 2 (mA) | «unos 0,1 s» por 0,0836 s; «unos 0,017 Ω» por 0,01667 Ω: más del 2 % de su valor. | Tres decimales para tiempos menores de 1 s y cuatro para resistencias menores de 0,1 Ω. |
| B2 | ideas 4 y 5, generados | «Adentro se pierden 1 V», «y salen 1 A por un tercero», «los 1 A salen». | Concordancia con 1. |
| B3 | toda la unidad, generados | «2 000 W» en lo generado y «2000 W» en Lee, el glosario y los ejemplos. | `f` junta las cuatro cifras (desde cinco, con espacio). |
| B4 | idea 5, Mira paso 2 | «Aquí, 9 V contra 3 V» sin decir que es otro circuito. | «En otro circuito, 9 V empujan contra 3 V». |
| B5 | práctica, Dato de paralelo | «la resistencia equivalente R cumple 1/R = …»: en la teoría es R_eq. | No se tocó: la prueba de la plantilla prohíbe «_» en Datos y la letra queda dicha en la misma línea. |
| B6 | idea 6, ejemplo 12 | La plancha se dibuja como un foco («plancha (su resistencia)»). | No se tocó: la pieza no tiene plancha; dibujo de prueba, para Gerson. |
| B7 | idea 6, «En el mundo» y ejemplo 7 | La misma terma de 1500 W, 2 h y S/ 0,80 en los dos. | No se tocó (el mundo la lleva a 30 días). |
| B8 | regla de las ideas 3 y 4 | El «Vale si» trae una nota además de la condición («se miran las conexiones…», «si la pila se está cargando…»). | No se tocó: son condiciones de uso razonables. |

### El laboratorio y la Predice 3

La mesa «Focos en serie o en paralelo» deja ver que en paralelo las pilas entregan más (lo que pregunta la Predice 3).
El camino de la idea (Lee → Juega → Predice) no pasa por el laboratorio: el juego de la idea 3 solo conecta en serie, el
Lee dice que «hay otra manera… que el juego no muestra», y ningún juego de las ideas 1 y 2 tiene ramas. La pestaña
«Laboratorio» sí queda a un toque durante el juego, y la mesa abre en serie; como en las demás unidades, es exploración
libre (regla 3, excepción del 15 nov). Queda para Gerson si quiere esconder la mesa hasta la Predice 3.

## Lo que está bien y hay que copiar al molde

- Las 6 Predice con distractores de errores documentados (C2, C3, C1, C7, C10) y Datos que no regalan la respuesta.
- La linterna que se reconoce sin texto, y figuras con «?» donde va lo pedido.
- La prueba propia rehace las 90 respuestas y cada distractor de «Ahora tú» desde el enunciado.
- La práctica por idea con tres niveles reales y su papel.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `unos-lejos` | Una opción con «unos» queda a menos del 2 % del valor de su error (aquí, «unos 0,1 s» por 0,0836 s). | Sí: las opciones de «Ahora tú» traen `valor`. |
| `plural-uno` | Con 1 delante de una unidad, el verbo y el artículo en singular («sale 1 A», «se pierde 1 V»). | Sí, con una lista de verbos frecuentes. |
| `regla-presentada` | Cada letra de la ecuación de la regla aparece antes en Lee, Juega o Mira. | Sí, con la tabla de letras. |

## Correcciones (10 dic)

Todas las Medias y B1–B4, cada una con su prueba en `contenido/teoria/fisica/corriente-y-circuitos.test.js` (tres
pruebas nuevas: «nivel 3: las cinco alternativas…», «auditoría: J, n, R₀…» y «auditoría: «Ahora tú» con «unos»…»; la del
nicromo en la prueba de «Ahora tú» se cambió al valor de verdad). Con la versión anterior fallan 4 pruebas; con la nueva,
las 12 pasan.
- M1: Mira paso 6 de la idea 1 con J y n, y la ecuación `J = I/A · v_d = I/(n·e·A)`.
- M2: Mira paso 6 de la idea 2 nombra R₀, ΔT y α.
- M3: `casoOhm` tipo 1, `err[1] = 1,1 × 10⁻¹² · A / L` (ρ · A / L en m²), sin filtro de decimales; explicación «Con el área
  arriba y el largo abajo sale …».
- M4: 22 000 A. M5: «unos 282 °C» y «−20 °C».
- M6: «se pierde un voltaje: la corriente por la resistencia interna».
- M7: «alrededor de 0,15 Ω» y fuente de las hojas E91 de Energizer y Eveready (aproximado); kWh «menos de un sol, unos 70
  u 80 céntimos», fuente «aproximado, sin comprobar el vigente».
- M8, M9: Datos nuevos y resueltos ajustados.
- M10: `fis-electrico` dibuja `tipo: 'V'` (medidor con V, «un voltímetro» en el texto alternativo).
- B1–B4 como en la tabla. Mira pasos acortados a 35 palabras (el validador lo pide).
- Validador con `calidad: 2` y 200 semillas: 0 problemas. `rehacer.js`: 2400 casos, 0 fallas.
- Decidido por la sesión, Gerson revisa después: los valores aproximados de la pila AA y del kWh; el laboratorio sigue
  abierto antes de la Predice 3.
