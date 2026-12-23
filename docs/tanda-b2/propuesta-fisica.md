# Propuesta: fisica.fisica-moderna (tanda B2, 23 dic 2026)

Unidad rehecha en `contenido/teoria/fisica/fisica-moderna.js` (0.3.0). Sin `calidad: 2`: la marca espera la auditoría.
Los ids de ideas y las mesas del laboratorio (incluida la 3D `foto-3d`) no cambian. Cada idea tiene Lee, 15 ejemplos,
«Así se resuelve», «Ahora tú» y «En el mundo» con fuente. Práctica nueva: `plantillas/fisica-moderna-practica/`.

## Las seis ideas

| id | La idea, en una frase |
|---|---|
| `fotoelectrico` | La frecuencia decide si salen electrones y con cuánta energía; el brillo, solo cuántos. |
| `fotones` | La potencia de un haz es fotones por segundo por la energía de cada uno. |
| `cuerpo-negro` | Más caliente, el pico de la radiación está en una longitud de onda más corta. |
| `rayos-x-laser` | El fotón lleva la energía del salto: como máximo eV en el tubo, justo E₂ − E₁ en el láser. |
| `relatividad` | El tiempo propio es el menor y el largo propio el mayor; la energía en reposo es mc². |
| `incertidumbre` | El producto Δx·Δp tiene un mínimo, ħ/2, aunque el instrumento sea perfecto. |

## Constantes, letras y colores

hc = 1240 eV·nm (problemas con λ); h = 6,63 × 10⁻³⁴ J·s (con f); 1 eV = 1,6 × 10⁻¹⁹ J; c = 3 × 10⁸ m/s;
b = 2,9 × 10⁻³ m·K; ħ = 1,055 × 10⁻³⁴ J·s. El redondeo se escribe con ≈. Frecuencia en carmín, Kmáx en naranja, φ en
turquesa, N (número de fotones y brillo) y λmín en violeta. En relatividad cada reloj se describe desde un observador con
nombre: Nadia (en la nave) y Beto (en la estación).

## Misión y predicción

| Idea | Misión | Predicción |
|---|---|---|
| 1 | Con brillo 1, electrones de más de 2 eV | Luz roja diez veces más brillante sobre sodio |
| 2 | Más de 10¹⁶ fotones en 1 s | Láser rojo y azul de la misma potencia: cuál emite más fotones |
| 3 | Pico visible por debajo de 500 nm | En qué zona cae el pico de un cuerpo a 1000 K |
| 4 | Borde del espectro por debajo de 30 pm | Qué hace un fotón al pasar junto a un átomo excitado |
| 5 | Que 1 s de Nadia dure más de 2 s para Beto | Qué nota Nadia en su propio reloj |
| 6 | Δv mínima de más de 200 km/s | Electrón o pelota con el mismo Δx |

## Práctica

Tres tipos por idea (niveles 1 a 3): Kmáx, λ umbral y potencial de frenado; energía de un fotón, fotones por segundo y
razón de fotones; pico, temperatura y energía del fotón del pico; λmín, salto del láser y voltaje; dilatación,
contracción y rapidez desde γ; Δp, Δv y Δx mínimos. 18 casos calculados a mano y 8 problemas de papel.
`plantillas/fisica-moderna` queda con «rehacer»; `plantillas/relatividad/papel.json` gana «datos» en sus 7 problemas.
La prueba del curso gana un par en la reserva (`fm-01`, dilatación del tiempo).

## «En el mundo»: fuentes

| Idea | Dato | URL | Frase que lo respalda | Abierta |
|---|---|---|---|---|
| 1 | El ultravioleta del Sol carga el polvo lunar del lado de día (Apollo 17 y Luna 24, NASA) | https://ntrs.nasa.gov/citations/20070014798 | «The dominant charging process on the dayside of the lunar surface is believed to be the UV radiation» (PDF del mismo registro) | sí |
| 2 | El ojo detecta un solo fotón (Viena y Nueva York, 2016) | https://pmc.ncbi.nlm.nih.gov/articles/PMC4960318 | «humans can detect a single-photon incident on the cornea with a probability significantly above chance» | sí |
| 3 | La radiación del cielo sigue una curva de cuerpo negro a 2,725 K (COBE) | https://asd.gsfc.nasa.gov/archive/arcade/cmb_intensity.html | «FIRAS determined the CMB temperature to be 2.725 +/- 0.001 K» | sí |
| 4 | Video de un gato enviado por láser desde la sonda Psyche, a unos 31 millones de km | https://www.jpl.nasa.gov/nasa-streams-historic-video-from-deep-space/ | «was streamed from nearly 19 million miles away via laser» | sí |
| 5 | En el anillo de muones del CERN la vida pasó de 2,2 µs a unos 64 µs | https://cerncourier.com/a/frank-krienen-a-talent-for-ingenious-invention/ | «the muon lifetime in the ring (lengthened by relativistic time dilation) was to be only 64 μs» | sí |
| 5 | Vida del muón en reposo | https://cerncourier.com/a/muon-ring-could-act-as-a-neutrino-factory/ | «At rest, a muon lives on average for approximately 2.2 µs» | sí |
| 6 | LIGO «aprieta» la luz y espera cerca de 60 % más detecciones | https://www.ligo.caltech.edu/news/ligo20231023 | «are expected to detect about 60 percent more mergers than before» | sí |

No hay dato peruano: no se encontró una fuente peruana que sostenga un hecho de estas seis ideas.

## Decisiones tomadas (Gerson revisa después)

1. Siguen las seis ideas. No se agregan radiactividad ni ondas de materia, aunque el temario de San Marcos las menciona:
   pedirían otra idea y otra mesa.
2. Se suman el potencial de frenado (idea 1) y la energía relativista (idea 5) porque San Marcos las pregunta.
3. La mesa 3D y el motor siguen usando h/e = 4,14375 × 10⁻¹⁵ eV·s; en la teoría se escribe 4,14 × 10⁻¹⁵ con ≈.
4. No cambia la pregunta de ninguna predicción (solo se reescribieron con nombres en la idea 5): no hay bloque en
   `nucleo/avance.js`.
5. Las figuras de «Así se resuelve» y «Ahora tú» no traen la curva cuando de ella se podría leer la respuesta.
