# Auditoría · fisica.fisica-moderna (23 dic 2026, agente que no la escribió)

**Veredicto: pasa a calidad 2 si se corrigen M1–M8.** No hallé errores de física ni de cuentas (graves: ninguna).

## Qué se revisó
- `texto.txt` y `ejemplos.txt` enteros: las 6 Predice, 6 «En el mundo», 90 ejemplos y 36 «Ahora tú» rehechos a mano (respuesta y cada distractor).
- Hojas de contacto: seis de celular en claro, oscuro (fotoeléctrico y relatividad), ancha en oscuro y laboratorio (cuatro vistas). No abrí `ancha-claro.jpg`.
- Práctica: 65 semillas rehechas a mano (todas bien), script propio sobre 3000 semillas (resultado al final) y `generador.test.js` en verde (6 pruebas).
- Las siete páginas de fuentes abiertas con curl y comparadas dato por dato.
- Ids contra b18a2c3: las seis ideas y la mesa `foto-3d` se conservan.

## Medias
- **M1 · fotoeléctrico, «Ahora tú» de potencial de frenado.** Las explicaciones dan energías en voltios («4,96 V es toda la energía del fotón», «2,1 V es la función trabajo») y la solución termina en «K_máx ≈ 2,86 eV» sin llegar a V₀. Propuesto: «4,96 V frenaría a un electrón con toda la energía del fotón (4,96 eV); falta pagar φ.» · «2,1 V corresponde a la función trabajo (2,1 eV): lo que se paga, no lo que sobra.» · «7,06 V sale de sumar φ; el electrón la gasta para salir.» · paso final: «Cada eV se frena con un voltio: V₀ ≈ 2,86 V».
- **M2 · fotoeléctrico, Predice (`dibujo`, L179–191).** `dibujo` y `revelar` son idénticos (12 fotones, 0 electrones): el dibujo ya muestra la lámpara brillante sin electrones, o sea la respuesta, y el revelado no cambia nada. Propuesto: `dibujo` con `fotones: 3` (la lámpara débil del enunciado) y `revelar` con `fotones: 12` y la nota «no salen electrones».
- **M3 · fotoeléctrico, Juega.** La consigna dice «mira cuándo salen electrones», pero entre 6 y 12 × 10¹⁴ Hz siempre salen (f₀ ≈ 5,55). Propuesto: «Una lámpara ilumina una placa de sodio. La frecuencia de la luz sube y baja sola: mira cómo cambian las flechas de los electrones. Cambia el brillo.»
- **M4 · fotoeléctrico, Mira paso 3 y rótulo de la regla.** «f₀ ≈ 5,55 × 10¹⁴ Hz» sale de h = 6,63/1,6; con el h = 4,14 × 10⁻¹⁵ eV·s que da el paso 2 (y el ejemplo 8) el alumno obtiene 5,56. Propuesto: «≈ 5,6 × 10¹⁴ Hz» y rótulo `f(PHI / eV(1), 1)`. Además, los rótulos «f₀ = …» y «−φ = −2,3 eV» quedan cruzados por la recta (hojas 4-mira y 5-regla): separarlos.
- **M5 · relatividad, «En el mundo».** «unos 64 millonésimas» → «unas 64 millonésimas». La fuente cita como título una frase del artículo de los 2,2 µs y no nombra el que da los 64 µs, que además es valor de diseño («was to be only 64 μs»). Propuesto, párrafo: «…en un anillo magnético. Allí su vida media era de unas 64 millonésimas de segundo, unas 29 veces más, tal como predice la relatividad.» Fuente: «CERN Courier, «Frank Krienen: a talent for ingenious invention» (64 µs en el anillo) y «Muon ring could act as a neutrino factory» (2,2 µs en reposo).»
- **M6 · relatividad, regla.** «marcos inerciales» aparece por primera vez en el «Vale si» y no está en el glosario; «Un intervalo que no se mide en reposo» es confuso. Propuesto, texto: «Para quien ve moverse el reloj, el intervalo se alarga en el factor γ; una longitud en la dirección del viaje se acorta en γ. La energía cinética es la energía total menos la de reposo.» Condición: «los dos observadores se mueven uno respecto del otro en línea recta y con rapidez constante. Δt₀ separa dos sucesos que pasan en el mismo sitio para el reloj, y L₀ es el largo medido donde la regla está quieta.»
- **M7 · incertidumbre, «estado».** Se usa sin presentar en la regla, el «Vale si» y un distractor de la Predice. Propuesto, regla: «Principio de incertidumbre: no se puede preparar una partícula con posición y cantidad de movimiento tan definidas como uno quiera: el producto de sus dispersiones tiene un mínimo.» Condición: «Δx y Δp son las dispersiones de muchas partículas preparadas igual, no errores del instrumento.» Distractor: «Un mejor instrumento quita errores de medida. Este límite viene de la propia partícula.»
- **M8 · cuerpo negro, «Ahora tú» (semilla 3).** «El pico de la radiación de el Sol» → «del Sol» (contraer «de el» en la plantilla del enunciado).

## Menores
- m1 · rayos X, Juega: el arrastre `borde` va en `c-i` y λmín es `c-f` en leyenda y Mira → `color: 'c-f'`. Cuerpo negro: el arrastre `pico` va en `c-h` y λmáx en `c-i`.
- m2 · cuerpo negro: los rótulos «visible» y «λmáx = …» se tocan en Lee, Juega y regla; la lectura de Juega se corta después de «/».
- m3 · cuerpo negro, Predice, distractor UV: «mucho más caliente que el Sol» exagera (basta 7250 K) → «El ultravioleta sería el pico de algo más caliente que el Sol, a más de 7250 K.»
- m4 · ecuaciones dentro del párrafo de Lee (lección 1): fotoeléctrico tarjetas 1 y 2 («E = hf», «1 eV = 1,6 × 10⁻¹⁹ J»); incertidumbre tarjeta 2.
- m5 · «Vale si» con nota pegada: fotones («Con E en eV, se pasa a joules antes de dividir») e incertidumbre («Vale aunque el instrumento sea perfecto»).
- m6 · cifras: «315,87 m/s» (cinco cifras con datos de tres o cuatro) → «316 m/s»; «0,03 por segundo» → «0,031». Incertidumbre, ejemplo 14: título «Con 1 % de error» → «Con 1 % de dispersión».
- m7 · etiquetas de error que no corresponden (afectan la medición): cuerpo negro, mundo (`mitad` → CN-POR, `igual` → CN-UV); relatividad (`lento` y `suma` → RE-OPINION).
- m8 · incertidumbre, Predice `revelar`: el punto de la pelota va en color `i` (el de Δx) → tinta.
- m9 · práctica: «0 kV» como distractor del voltaje del tubo es increíble.
- m10 · laboratorio: «hf = 3,11 eV» lleva «=» y es redondeo (≈); «Kmáx 0,81» sin «=» ni unidad. En `claro-cel-laboratorio` la lámpara sale como disco plano sin cono (las otras tres vistas, bien): probablemente captura antes de cargar; confirmar.

## Fuentes de «En el mundo» (todas abren, 23 dic)
| Idea | Dato de la lección | Fuente | ¿Lo dice? |
|---|---|---|---|
| fotoeléctrico | UV carga el polvo lunar; granos de Apollo 17 y Luna 24 en balanza electrodinámica | ntrs.nasa.gov/citations/20070014798 | sí («dominant process») |
| fotones | el ojo nota un fotón, sobre el azar; Viena y Nueva York, 2016; dos momentos | pmc.ncbi.nlm.nih.gov/articles/PMC4960318 | sí (2AFC, «above chance») |
| cuerpo negro | COBE/FIRAS: 2,725 K, cuerpo negro | asd.gsfc.nasa.gov/archive/arcade/cmb_intensity.html | sí |
| rayos X y láser | Psyche, casi 31 millones de km (19 millones de millas), 15 s, Taters, 101 s | jpl.nasa.gov/nasa-streams-historic-video-from-deep-space | sí |
| relatividad | 64 µs en el anillo; 2,2 µs en reposo | cerncourier.com (Krienen; neutrino factory) | sí, pero 64 µs es valor de diseño y la cita está mal armada (M5) |
| incertidumbre | LIGO, brazos de 4 km, ~60 % más detecciones | ligo.caltech.edu/news/ligo20231023 | sí |

## No se revisó
`ancha-claro.jpg`; las mesas 2 a 8 del laboratorio (solo se vio la 1); los casos guardados contra b18a2c3 (solo ids de ideas y mesa); la animación de Juega en vivo; `papel.json`.

## Para Gerson
- Las Predice de fotoeléctrico y relatividad cambiaron de redacción (hf pasó a Datos; nave/Tierra → Nadia/Beto) con las mismas opciones y la misma respuesta: no puse bloque en `nucleo/avance.js` como necesario; decidir si cuenta como «otra Predice».
- El turquesa (`c-i`) va junto al naranja (`c-o`) en fotoeléctrico, relatividad e incertidumbre; no es el verde `c-d`, pero conviene confirmar que la regla «verde nunca junto a naranja» no lo alcanza.
- No hay dato peruano en «En el mundo» (la propuesta lo declara).

## Salida del script de práctica (3000 semillas, agrupadas por pregunta)
```
tipos ["¿Qué longitud le mide un observador en tierra?"]:148 ["¿Cuántos fotones emite cada segundo?"]:188 ["¿A qué rapidez se mueve?"]:145 ["¿Qué potencial de frenado detiene a los electrones más ráp:149 ["¿Cuál es la menor dispersión de su velocidad?"]:164 ["¿Cuántos joules trae cada fotón?"]:153 ["¿A qué temperatura está?"]:186 ["¿Cuál es la energía cinética máxima de los electrones?"]:152 ["¿Qué energía tiene un fotón de la longitud de onda de su p:149 ["¿Cuánto pasa para un observador en la Tierra?"]:176 ["¿Cuál es la mayor longitud de onda que le arranca el
fallas 0
```

## Correcciones (23 dic, las aplicó la sesión)
- M1 a M8 aplicadas. En la Predice de la lección 1, el dibujo muestra la lámpara débil (3 fotones) y la respuesta, la brillante con «no salen electrones». Los rótulos de f₀ y −φ quedaron separados de la recta.
- Menores hechas: m1, m3, m9 y el título de m6.
- Quedan: m2, m4, m5, m7 (etiquetas de error, afectan la medición), m8, m10 y las cifras de m6.
- No hubo lector en frío, por el tope de gasto. Los dibujos cambiados se miraron en tema claro; el resto en oscuro lo miró el auditor.
