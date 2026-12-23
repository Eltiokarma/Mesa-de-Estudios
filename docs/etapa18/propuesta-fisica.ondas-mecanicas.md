# Propuesta de ideas: Ondas mecánicas y sonido

Unidad: `fisica.ondas-mecanicas`. Curso: Física. Etapa 18, parte 2 (cuenta A). Fecha: 22 de diciembre de 2026. Método
delegado (`docs/metodo/unidad/etapa-delegada.md`, `lecciones-e10-e11.md`): Gerson delegó el criterio y revisa después.

No hay CONFLICTO CRÍTICO con lo publicado ni con una decisión escrita de Gerson. El laboratorio no se toca: las cuatro
mesas siguen con sus ids, y la mesa 3D «Cinco ondas» va primera (Mesa 4).

## 0. Diagnóstico y alcance

La unidad publicada (versión 0.2.0, 14 nov, sin `calidad: 2`) tiene cinco ideas: `la-cresta-avanza`, `funcion-de-onda`,
`rapidez-cuerda`, `ondas-estacionarias` e `intensidad-decibeles`. Todas sus figuras son gráficas de la pieza `ejes`: ninguna
primera pantalla tiene un objeto. Le falta casi todo el contrato: sin Lee, misión, leyenda, ejemplos, «En el mundo»,
«Así se resuelve», `datos`, `letras` ni glosario con `simple`. Lo que se arrastra: T es la tensión y también se habla de
período; la Predice de `la-cresta-avanza` se respondía mirando el juego (el punto P subía y bajaba en pantalla); `v = λf`
y la función de onda iban juntas en una idea, y el examen de San Marcos pregunta sobre todo lo primero.

**Qué preguntan.** San Marcos, 2019-I a 2027-I (`docs/datos/admision-unmsm.csv`): 15 preguntas de la unidad. Cuatro de
v = λf (olas, nota musical, ciclos por tiempo, la misma fuente con otra rapidez), dos de llegadas por dos medios (riel y
aire), una de transversal y longitudinal, una de la gráfica y–t, una de la función de onda (lo que avanza en un tiempo) y
**siete de decibeles e intensidad** (fuentes iguales, máximo de máquinas, dos parlantes, I desde β, potencia desde β a
cierta distancia con 4πr², distancia hasta el umbral). Trampas anotadas: λ/2 por λ, frecuencia por período, f que cambia
al cambiar de medio, sumar decibeles, πr² en vez de 4πr², 1/r en vez de 1/r². La UNI (sílabo CEPRE-UNI 2023-2; examen
2015-1 y 2020-1) pide además la función de onda con su sentido, la rapidez en una cuerda y la potencia que lleva.

**Investigación** (`docs/investigacion/etapa19/fisica.ondas-mecanicas.md`, ChatGPT, por verificar; y
`docs/investigacion/momento-gravitacion-ondas-ideas-erroneas.md`, códigos ON1–ON10 con respaldo). Se toma: el lazo de
color que sigue un pedazo de soga, la Predice del resorte con una espira marcada, la de dos medios, «foto y película»
para las gráficas, y los errores documentados (ON1 a ON10, Wittmann). No se toman: los tubos, el Doppler y las
pulsaciones (no los pregunta San Marcos y no caben en seis ideas: quedan para el laboratorio o una unidad aparte).

## 1. Ideas en orden

| # | id | Título | Aprendizaje |
| --- | --- | --- | --- |
| 1 | `la-cresta-avanza` | Qué viaja en una onda | La forma y la energía viajan; el medio oscila en su lugar. Transversal si oscila de costado; longitudinal si a lo largo. |
| 2 | `lambda-y-frecuencia` (nueva) | Longitud de onda y frecuencia | v = λ · f: la fuente fija f, el medio fija v y λ se acomoda; al cambiar de medio, f no cambia. |
| 3 | `funcion-de-onda` | Función de onda | En y = A · sen(kx − ωt), k = 2π/λ y ω = 2πf; v = ω/k; el signo dice el sentido; y–x es foto, y–t película. |
| 4 | `rapidez-cuerda` | Rapidez en una cuerda | v = √(F/μ): crece con la raíz de la tensión y baja con la raíz de la masa por metro; la mano no la cambia. |
| 5 | `ondas-estacionarias` | Ondas estacionarias | La onda se refleja en los extremos fijos y se superpone; solo caben medias ondas: L = n · λ/2, fₙ = n · v/(2L). |
| 6 | `intensidad-decibeles` | Intensidad y decibeles | I = P/(4πr²); β = 10 · log(I/I₀): por 10 suma 10 dB, por 2 unos 3 dB; se suman intensidades, no decibeles. |

`requiere` sigue en `fisica.oscilaciones` (amplitud, período, frecuencia, ω, la sombra del giro). Ninguna idea usa algo
posterior: la 2 usa la cresta y la rapidez de la 1; la 3, λ y f de la 2; la 4, la rapidez de la 1 y, en su nivel de
examen, la función de la 3; la 5 usa v = √(F/μ) de la 4 y v = λf de la 2; la 6 no usa nada de la 3 a la 5.

## 2. Primera pantalla y objeto

Pieza nueva `fis-cuerda` (dibujos de prueba, `data-prueba`), con prueba numérica de encuadre y rótulos:
1. Una soga de 4 m atada a un poste, agitada por la mano de una alumna, con un lazo turquesa amarrado a 1,5 m.
2. La misma soga, con una regla en metros debajo.
3. La soga y su fórmula, con la gráfica y–t de un solo punto al lado (pieza `ejes`).
4. Una soga de 6 m que pasa por una polea y sostiene una pesa (la pesa da la tensión); la mano da un golpe.
5. Una cuerda de guitarra de 0,6 m entre la cejuela y el puente, movida por un vibrador.
6. Un parlante sobre un trípode en un patio y un alumno con un sonómetro a r metros.

## 3. Misiones (las comprueba el motor de la unidad, `plantillas/ondas/motor.js`)

1. Mueve el reloj hasta que la cresta naranja pase por el lazo (t = 0,5 s; reloj a mano, sin animación, para que la misión se compruebe).
2. Haz que entre dos crestas haya justo 0,5 m (f = 4 Hz con v = 2 m/s).
3. Haz que la onda avance hacia la izquierda a 4 m/s (signo + y ω/k = 4; dos maneras).
4. Haz que el pulso cruce los 6 m de soga en 0,1 s (F = 36 N con μ = 0,01 kg/m; el golpe de la mano no cuenta).
5. Haz que la cuerda vibre con tres vientres (300 Hz con f₁ = 100 Hz).
6. Aléjate hasta que el sonómetro marque 60 dB (r = 10 m, con 80 dB a 1 m).

## 4. Predicciones y errores

| Idea | Predice | Correcta | Distractores (código) |
| --- | --- | --- | --- |
| 1 | Un resorte con una espira pintada: pasa una compresión. ¿Qué hace la espira? | Va y viene a lo largo, cerca de su lugar | Avanza con la compresión (ON5); sube y baja como el lazo (OND-COSTADO, hipótesis); se queda quieta (OND-QUIETA, hipótesis) |
| 2 | La soga delgada (2 m/s, λ = 1 m) se ata a una gruesa (1 m/s). ¿f y λ en la gruesa? | Misma f, λ = 0,5 m | f a la mitad y λ igual (ON2); nada cambia (OND-IGUAL); misma f y λ = 2 m (ON4) |
| 3 | Gráfica y–t de un punto (cresta a cresta 0,5 s); la onda va a 4 m/s. ¿λ? | 2 m | 0,5 m: lee la gráfica y–t como foto (OND-FOTO-PELICULA); 8 m (OND-DESPEJE); 0,125 m (OND-INVIERTE) |
| 4 | Cuerda 4 veces más pesada por metro, misma tensión: de 40 m/s a… | 20 m/s | 10 m/s (OND-SIN-RAIZ); 80 m/s (ON4); 40 m/s (ON1) — **igual a la publicada** |
| 5 | La cuerda (un vientre a 100 Hz) se tensa con el cuádruple de fuerza. ¿Un vientre a…? | 200 Hz | 100 Hz (OND-LAMBDA); 400 Hz (OND-SIN-RAIZ); 50 Hz (ON8) |
| 6 | Dos parlantes con ruidos distintos, cada uno 60 dB donde estás. ¿Nivel? | Unos 63 dB | 120 dB (SO-SUMA); 60 dB (SO-IGUAL); 66 dB (SO-DOBLE) — **igual a la publicada** |

## 5. Letras, convenciones y colores

| Letra | Significado | Color |
| --- | --- | --- |
| x | posición a lo largo del medio, desde la fuente (m) | tinta |
| y | altura de un punto de la soga sobre su lugar quieto | turquesa (`c-i`) |
| A | amplitud | turquesa |
| t | tiempo | tinta |
| d | distancia que avanza la forma | tinta |
| v | rapidez de la onda | naranja (`c-o`) |
| λ | longitud de onda | violeta (`c-f`), lo que más se pide |
| f, fₙ, f₁ | frecuencia, del modo n, fundamental | carmín (`c-h`) |
| T | período (aquí T **no** es la tensión) | tinta |
| k, ω | número de onda, frecuencia angular | tinta |
| F | tensión de la cuerda («algunos libros la llaman T») | tinta |
| μ, m, L | masa por metro, masa y largo de la cuerda | L turquesa (idea 5); μ y m en tinta |
| n | número del modo: vientres | tinta |
| P, I, I₀, r, β, N | potencia, intensidad, la de referencia, distancia, nivel, fuentes iguales | I naranja, r turquesa, β violeta; P, I₀ y N en tinta |

Dos magnitudes de un mismo color nunca van en el mismo ejercicio: A con L o con r, v con I, λ con β. No se usa verde (no
puede ir junto al naranja de v). Naranja–carmín (v con f) es el par más cercano (0,062): siempre con su letra.

## 6. Ejemplos y práctica

15 ejemplos por idea (5 por nivel), con la letra correcta repartida en los de nivel 3. Práctica nueva `fis-ondas`
(generador con `TIPOS_POR_IDEA`, tres tipos por idea, 18 en total, con `casos.json` rehecho aparte y `papel.json`). Se
quedan `ondas-llegadas` (generador) y `ondas` (escena, a «Más mesas del tema» con `rehacer`). Prueba del curso: los ítems de
reserva (`om-01`, decibeles de N fuentes; `om-02`, λ en otro medio) quedaron sin hacer en esta etapa.

## 7. Datos del mundo («En el mundo», teoría 4k)

Lo que quedó escrito (cambió al escribir; las ondas S y el atasco de Sugiyama se descartaron: piden más de lo que la
idea enseña):

1. La ola del estadio: la gente solo se para y se sienta, y la ola avanza unos 20 asientos por segundo (Farkas, Helbing y
   Vicsek, 2002, Nature). Pregunta: 540 asientos → 27 s.
2. Los murciélagos cazan con sonidos de decenas de miles de hertz: a 68 600 Hz, λ = 5 mm, como un insecto (Jones y
   Holderied, 2007).
3. Las boyas DART graban la película del mar en un punto: un tsunami a 200 m/s con crestas cada 20 min tiene λ = 240 km
   (NOAA).
4. Las cuerdas graves de la guitarra van entorchadas: más masa por metro con la misma tensión (Fletcher y Rossing, 1998).
5. Pisar el traste 12 parte la cuerda a la mitad y da la octava: 110 → 220 Hz (Fletcher y Rossing, 1998).
6. La regla de los 3 dB: cada 3 dB de más, la mitad del tiempo seguro; 94 dBA → 1 hora (NIOSH, 1998).

## 8. Orden con otras unidades

Antes: `fisica.oscilaciones` (calidad 2). Después: `fisica.ondas-electromagneticas`, que usa v = λf con c. Aquí no se
adelanta la luz.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas: entra `lambda-y-frecuencia`.** v = λf y la función de onda iban juntas; San Marcos pregunta mucho más lo
   primero (6 de 15). Descartado: dejarlas juntas, y sumar tubos o Doppler (fuera de lo que pregunta San Marcos).
2. **F para la tensión y T para el período.** Es la notación de Young y Freedman (v = √(F/μ)); T queda con el significado
   que trae Oscilaciones. Se avisa en «Lee» de la idea 4. Descartado: T para los dos (rompe una letra, un significado) y
   «período» sin letra (choca con f = 1/T).
3. **Colores: v naranja, λ violeta, f carmín, y y A turquesa.** v y A como en Oscilaciones; λ violeta porque es lo que
   más se pide. Descartado: los de la unidad vieja (λ verde junto a v naranja, el par prohibido).
4. **Las Predice de las ideas 4 y 6 se quedan como estaban** (mismas opciones y ids): miden lo mismo y ya tienen
   respuestas guardadas. Solo ganan su recuadro de Datos.
5. **Llegadas por dos medios (riel y aire) en la idea 1** (ejemplo de nivel 3), como nivel de examen de «el medio decide v». El eco ya está en
   Movimiento rectilíneo: aquí no se repite.
6. **La superposición se dice dentro de la idea 5** (Mira y regla, un tipo de ejemplo), no como idea aparte.
7. **Avance:** se agrega el bloque propio en `nucleo/avance.js` (ajuste del 22 dic), con su prueba:
   `{ u: 'fisica.ondas-mecanicas', p: 'prediccionOM', e: 'estudiadaOM', cambian: ['la-cresta-avanza', 'funcion-de-onda',
   'ondas-estacionarias'], antes: [las cinco ideas publicadas] }`.
8. **«Superposición» es un término local** (`local: true` en el glosario): en Gravitación significa sumar fuerzas; aquí,
   sumar alturas de ondas.
9. **Pieza nueva `fis-cuerda`** (soga, resorte, cuerda fija y parlante, dibujos de prueba marcados): la soga con
   `fin: 'nada'` sirve a la función de onda; la regla elige su paso según el largo.
