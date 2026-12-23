# Propuesta: Ondas electromagnéticas (fisica.ondas-electromagneticas)

Tanda B3, 23 dic 2026. Rehace la unidad 0.2.0 contra el contrato «se entiende sin profesor». Sale como 0.3.0, sin `calidad: 2` hasta que alguien que no la hizo la audite.

## Qué se pregunta

- UNI, semana 18: E y B, orientación con el avance, intensidad a partir de la amplitud.
- San Marcos, tema 17: longitud de onda de una señal desde su frecuencia (el error frecuente es de prefijos), onda y tiempo en un medio de mayor índice, índice a partir de una rapidez medida.
- Errores con respaldo parcial en `docs/investigacion/ondas-electromagneticas-ideas-erroneas.md`: la radio como sonido (OE1), cada onda con su rapidez (OE2), v = λf mal leída (OE3). Los demás códigos son hipótesis.

## Letras y colores

E naranja (c-o), B turquesa (c-i), λ verde (c-d), f carmín (c-h), como en Magnetismo y Ondas mecánicas. En tinta: c, v, n, d, t, T, I.

## Las cuatro ideas

| Idea (id) | Misión de Juega | Predice | Qué se practica |
| --- | --- | --- | --- |
| E y B, juntos y cruzados (`campos-cruzados`) | La onda más larga con el campo magnético más débil | ¿Llega la radio a un satélite si casi no hay aire? (la de antes) | E₀ = c·B₀, valor en un punto, mano derecha, seno, intensidad |
| Cuánto tarda una señal en llegar (`todas-a-c`) | Rayos X que lleguen en menos de 0,1 s | Una estrella lanza rayos X intensos y radio débil: ¿cuál llega primero? (nueva) | t = d/c, eco, relámpago y trueno, año luz |
| El espectro es una regla (`espectro`) | Una onda de más de 10²⁰ ciclos por segundo | FM de 100 MHz: ¿cuánto mide su onda? (la de antes) | λ y f con prefijos, bandas, antena de media onda |
| La luz entra a otro medio (`cambio-de-medio`) | Que la onda mida menos de 200 nm dentro | Luz roja al agua: ¿qué se mantiene? (la de antes) | v = c/n, λ = λ₀/n, tiempo en fibra, de un medio a otro |

Cada idea trae Lee, Juega, Predice, Mira, regla con «Vale si», «En el mundo», «Así se resuelve», «Ahora tú» y 15 ejemplos. Los cinco últimos ejemplos de cada idea son de examen, con alternativas.

## Práctica

`plantillas/ondas-electromagneticas-practica/`: doce tipos, tres por idea.

- Campos: `campo-b`, `campo-e`, `en-un-punto`.
- Rapidez: `viaje`, `eco`, `dos-ecos`.
- Espectro: `lambda-de-f`, `antena`, `cuantas-ondas`.
- Medio: `lambda-medio`, `tiempo-medio`, `entre-medios`.

Papel de ocho problemas. `casos.json` está calculado a mano.

## «En el mundo»: fuentes abiertas el 23 dic 2026

1. **Jicamarca, 18 432 dipolos en cruz.**
   - https://www.igp.gob.pe/observatorios/radio-observatorio-jicamarca/wp-content/uploads/2022/02/antennas_and_transmitters_r._yanque.pdf
     «64 cross-polarized module (x or down, and y or up), arranged in four quarters. Each module consist of 12x12 half-wavelength dipoles (18432!)».
   - https://www.igp.gob.pe/observatorios/radio-observatorio-jicamarca/
     «Para el estudio y monitoreo de los fenómenos que ocurren en la ionósfera y alta atmósfera en la región ecuatorial contamos con el radar ionosférico de Jicamarca».
2. **Voyager 1 a un día luz.** https://www.jpl.nasa.gov/news/nasas-voyager-1-makes-history-reaching-one-light-day-from-earth/
   - «The spacecraft achieved the milestone at 2:16 a.m. PST (5:16 a.m. EST) Nov. 18.»
   - «A light-day is the distance light travels in 24 hours, equaling about 16.1 billion miles (25.9 billion kilometers).»
   - «signals now take 24 hours to reach the spacecraft and 24 hours to reach us.»
3. **Ozono y ultravioleta.**
   - https://www.gob.pe/9416-conocer-el-pronostico-del-indice-de-radiacion-solar-ultravioleta-uv
     «Encuentra los índices de la radiación solar ultravioleta (IUV) máximo, en 195 capitales de provincias del Perú».
   - https://www.cdc.gov/radiation-health/data-research/facts-stats/ultraviolet-radiation.html
     UVA 315–400 nm, «Not absorbed by the ozone layer»; UVB 280–315 nm, «Mostly absorbed by the ozone layer, but some does reach the Earth's surface»; UVC 100–280 nm, «Completely absorbed by the ozone layer and atmosphere».
   - https://www.who.int/news-room/fact-sheets/detail/ultraviolet-radiation
     «UVR levels increase with altitude as the air is thinner and less UVR is absorbed.»
4. **Red dorsal de fibra óptica.**
   - https://andina.pe/ingles/noticia-pronatel-asumio-operacion-y-mantenimiento-red-dorsal-nacional-fibra-optica-877100.aspx
     «La RDNFO, que une 22 capitales de región y 180 capitales de provincia del país».
   - https://www.corning.com/media/worldwide/coc/documents/Fiber/product-information-sheets/PI-1424-AEN.pdf
     «Effective Group Index of Refraction (neff) 1310 nm: 1.4676; 1550 nm: 1.4682».

No abrieron, y por eso no se citan: tres boletines en PDF del Senamhi, la página de preguntas de la OMS y el informe de la red dorsal del Congreso. No se dice cuántos kilómetros mide la red.

## Decisiones tomadas (Gerson revisa después)

1. **Se quedan cuatro ideas.** c = λf con prefijos vive en `espectro`, que ya la usaba; una quinta idea repetiría su juego.
2. **La Predice de `todas-a-c` cambia.** El juego ya mostraba rayos X y radio llegando juntos a la Luna. La nueva pasa a otra distancia y a otra intensidad. Quien la había respondido la vuelve a ver una vez (`prediccionOEM` en `nucleo/avance.js`); lo hecho se conserva.
3. **Dos títulos nuevos.** «Todas viajan a c» y «Al entrar, f se queda» decían la respuesta. En la lectura del último juego, «f igual» pasa a ser la rapidez dentro del medio.
4. **El glosario ya no responde la primera Predice.** «Onda electromagnética» y «vacío» decían que la luz lo cruza. Entran «en fase», «año luz» y «medio transparente».
5. **La intensidad va como ejemplo.** Son dos ejemplos de nivel 3 con la fórmula en Datos, porque una idea propia necesitaría su juego y la UNI pide aplicar la fórmula.
6. **E = hf no se enseña aquí.** Es de Física moderna; «más f, más energía» pasa a «sube la frecuencia» en la figura.
7. **Las mesas y sus controles no cambian.** Siguen las cinco, con los mismos ids y valores.
8. **Las escenas viejas pasan a «Más mesas del tema».** `ondas-electromagneticas` y `refraccion-snell` llevan `rehacer` solo para esta unidad, y cada problema de su papel dice de qué unidad es. Sus motores no se tocaron.
9. **La figura de la onda.** «avance» y «crestas juntas» bajan, porque la curva los tapaba. El campo magnético se describe «entre el fondo y quien mira», que es lo que se ve.
10. **En celular, los cuatro «Juega» muestran su primer control más abajo.** La misión ocupa ese sitio, igual que en Física moderna (0 de 6 en la primera pantalla). Es lo aceptado el 23 dic: la letra se lee y el control baja. Todos los juegos pasan el barrido; el laboratorio sale igual que en main.
