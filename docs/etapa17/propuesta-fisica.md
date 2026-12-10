# Propuesta de ideas: Campo y fuerza magnética

Unidad: `fisica.magnetismo`. Curso: Física. Etapa 17. Fecha: 10 de diciembre de 2026. Método delegado
(`docs/metodo/unidad/etapa-delegada.md` y `lecciones-e10-e11.md`): Gerson delegó el criterio y revisa después.

No hay CONFLICTO CRÍTICO con lo publicado ni con una decisión escrita de Gerson. Un aviso que no llega a conflicto: las
dos unidades que la ficha pide antes en la rama, `fisica.electrostatica` y `fisica.corriente-y-circuitos`, todavía no
tienen `calidad: 2`. Esta unidad no espera nada de ellas: lo que usa (carga con signo, corriente en amperios, F = q · E)
vuelve a ir dicho en «Lee» y en Datos.

## 0. Diagnóstico y alcance

La unidad publicada (versión 0.1.0, 14 nov, sin `calidad: 2`) tiene cinco ideas: `oersted`, `espira-solenoide`,
`fuerza-carga`, `fuerza-cable` y `cables-paralelos`. Todas sus figuras son vistas de arriba hechas con `fis-lienzo`
(círculos, flechas y cruces): ninguna primera pantalla tiene un objeto. Le falta casi todo el contrato: sin misión,
leyenda, ejemplos, «En el mundo», `datos`, `letras` ni glosario con `simple`. Cosas que se arrastran: la fuerza F verde
junto a la velocidad v naranja y a la corriente I carmín (el par que el molde §5b prohíbe); la regla de la mano derecha
con dos gestos distintos sin decir cuál es cuál; «r» para la distancia al cable y también para el radio del giro; la
Predice de `oersted` se respondía con el giro en grados que el juego ya mostraba; no había idea para el imán ni para la
carga que gira, que es lo que más pregunta San Marcos.

**Qué preguntan.** San Marcos, 2019-I a 2027-I (`docs/datos/admision-unmsm.csv`): 14 preguntas de la unidad. Cuatro son
del campo de cables rectos (punto donde el campo se anula, campos perpendiculares, corriente desconocida), una de la
espira, seis de la carga en el campo (radio, periodo dos veces, hélice, deuterón acelerado, selector de velocidades),
dos de la fuerza sobre una carga (componente paralela; carga junto a un hilo) y una de la barra con corriente sobre
rieles. La UNI (semana 17; solucionario 2019-2) pide el radio de giro y el campo mínimo que sostiene un alambre.

**Investigación de ChatGPT** (`docs/investigacion/etapas-17-20/fisica.magnetismo.md`, por verificar). Se toma: el orden
«fuente → campo → fuerza» (imán, cable, bobina, carga, giro, conductor), separar siempre la fuente del campo y el objeto
que recibe la fuerza, las seis reservas para Predice (con dos cambios, abajo), los polos escritos con palabras para no
chocar con N vueltas, R para el radio de la espira y r para el radio del giro, el aviso de T (periodo) contra T
(tesla), μ₀ con «≈», la longitud activa L, y los tres datos del mundo (Huancayo, el resonador de 1,5 T, la escala de
teslas). Se descarta: el producto vectorial con î, ĵ, k̂ y sus componentes (ni la UNI ni San Marcos lo piden en la
muestra, y pide una herramienta que la rama no enseñó); el momento sobre una bobina τ = NIAB sen α (no cabe en seis
ideas y no salió en la muestra; queda para una ampliación); el campo en el eje de una bobina a distancia z; el hierro y
la permeabilidad efectiva; F_B con subíndice (aquí toda F es magnética, salvo la eléctrica del selector, que va con su
nombre); la Predice «retirar la brújula» de la idea 1 (su error es hipótesis; se cambia por partir el imán, cuyo error
está documentado: los polos como cargas, EL9). Sus códigos M-* son de segunda mano: se usan MG1 a MG6 y EL9 del informe
del repo (`docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md`: Singh 2008, Scaife y Heckler 2011, Maloney
2001) y los demás (MG-*) son hipótesis de diseño.

**Alcance.** Seis ideas. Se conservan cuatro ids (`oersted`, `espira-solenoide`, `fuerza-carga`, `fuerza-cable`), los
cuatro con otra Predice; entran `iman-brujula` y `orbita`; `cables-paralelos` se va (pasa a ser la Predice, el «Mira» y
un tercio de la práctica de `fuerza-cable`). Faraday, Lenz y el flujo son de la unidad siguiente y no se tocan.

## 1. Ideas en orden

| # | id | Título | Aprendizaje |
| --- | --- | --- | --- |
| 1 | `iman-brujula` | El imán y su campo | Un imán tiene dos polos que no se separan; alrededor hay un campo B⃗ que la brújula señala; dos campos en un punto se suman como vectores. |
| 2 | `oersted` | Campo de un cable recto | Una corriente crea un campo que rodea al cable: B = μ₀ · I / (2π · d); su sentido lo da la mano derecha. |
| 3 | `espira-solenoide` | Espira y solenoide | En el centro de una espira B = μ₀ · I / (2R); dentro de un solenoide largo B = μ₀ · n · I: mandan las vueltas por metro. |
| 4 | `fuerza-carga` | Fuerza sobre una carga | El campo empuja de costado a la carga que lo cruza: F = \|q\| · v · B · sen θ; si va a lo largo del campo, no hay fuerza. |
| 5 | `orbita` | Carga que gira en el campo | La fuerza magnética curva sin cambiar la rapidez: r = m · v / (\|q\| · B) y T = 2π · m / (\|q\| · B), que no depende de v. |
| 6 | `fuerza-cable` | Fuerza sobre un cable | Un cable con corriente en un campo recibe F = I · L · B · sen θ; dos cables paralelos se atraen si sus corrientes van igual. |

`requiere` sigue en `fisica.corriente-y-circuitos` y `fisica.movimiento-circular`. Ninguna idea usa algo posterior: la 2
usa el campo y la suma de la 1; la 3 usa μ₀ y la mano derecha de la 2; la 4 usa B; la 5 usa la fuerza de la 4 y la
aceleración centrípeta de Movimiento circular (dicha otra vez en Datos); la 6 usa la palma de la 4 y el campo del cable
de la 2.

## 2. Primera pantalla y objeto

Pieza nueva `fis-iman` (`nucleo/kit/piezas/fis-iman.js`), dibujos de prueba (`data-prueba`), con su prueba numérica de
encuadre y de rótulos. La pieza no calcula física: dibuja lo que le dan; los números salen del motor
`plantillas/magnetismo/motor.js` (regla 1), que ya tenía sus casos verificados.

| Idea | Objeto de «Lee» 1 y del juego |
| --- | --- |
| 1 | Un imán de barra sobre la mesa, con sus mitades «norte» y «sur», y una brújula que se mueve a su alrededor. |
| 2 | Un cable que atraviesa un cartón, con una brújula encima; después, la misma mesa vista desde arriba. |
| 3 | Un carrete de alambre (solenoide) con un sensor de campo en el centro. |
| 4 | El tubo de un televisor antiguo visto de costado: el haz de electrones cruza la zona del campo y pinta la pantalla. |
| 5 | Una ampolla de vidrio de laboratorio entre dos bobinas: el haz de electrones cierra un círculo. |
| 6 | Un alambre colgado de dos hilos entre los polos de un imán, con su pila. |

## 3. Misiones

| Idea | Controles | Misión (el motor la comprueba) |
| --- | --- | --- |
| 1 | posición de la brújula (dos controles) | Pon la brújula donde su punta marcada apunte justo hacia la izquierda. |
| 2 | corriente I y distancia d | Logra que el campo del cable valga 20 μT con 4 A. |
| 3 | corriente I y número de vueltas N (largo fijo) | Logra un campo de unos 5 mT con 2 A o menos. |
| 4 | módulo de B y si entra o sale | Haz que el haz llegue a la marca de arriba de la pantalla. |
| 5 | módulo de B y si entra o sale | Cierra el círculo hasta que su radio mida 2,5 cm. |
| 6 | corriente I y su sentido | Haz que la fuerza magnética sostenga justo el peso del alambre. |

## 4. Predicciones y errores

| Idea | Predice | Correcta | Distractores (código) |
| --- | --- | --- | --- |
| 1 | Se parte el imán por la mitad. ¿Qué polos tiene cada pedazo? | cada uno, norte y sur | uno solo norte y el otro solo sur (EL9, documentado: polos como cargas); ya no son imanes (MG-ROTO); uno queda imán y el otro no (MG-DUENO), hipótesis |
| 2 | Sin mover la brújula ni cambiar los 4 A, se invierte la corriente. ¿Qué pasa con el campo del cable ahí? | mide lo mismo y apunta al revés | no cambia (MG-LUGAR); apunta a lo largo del cable (MG-PULGAR); se anula con el de antes (MG-HIST), hipótesis |
| 3 | Las mismas 200 vueltas se aprietan de 20 cm a 10 cm, con la misma corriente. ¿Qué pasa con el campo en el centro? | se duplica | no cambia (MG-TOTAL); baja a la mitad (MG-DENS); se cuadruplica (MG-CUAD), hipótesis |
| 4 | Se gira el campo hasta que apunta hacia donde avanza el haz. ¿Qué le pasa al haz? | sigue derecho, sin fuerza | se acelera a lo largo del campo (MG2, documentado); se desvía igual que antes (MG-HAY); se desvía al otro lado (MG-MANO) |
| 5 | Se duplica la rapidez del haz, con el mismo campo. ¿Cómo es la nueva vuelta? | doble radio, mismo tiempo | radio menor (MG-INV); mismo radio, mitad de tiempo (MG-CARRIL); doble radio, doble tiempo (MG-TPROP), hipótesis |
| 6 | Dos cables paralelos con corrientes iguales y de sentidos opuestos. ¿Qué hacen? | se alejan | se acercan (MG4, documentado); nada, se cancelan (MG5, documentado en su forma de campo); se deslizan a lo largo (MG2) |

El juego de cada idea no muestra lo que su Predice pregunta: en la 1 el imán nunca se parte; en la 2 la corriente no se
invierte; en la 3 el largo del carrete no cambia; en la 4 el campo solo entra o sale de la pantalla; en la 5 la rapidez
es fija; en la 6 hay un solo cable.

## 5. Letras, convenciones y colores

**Una sola cámara.** Todas las vistas planas dicen desde dónde se mira. ⊙ es una flecha que sale de la pantalla hacia el
lector y ⊗ una que entra; se presentan en «Lee» de la idea 2 con la punta y las plumas de una flecha.

**Una sola mano.** La mano derecha se usa de dos maneras y en las dos el pulgar es la corriente:
- *rodear* (ideas 2, 3 y 6): pulgar con la corriente; los dedos, al cerrarse, dan el giro del campo. En la espira y el
  solenoide se aplica a un tramo de la vuelta; no se estrena un tercer gesto;
- *palma* (ideas 4, 5 y 6): pulgar con la velocidad de una carga positiva (o con la corriente), los demás dedos estirados
  con el campo, y la palma empuja: hacia donde mira va la fuerza. Carga negativa: al revés.
Los sentidos de todas las figuras salen de `fuerzaCarga` y `fuerzaConductorVector` del motor, no de la mano del autor.

| Letra | Significado | Aviso |
| --- | --- | --- |
| B⃗, B | campo magnético y su módulo, en teslas (T) | |
| I, I₁, I₂ | corriente, en amperios (A) | |
| d | distancia al cable recto, o entre dos cables paralelos | siempre la más corta |
| R | radio de una espira | aquí no es resistencia |
| r | radio del giro de una carga | distinto de R |
| N | número de vueltas | los polos se escriben «norte» y «sur» |
| n | vueltas por metro, N / ℓ | |
| ℓ | largo del solenoide | no es el largo del alambre |
| L | largo del tramo de cable dentro del campo | |
| q, \|q\| | carga con su signo; su valor sin signo | |
| v⃗, v | velocidad y rapidez | |
| F⃗, F | fuerza magnética y su módulo | |
| m, g | masa; gravedad (10 m/s²) | |
| T | periodo del giro, en segundos | junto a un número, T es tesla: se avisa en la idea 5 |
| f | frecuencia del giro | |
| θ | ángulo entre la velocidad (o el cable) y el campo | |
| E | campo eléctrico (solo en el selector de velocidades) | |
| μ₀ | permeabilidad del vacío, ≈ 4π × 10⁻⁷ T·m/A | con «≈»: desde 2019 se mide |

**Colores** (un color por magnitud; prueba en `magnetismo.test.js`): B turquesa (`c-i`), como en Inducción; v naranja
(`c-o`), como en toda la cinemática; F carmín (`c-h`), como en Gravitación. I, q, m, d, R, r, L, N, n, T, θ y E en
tinta (la respuesta en tinta va en negrita). Sin verde: F va junto a v y el verde no puede ir junto al naranja ni al
carmín. Sin violeta: ninguna magnitud es «lo que se pide» casi siempre.

## 6. Ejemplos y práctica

15 ejemplos por idea (5 + 5 + 5), con alternativas A–E en el nivel 3 y la letra correcta repartida (18 por letra en
toda la unidad no hace falta: basta 6 por letra en los 30 de nivel 3). Cuentas rehechas aparte, sin el código de la
unidad, en `magnetismo.test.js`.

Práctica: plantilla nueva `fis-magnetismo` (formato predicciones, `TIPOS_POR_IDEA`, tres tipos por idea, 18 casos
verificados aparte, papel de 10 problemas con Datos). Usa el motor `plantillas/magnetismo/motor.js`. Las dos plantillas
de antes siguen en la ficha: `magnetismo` (escena) pasa a «Más mesas del tema» con `"rehacer": true`; `carga-en-campo`
(generador) se queda como práctica extra de la idea 5, con Datos en su papel.

Prueba del curso: `mg-01` (campo entre dos cables con corrientes del mismo sentido, donde los campos se restan) y
`mg-02` (periodo de una carga, que no depende de la rapidez) van a la reserva; `fis-12` sigue como está.

## 7. Datos del mundo («En el mundo», teoría 4k)

| Idea | Hecho | Fuente | Estado |
| --- | --- | --- | --- |
| 1 | En Huancayo se registra el campo de la Tierra desde 1922, casi sobre el ecuador magnético. | Rosales y otros, «93 years of geomagnetic data acquisition at the Huancayo Observatory» (repositorio del IGP); Andina, 2021 | visto en el buscador (resumen del artículo y nota); la página del IGP no abrió |
| 2 | Bajo una línea de alta tensión, el campo es de unos 20 μT: menos que el de la Tierra. | OMS, «Radiation and health: exposure» (unos 20 μT bajo las líneas); NOAA NCEI, preguntas frecuentes de geomagnetismo (25 000 a 65 000 nT) | visto en el buscador |
| 3 | El imán de un resonador de hospital es un solenoide de 1,5 teslas. | Andina y Minsa: resonadores de 1,5 teslas en los hospitales Cayetano Heredia y María Auxiliadora | la nota de gob.pe que cita ChatGPT no abrió; va sin nombre de modelo ni fecha |
| 4 | Llegan menos rayos cósmicos cerca del ecuador magnético: el campo de la Tierra los desvía. | A. H. Compton, «A Geographic Study of Cosmic Rays», Physical Review 43, 387 (1933) | resumen visto en el buscador |
| 5 | Las auroras se ven cerca de los polos y no en el Perú. | NOAA, Space Weather Prediction Center, «Aurora» | visto en el buscador |
| 6 | El parlante: una bobina con corriente en el campo de un imán mueve el cono. | Encyclopaedia Britannica, «electromagnetic speaker» | visto en el buscador |

La red de esta sesión no dejó abrir `gob.pe`, `igp.gob.pe`, `who.int` ni `noaa.gov`: los seis hechos se comprobaron con
el buscador (título y resumen de la fuente) y se escribieron sin los detalles que no se pudieron leer. Queda para el
cierre abrir cada página.

## 8. Orden con otras unidades

Antes: Corriente y circuitos (la corriente y el amperio) y Movimiento circular (aceleración centrípeta, periodo).
Después: Inducción electromagnética, que usa B⃗ turquesa y la mano derecha de aquí, y estrena el flujo, Faraday y Lenz.
Esta unidad no menciona el flujo ni la corriente inducida; el parlante de la idea 6 se explica solo con la fuerza.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas: entran `iman-brujula` y `orbita`; se va `cables-paralelos`.** El imán y el campo no tenían idea, y la
   carga que gira es lo que más pregunta San Marcos. Los cables paralelos son una aplicación de las ideas 2 y 6: pasan a
   ser la Predice y un tercio de la práctica de `fuerza-cable`. Descartado: siete ideas, y dejar el giro dentro de
   `fuerza-carga`.
2. **Una sola regla de la mano, con el pulgar siempre en la corriente** (rodear y palma). Es la de las academias del
   Perú para la fuerza («palma de la mano derecha») y no pide el producto vectorial. Descartado: girar los dedos de v⃗
   hacia B⃗ (pide ver un ángulo en el espacio) y un gesto aparte para la espira.
3. **Colores: B turquesa, v naranja, F carmín; I en tinta.** Así coincide con Inducción (B, v, I) y con Gravitación (F).
   Descartado: I carmín como en la unidad vieja y en Circuitos (obligaba a F verde junto a v naranja) e I violeta (el
   violeta se lee como «lo que se pide»).
4. **Predice de la idea 1: partir el imán**, no «retirar la brújula» que propone la investigación. El error de partir
   está documentado (EL9, Singh 2008); el de la brújula es hipótesis y casi nadie lo elige.
5. **El campo de la Tierra queda fuera de los juegos de las ideas 2 y 3**, dicho en la consigna («aquí solo contamos el
   campo del cable»). Entra en los ejemplos de la idea 1 (la brújula entre el imán y la Tierra) y en «En el mundo».
   Descartado: la aguja que suma los dos campos en el juego, como en la unidad vieja (el giro en grados tapaba la
   relación B ∝ I / d).
6. **ℓ para el largo del solenoide y L para el tramo de cable**; R para el radio de la espira y r para el del giro.
   Descartado: L para los dos largos, como en algunos libros.
7. **El electrón de los juegos usa m ≈ 9,1 × 10⁻³¹ kg y |q| = 1,6 × 10⁻¹⁹ C**; en los ejercicios, la masa y la carga
   van siempre en Datos y son de partículas con números redondos («un ion de 3,2 × 10⁻²⁶ kg»). Descartado: el protón de
   1,6 × 10⁻²⁷ kg del motor viejo como si fuera el valor real.
8. **Fuera de la unidad**: momento sobre una bobina, producto vectorial en componentes, campo en el eje de una bobina,
   núcleo de hierro. La hélice y el selector de velocidades entran solo como ejemplos de nivel 3 y un tipo de práctica,
   con sus relaciones en Datos.
9. **Avance**: bloque en `REHECHAS_E6` con las marcas `prediccionMG` y `estudiadaMG`: cambian las cuatro Predice que
   conservan id; quien terminó las cinco de antes conserva «Ya la estudié» y las dos nuevas le quedan por hacer.
10. **La mesa 3D «La mano derecha en 3D»** del laboratorio se conserva tal cual (usa el motor y `nucleo/fisica3d.js`);
    las otras tres mesas de `fis-lienzo` se reemplazan por dos mesas con los objetos nuevos.

11. **«tesla» en el glosario, en lugar de «microtesla»** (retoma). Un solo término con sus formas (militesla, microtesla):
    Inducción electromagnética manda a ver «tesla» desde «weber» y el catálogo avisaba que no existía. Descartado: sumar
    «tesla» como término aparte (la idea 1 ya estrena cuatro y el validador permite hasta cuatro).
12. **La práctica `fis-magnetismo` calcula con sus propias fórmulas y no carga el motor** de `plantillas/magnetismo/`
    (la app solo baja el archivo del generador, como en `fis-gravitacion`); el oráculo de su prueba las rehace aparte.
    Son 18 tipos (tres por idea), papel de 8 problemas. Se descartó un tipo de selector de velocidades (sus errores
    salían fuera de escala); queda en los ejemplos de nivel 3.
13. **Figuras**: la zona de campo de `fis-iman` acepta `huecos` (marcas que no se dibujan donde va un rótulo o una carga);
    un cable a más de 6 cm y dos cables a menos de 5 cm se dibujan fuera de escala, con el aviso «el dibujo no está a
    escala». La brújula del juego de la idea 1 es más grande (17 px de radio).
14. **Ítems `mg-01` y `mg-02`** van a la reserva con la plantilla `magnetismo` (su motor los verifica): campo en el punto
    medio de dos corrientes del mismo sentido, y el período que no cambia con la rapidez. Cinco códigos nuevos en el
    diccionario, todos hipótesis.
15. **Papel de `carga-en-campo`**: cada problema trae ahora sus Datos (campo `datos`), sin tocar el resto del papel.

## Estado al parar (WIP, 10 dic 2026, 20:55 UTC)

Fases 1 a 5 terminadas; falta el cierre (auditor y lector en frío). **Lista para integrar.**

- **Teoría:** validador simulado con `calidad: 2` en 0 (400 semillas); `teoria.test.js` en verde; `ecuaciones-ancho` sin
  hallazgos (tres barridos que se completan entre sí; ninguno pudo abrir todas las pantallas por la carga de la máquina).
  Todas las figuras miradas en hojas propias (`fis-iman`, 300+ figuras) y en la app.
- **Pruebas nuevas:** `contenido/teoria/fisica/magnetismo.test.js`, `nucleo/kit/piezas/fis-iman.test.js`,
  `plantillas/fis-magnetismo/generador.test.js`; bloque `MG` en `nucleo/avance.test.js`; `mg-01`/`mg-02` en la reserva.
- **Práctica:** `plantillas/fis-magnetismo/` (18 tipos, 18 casos, papel de 8); `"rehacer": true` en `magnetismo`; Datos
  en el papel de `carga-en-campo`; ficha del catálogo con las tres plantillas.
- **Para Gerson:** «En el mundo» sigue sin fuente primaria abierta (§7); el ícono no se tocó (pasa `icono-respuesta`).

## Decisiones para Gerson (cierre del auditor, 10 dic)

Tomadas por la sesión con la opción recomendada; Gerson revisa después. Detalle en `rutinas/auditoria/fisica.magnetismo.md`.

1. **La idea del cable ya no nombra la espira** (orden): el distractor «usa la fórmula de la espira» de los ejemplos 14 y
   15 y de «Ahora tú» se cambió por «divide entre la distancia al cuadrado». En la práctica `fis-magnetismo` queda el
   error MG-ESPIRA en los tipos del cable (cambiarlo mueve `casos.json`); menor.
2. **«En el mundo» con su alcance:** Huancayo cita a J. K. Ishitsuka (2015); las líneas de alta tensión «pueden llegar a
   unos 20 μT»; el resonador va sin nombre de hospital (las notas sobre el del Cayetano Heredia se contradicen). Ninguna
   fuente primaria se pudo abrir desde la sesión (who.int, igp.gob.pe, sungeosphere.org y noaa.gov no resuelven).
3. **Se quedan, para mirar:** la gotita de miligramos con microculombios (idea 4, ejemplo 14 y práctica «gota»), clásico
   de academia pero imposible; dos mesas de laboratorio en lugar de tres.
4. **Lector en frío:** «arriba» con un solo sentido (lo vertical es «hacia el techo»; en una vista desde arriba, «el
   borde de arriba de la pantalla»); las respuestas con π de «Ahora tú» siguen con π en las opciones y su solución da
   el decimal; la pila de `fis-iman` acepta `mas: 'der'`.
