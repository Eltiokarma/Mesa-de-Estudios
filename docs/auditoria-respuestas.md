# Auditoría: responder en Práctica y el resultado del simulacro

22 de diciembre de 2026, rama `claude/magical-meitner-qk1fki` (sobre `main`, app v332). Pedido de Gerson: revisar dos pantallas que nadie había mirado, lo que ve el alumno al responder en Práctica y el resultado del simulacro. La auditoría se hizo sin cambiar código; los arreglos de las cinco fallas graves vinieron después y están en la sección siguiente.

## Arreglado después (22 dic, misma rama; app v335, sin subir a `main`)

Gerson aprobó arreglar las cinco fallas graves. Comprobado otra vez en la app con la misma herramienta; suite entera en verde (17 292 pruebas):

| Falla | Qué se hizo | Cómo quedó |
| --- | --- | --- |
| P1 | Al pintar un problema, la página sube al inicio de la tarjeta (`alProblema()` en `app/practica.js`). | En celular el enunciado queda a 60 px del borde en las cuatro unidades (antes, 200 a 400 px fuera de la pantalla). |
| P2 | En las prácticas con figura y alternativas sin línea de tiempo: explicación, solución y al final «Otro problema»; la página lleva la explicación arriba. | Triángulos, celular: explicación de 295 a 447 px, solución debajo y botón en 610 px, todo sobre la barra (692). Las de arrastre no cambiaron. |
| P3 y S7 | En la práctica y sus pruebas, el recuadro «Datos» deja a la vista los datos del caso y las convenciones, y pliega en un renglón de 44 px las fórmulas y las reglas del tema («Fórmulas y reglas (2) · Ver»). Si el alumno lo abre antes de responder, la predicción lleva `datos: true`. | Alternativas visibles al entrar, en celular: Estática 3 de 6 (antes 0), Ordenamiento 2 de 5 con sus pistas a la vista. En las prácticas con figura se ve la pregunta, pero las alternativas siguen debajo: la figura ocupa la pantalla. |
| S1 | Decisión de Gerson: en el simulacro la fórmula queda oculta hasta el final. Las fórmulas del recuadro no se muestran en la pregunta y aparecen en la corrección, dentro de «Solución paso a paso». Los datos del caso y las convenciones (g = 10 m/s², sen 37° = 3/5) siguen a la vista. | Triángulos: «m∠BIC = 90° + (m∠A ÷ 2)» ya no sale en la pregunta y sí en la corrección. Límite abajo. |
| S2 | `plantillas/dinamica-fuerzas` reparte sus tipos por unidad (`tiposPorUnidad`): Estática, solo la escalera; Gravitación, la gravitatoria y el astronauta; Dinámica, el resto. Con su prueba. | Sin unidad, da todos como antes. |

Queda por revisar, de S2: otros 17 generadores están inscritos en más de una unidad y no reciben la unidad en `generar` (búsqueda por texto, sin abrir cada uno): `clasificar-reacciones`, `ecuaciones-polinomiales`, `estequiometria-admision`, `funciones-dominio-rango`, `geo-circunferencia-metrica`, `geo-proporcionalidad`, `inecuaciones-planteo`, `nombre-polifuncional`, `porcentajes-planteo`, `probabilidad-conteo`, `refraccion-snell`, `rm-diofanticas`, `rm-movimientos`, `rm-planteo`, `rm-trasvases`, `soluciones-meq-ppm` y `trig-oblicuangulos`. Puede que en varios todos los tipos valgan para todas sus unidades; hay que mirarlos uno por uno.

### Cómo se separan las fórmulas, y su límite

La primera versión plegaba el recuadro entero. Estaba mal: el recuadro también trae datos del caso (las pistas de un ordenamiento, lo que dice cada personaje, tablas de valores), y sin ellos el problema no se resuelve. Los generadores entregan todo en una sola lista, sin decir qué es cada renglón.

`nucleo/datos-problema.js` (con su prueba) decide por el texto, sin tocar ningún generador:

- **Fórmula:** una igualdad o desigualdad cuyo lado derecho trae una letra que no es unidad ni función («P = m · g», «f_s ≤ μ_s · N»). Se oculta en el simulacro y se pliega en la práctica. Si el renglón traía además una constante («…, con g = 10 m/s²»), la constante queda a la vista.
- **Valor o convención:** «g = 10 m/s²», «sen 37° = 3/5», «1 m = 100 cm». Siempre a la vista.
- **Regla en palabras:** solo en la práctica, se pliega el renglón sin signos ni cifras que el generador repite de un problema a otro (se generan 24 problemas de muestra, una vez por visita). Una pista cambia con cada problema y queda a la vista.
- Ante la duda, el renglón se muestra.

Medido sobre 2754 renglones distintos de 154 generadores: 743 salen como fórmula, 320 como valor y 1691 no traen signo.

Lo que no cubre:

- **Reglas dichas con palabras en el simulacro.** «Un ángulo exterior mide lo que suman los dos interiores que no están a su lado» o «F · cos θ de lado y F · sen θ hacia arriba» siguen a la vista. No las oculto porque por el texto no se distinguen de una convención que sí hace falta («A la izquierda de: no obliga a ir pegados»). Cerrarlo bien pide que cada generador marque sus renglones (dato, convención o ayuda): son 154 generadores de los ocho cursos, y no toqué ninguno.
- **Identidades con número a la derecha** («sen²x + cos²x = 1», «m∠A + m∠B + m∠C = 180°») pasan como valor y se ven.
- **Una igualdad que fuera dato del caso** se ocultaría. Revisión del 23 dic (app v335): sobre 60 problemas por unidad de cada generador salieron 849 fórmulas distintas. 818 no traen ningún número que falte en el enunciado, así que no pueden esconder un valor; esas no se leyeron una por una. Las otras 31 se leyeron: dos clases escondían un dato y ya quedan a la vista, con su prueba: el calor molar del gas («helio: cv = 3/2 · R» y «cp = 5/2 · R», en `fis-termo`) y la constante de «t₁/₂ = 0,693 / k» (`cinetica-practica`; se muestra el renglón entero). Las demás son fórmulas que el postulante debe saber (pasar a kelvin, «pH + pOH = 14», el IGV) o dejan su constante a la vista (R, Nₐ, 1 kWh). Queda sin mirar a mano una relación sin números que fuera dato; en la muestra de cinética el enunciado la decía con palabras.
- La cola de repaso (`app/repaso.js`) usa su propio recuadro y no cambió.


No se tocaron `app/teoria.js` ni `nucleo/avance.js`. Lo que sigue describe la app como estaba antes de estos arreglos.

## Cómo se miró

- En la app real, en computadora (1366×768) y celular (360×780, táctil), respondiendo de verdad: prueba de entrada, un acierto, un error, un «No sé» y, en Estática, hasta la prueba final y su resultado; después el simulacro completo (dos aciertos, dos errores y una en blanco), su revisión y el segundo intento.
- Cinco unidades de cinco cursos: Estática (`fis-estatica`), Porcentajes (`porcentajes-sucesivos`, práctica con figura y respuesta arrastrada), Estructura atómica (`particulas-nucleo`), Analogías (`analogias`) y Triángulos (`geo-triangulos`, práctica con figura y alternativas).
- Herramienta: `node herramientas/laboratorio/recorrer-respuestas.js <pc|cel> <modulo> <unidad> [largo]`. Toca con dedo o ratón, captura cada paso y mide dónde queda cada cosa. 148 capturas, sin errores de consola ni desborde horizontal.
- Las capturas de este informe están en `docs/auditoria-respuestas/`.

Dos avisos antes de leer:

- **«Práctica» no tiene pista.** El pedido nombra «acierto, error y su explicación, pista, siguiente». En `#/practica` solo existen las alternativas y «No sé». La pista existe en el reto del laboratorio, no aquí (problema P4).
- **`main` no tiene los arreglos chicos de `docs/pantallas.md`** (lápiz y papel en bloques, subíndices griegos, cabecera en celular): están en la rama `claude/laboratorio-pantalla` y no llegaron a `main`. Por eso «μ_s» sigue saliendo crudo (P9).

Gravedad: **grave** = el alumno se pierde o pierde lo que la pantalla vino a darle; **media** = estorba pero se sale adelante; **leve** = pulido.

## Práctica

### P1. «Otro problema» abre el problema nuevo a media página · grave en celular

![](auditoria-respuestas/02-otro-problema-cel.webp)

- **Qué ve.** Toca «Otro problema» al final de la solución y el problema nuevo aparece desplazado: ve el final de la caja de datos, la pregunta y las alternativas, pero no el enunciado. En Triángulos tampoco ve la figura (queda de −195 a 39 px). El enunciado quedó entre 200 y 400 px por encima de la pantalla en las cuatro unidades.
- **Por qué estorba.** Responde sin haber leído el problema o tiene que subir a buscarlo en cada ejercicio. Es la acción que más se repite en la pantalla.
- **Causa.** `practica()` vuelve a pintar y no mueve la página (las pruebas de entrada y salida y el simulacro sí llaman a `scrollTo(0, 0)`).
- **Propuesta.** Al pintar un problema, llevar la página al inicio de la tarjeta (no al inicio de la página: así se ahorra la cabecera, que en celular ocupa 230 px). En computadora pasa lo mismo, pero más leve: se pierde la cabecera y el enunciado se ve.

### P2. En las prácticas con figura, «Otro problema» va antes de la explicación y la explicación queda tapada · grave

![](auditoria-respuestas/04-error-vivo-cel.webp)

- **Qué ve.** En Triángulos (figura y alternativas), después de fallar: las alternativas marcadas, el botón «Otro problema» y, debajo, la burbuja con la explicación cortada por la barra de navegación (la burbuja va de 592 a 744 px y la barra empieza en 692). La «Solución paso a paso» queda más abajo, fuera de la pantalla. Con «No sé» la burbuja dice «Mira cómo se llega, paso a paso» y los pasos no se ven. En computadora la explicación entra, pero la solución también queda bajo el pliegue y el botón va primero.
- **Por qué estorba.** Lo que diferencia a esta práctica es que explica el error. Aquí el botón para irse está antes y más visible que la explicación.
- **Causa.** El formato vivo pone «Otro problema» en el lugar de «Comprobar» para que nada se mueva. Con respuesta arrastrada (Porcentajes) funciona, porque la solución va sobre la misma figura. Con alternativas no: la figura queda arriba, fuera de la vista, y el ajuste de página no actúa.
- **Propuesta.** En las vivas con alternativas, el mismo orden que en la práctica clásica: explicación, solución y al final «Otro problema»; y desplazar hasta que la burbuja se vea entera. Las de arrastre se quedan como están.

### P3. En celular las alternativas no entran en la primera pantalla · grave

![](auditoria-respuestas/01-primera-pantalla-cel.webp)

- **Qué ve.** Cabecera, enunciado y una caja «Datos» de 2 a 5 viñetas; la pregunta llega al final de la pantalla o después. Alternativas visibles al entrar: Estática 0 de 6 en la prueba de entrada; Estructura atómica 2 de 5; Triángulos 0 de 5 (ni la pregunta); Porcentajes, el botón «Comprobar» queda cortado por la barra. En computadora entra todo, salvo las prácticas con figura (Triángulos: alternativas de 846 a 1031 px en una pantalla de 768).
- **Por qué estorba.** No ve qué se le pide ni entre qué elige sin desplazar; en un problema corto, lo más largo de la pantalla es una caja que se repite igual en todos los problemas del módulo.
- **Propuesta.** La 2 de `docs/pantallas.md`, con el matiz de más abajo («Recomendaciones»).

### P4. No hay pista: o se adivina o se rinde · media

- **Qué ve.** Antes de responder solo tiene las alternativas y «No sé». «No sé» muestra la respuesta y la solución entera y cuenta el problema como hecho.
- **Por qué estorba.** Entre saberlo y rendirse no hay nada. A la vez, la caja «Datos» trae a la vista las fórmulas del problema («Torque: τ = F · d», «Fuerza elástica: Fe = k · x»): es una pista que nadie pidió.
- **Propuesta.** Que la caja plegada sea la pista: cerrada dice «Datos y fórmulas (4)», se abre con un toque y la medición anota que se abrió. Resuelve P3 y P4 con el mismo cambio.

### P5. El error no dice qué marcó el alumno · media

![](auditoria-respuestas/03-error-clasico-cel.webp)

- **Qué ve.** «La correcta: 362,5 N.» y la explicación. Su alternativa en rojo quedó arriba, fuera de la pantalla (en celular se ven 2 o 3 de las 5 o 6). A veces la explicación lo nombra («300 N no es»), a veces no.
- **Por qué estorba.** Tiene que subir para recordar qué eligió y comparar. La práctica con arrastre sí lo dice («Marcaste S/ 230; es S/ 270») y el simulacro también («Marcaste: 1,6 m»).
- **Propuesta.** Una sola forma en las tres pantallas: «Marcaste 300 N. La correcta es 362,5 N.».

### P6. En celular la explicación queda en una columna angosta · media

- **Qué ve.** El gato ocupa una columna a la izquierda y la burbuja, el resto: unos 200 px de texto. La explicación de Estructura atómica sale en nueve renglones (268 px de alto; segunda captura de P5).
- **Por qué estorba.** Es el texto más importante de la pantalla y el que peor se lee; además empuja la solución fuera de la vista.
- **Propuesta.** En celular, la burbuja a todo el ancho y el gato chico encima o en la esquina.

### P7. La prueba final no se corrige y el resultado no dice qué sigue · media

![](auditoria-respuestas/07-prueba-final-cel.webp)

- **Qué ve.** Tras cinco problemas sale el aviso «Haz la prueba final cuando quieras». La hace (tres preguntas, sin corrección) y llega a «Prueba de entrada 0/3 · Prueba final 1/3 · Practicaste 6 problemas y acertaste 3 predicciones», con un solo botón: «Seguir practicando».
- **Por qué estorba.** Nunca sabe cuáles de las tres falló ni por qué: es la única parte de la app que pregunta y no explica. Tampoco hay lectura del resultado («subiste», «todavía no») ni salida hacia el simulacro o el tema. En computadora la tarjeta ocupa media pantalla y lo demás queda vacío.
- **Propuesta.** Debajo del resultado, la misma revisión del simulacro para las tres preguntas finales; una frase que lea el cambio; y dos salidas: «Seguir practicando» y «Hacer el simulacro del tema».

### P8. Pulido · leve

- **Tres redacciones para lo mismo.** «¡Bien! 360 N.» y «¡Bien! Es 49 %.»; «Gracias por decirlo. La correcta: 40 N. Mira la solución paso a paso y prueba con el siguiente.» y «Es 23 cm. Mira cómo se llega, paso a paso.». Propuesta: una sola, la corta.
- **Hueco vacío en las vivas con alternativas.** Entre «Elige una alternativa.» y las alternativas quedan unos 80 px en blanco (el renglón reservado para − y +), y «Elige una alternativa.» sigue ahí después de responder.
- **Renglón «Con teclado: A–E…» en computadora.** Después de responder sigue entre las alternativas y la explicación. Propuesta: quitarlo al responder.
- **Figura de Porcentajes tras un error.** La línea punteada de «tu marca» cruza el rótulo «−40 % · S/ 200» y su círculo pisa «lo descontado: S/ 230».

  ![](auditoria-respuestas/12-figura-porcentajes.webp)

### P9. «μ_s» crudo · leve (ya arreglado en otra rama)

En Estática sale «entre ellas, μ_s = 0,8» y «f_s ≤ μ_s · N» (la f con subíndice, la μ no). El arreglo de `conSub` está en `claude/laboratorio-pantalla` (commit `8658fe9`) y no en `main`. En una explicación del simulacro sale «μs·m·g», que es del contenido.

### Lo que está bien en Práctica

- En computadora la práctica clásica entra en una pantalla: alternativas, explicación, solución y botón (captura abajo).
- Las explicaciones del error son específicas y reconocen lo que el alumno hizo bien («Bien usado el seno, pero se divide entre él…»).
- El acierto es breve y deja la solución a la vista. Colores de correcta y marcada, claros. El avance se guarda.

![](auditoria-respuestas/06-practica-pc.webp)

![](auditoria-respuestas/05-acierto-cel.webp)

## Simulacro

### S1. Dice «Sin pistas» y la caja «Datos» trae la fórmula que resuelve · grave

![](auditoria-respuestas/08-simulacro-preguntas-cel.webp)

- **Qué ve.** En Triángulos, pregunta 1: «las bisectrices interiores de B y C se cortan en I, y m∠BIC = 123°. ¿Cuánto mide el ángulo A?», y encima, en «Datos»: «m∠BIC = 90° + (m∠A ÷ 2)». En Estructura atómica, la pregunta de relacionar científicos trae en «Datos» las fechas de cada modelo.
- **Por qué estorba.** El simulacro promete ser «como las del examen de admisión» y «sin pistas». Con la fórmula a la vista mide menos de lo que dice, y el puntaje engaña al alumno.
- **Causa.** La caja mezcla dos cosas distintas: convenciones que el examen sí da (g = 10 m/s², sen 37° = 3/5) y fórmulas del tema. El generador las entrega en una sola lista.
- **Propuesta.** En el simulacro, mostrar solo las convenciones de examen. Para eso cada generador tiene que separar las dos clases (trabajo de contenido). Mientras tanto, la caja plegada, como en P4.

### S2. El simulacro de Estática pregunta dinámica circular y gravitación · grave (contenido)

- **Qué ve.** En el simulacro de Estática salieron una combi que acelera, una vendedora en un carrusel (fuerza centrípeta) y un astronauta entre la Tierra y la Luna: tres de cinco preguntas no son de estática.
- **Por qué estorba.** Es el «simulacro del tema». Falla preguntas de temas que no estudió y el puntaje no le dice nada sobre Estática.
- **Causa.** `plantillas/dinamica-fuerzas` está inscrita en tres unidades (dinámica, estática y gravitación) y su `generar(semilla)` no recibe la unidad: sortea entre todos sus tipos. Pasa igual al abrir su práctica desde Estática.
- **Propuesta.** Que filtre por unidad, como ya hace `velocidad-relativa`, y barrer los demás generadores inscritos en varias unidades.

### S3. «Terminar» no avisa que quedan preguntas en blanco · media

- **Qué ve.** Con la pregunta 3 sin marcar tocó «Terminar ›» y pasó directo al resultado («1 en blanco»). El único aviso son los cinco puntos chicos de arriba.
- **Por qué estorba.** Terminar no se puede deshacer y el botón está donde antes estaba «Siguiente».
- **Propuesta.** Si hay preguntas en blanco, una confirmación: «Te falta la pregunta 3. Ir a ella · Terminar así».

### S4. El resultado no dice qué hacer después · media

![](auditoria-respuestas/09-simulacro-resultado-cel.webp)

- **Qué ve.** «2 de 5 · correctas · 1 en blanco · 1 min», el botón principal «Otro simulacro», «Volver al tema» y, debajo, la revisión.
- **Por qué estorba.** El botón más visible invita a repetir antes de revisar. Con 2 de 5 el consejo debería ser otro que con 5 de 5, y no hay ninguno. Nada lleva de una pregunta fallada a su idea o a su práctica, aunque la práctica por idea ya existe (`#/practica/<id>/<unidad>/<idea>`).
- **Propuesta.** Arriba, el puntaje con cinco marcas tocables (bien, mal, en blanco) que llevan a cada pregunta. Los botones, al final de la revisión y según el resultado: con errores, primero «Practicar lo que fallaste»; con todo bien, «Otro simulacro». «1 min» sobra.

### S5. La revisión es larga y pareja · media

- **Qué ve.** De 2,7 a 3,2 pantallas en celular (2,1 a 2,3 en computadora). Cada pregunta, correcta o no, ocupa lo mismo: enunciado y pregunta pegados en un párrafo, la correcta, la explicación si falló y «Solución paso a paso» plegada. No salen las alternativas.
- **Por qué estorba.** Lo que tiene que mirar (sus dos errores y la que dejó en blanco) está repartido entre lo que ya sabía.
- **Propuesta.** Las correctas, plegadas en un renglón («Pregunta 1 · Correcta · 100 N»); las falladas y en blanco, abiertas. La pregunta, en su propio renglón.

### S6. Enunciados con listas corridas · media en celular

- **Qué ve.** «Relaciona cada científico con su aporte… I. Thomson II. Rutherford III. Bohr IV. Dalton — a) átomos indivisibles… b)… c)… d)…» en un solo párrafo de diez renglones (tercera captura de S1). Lo mismo con las afirmaciones de verdadero o falso.
- **Por qué estorba.** Para relacionar dos listas hay que verlas como listas.
- **Propuesta.** Partir «I. II. III.» y «a) b) c)» en renglones al mostrar, como `partirPapel()` hace en lápiz y papel (sin tocar los generadores).

### S7. Primera pantalla en celular y barra «Siguiente» · media

Al entrar a una pregunta se ven de 0 a 2 alternativas de 4 o 5 (Estructura atómica, pregunta 2: ninguna), y la barra flotante de «Siguiente» tapa una de ellas. Misma causa y misma propuesta que P3.

### S8. Sin figura en geometría · leve

Las preguntas de Triángulos salen sin figura en el simulacro (la práctica sí la trae). El texto alcanza para resolver, pero el examen real trae figura.

### Lo que está bien en el simulacro

- La portada explica las reglas en tres renglones y el segundo intento dice «La última vez: 2 de 5 · tu mejor: 2 de 5».
- Se puede marcar, cambiar, desmarcar y volver atrás; si se sale, queda guardado.
- En computadora cada pregunta entra en una pantalla.

![](auditoria-respuestas/10-simulacro-pc.webp)

![](auditoria-respuestas/11-simulacro-otro-cel.webp)

## Recomendaciones sobre las propuestas 1, 2 y 3 de `docs/pantallas.md`

### 1. Ejemplos con la solución plegada: no entera; el primero abierto y los demás plegados

No plegaría todas. Un ejemplo resuelto sirve porque el alumno que recién empieza estudia la solución en vez de buscarla a ciegas (Sweller y Cooper, 1985; Atkinson y otros, 2000, en `docs/fundacional.md`), y retirar la ayuda demasiado rápido rinde menos con alumnos de poca base (Reisslein y otros, 2006, ahí mismo). Para intentar ya están «Ahora tú» y Práctica. Lo que propongo:

- el primer ejemplo de cada idea, abierto;
- del segundo en adelante, el enunciado a la vista y la solución bajo «Ver cómo se resuelve»;
- la barra de idea («Idea 1 de 6 · Cambiar»), que no tiene discusión.

Así baja el largo y la ayuda se retira de a pocos. No abrí la pestaña Ejemplos en esta pasada: opino con las medidas de `docs/pantallas.md`.

### 2. Datos plegados en Práctica y simulacro: sí, y distinto en cada uno

- **Práctica:** sí, en celular y en computadora. Cerrada dice cuántos son («Datos y fórmulas (4)»); abierta se queda abierta en ese problema. Hace de pista (P4), deja ver pregunta y alternativas (P3) y la medición gana un dato: quién necesitó abrirla. El contrato «se entiende sin profesor» se cumple: todo sigue a un toque.
- **Simulacro:** plegar no alcanza, porque el problema es S1. Lo correcto es que ahí solo salgan las convenciones de examen, a la vista y en un renglón, y que las fórmulas no salgan. Mientras los generadores no separen las dos clases, plegada.
- **Riesgo:** un problema cuyo enunciado no trae un dato numérico y lo deja solo en la caja. No vi ninguno en las cinco unidades (las cajas traían convenciones y fórmulas), pero habría que barrerlo antes de plegar.

### 3. Alternativas plegadas en Lápiz y papel: sí en pantalla, abiertas al imprimir

La indicación dice «antes de mirar las alternativas» y la hoja las muestra: la pantalla contradice su propia consigna. Recordar rinde más que reconocer (Roediger y Karpicke, en `docs/fundacional.md`), y esa es la razón de ser de la regla 6. Plegadas bajo «Ver alternativas» en pantalla; en la hoja impresa, abiertas (una regla `@media print`), porque en papel no hay cómo abrirlas. Depende de que lleguen a `main` los bloques de lápiz y papel de `claude/laboratorio-pantalla`. No abrí esa pantalla en esta pasada.

## Orden que propongo, si se arregla

1. P1 (subir al problema nuevo): un renglón de código, lo sufre todo alumno en cada ejercicio.
2. S2 (Estática pregunta otros temas): contenido, un generador y un barrido.
3. P2 (explicación tapada en las vivas con alternativas).
4. Propuesta 2 (datos plegados): resuelve P3, P4 y S7, y tapa S1 mientras se separan las convenciones.
5. S3 y S4 (terminar con blancos, qué hacer después), S5 y S6.
6. P5, P6, P7 y el pulido (P8, P9).

## No comprobado

- Cinco unidades de 158 y un módulo por unidad; la prueba final solo en Estática.
- Solo Chromium, con movimiento reducido; sin teléfono físico, sin alumnos, sin lector de pantalla.
- El simulacro de verbal con lectura y las preguntas con figura SVG (`p.figura`) no salieron en la muestra.
- Para entrar a las unidades cerradas, la herramienta quita el candado al servir `app.js` (igual que el barrido del laboratorio).
- No se tocó nada de Mesa 8, Mesas 1 a 6, tabla periódica ni `app/camino.js`.
