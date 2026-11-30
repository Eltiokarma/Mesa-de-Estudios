# Verificación 2 — Pendientes del primer encargo

Fecha: 30 de noviembre de 2026. Autor: ChatGPT/Codex.

Complemento de los ocho informes por curso y de [aperturas.md](aperturas.md), según [el segundo encargo](../../etapa9/encargo-chatgpt-verificacion-2.md). Base de contenido: [e1d91a7fb825f769741ea63425a792c2d60f12c9](https://github.com/Eltiokarma/Mesa-de-Estudios/tree/e1d91a7fb825f769741ea63425a792c2d60f12c9).

Este documento diferencia **hallazgo documental**, **cálculo propio** y **propuesta didáctica**. Encontrar un estudio de errores no convierte su porcentaje en una estimación para escolares peruanos. «No se encontró» describe el resultado de esta búsqueda, no demuestra inexistencia.

## Estado de los cinco pendientes

| Pendiente | Resultado | Decisión para la redacción |
|---|---|---|
| Vancouver: 524,811 y 1098,892 | Se localizó una transcripción de la noticia contemporánea del Toronto Star y su referencia académica. El primer número se reconstruye por resta. | Conservar las cifras explicando su procedencia; corregir la atribución de la noticia y la fecha bibliográfica. No presentarlas como pérdidas monetarias. |
| Paso cenital de Puno y Juliaca | Fechas aproximadas de noviembre de 2026 calculadas con un algoritmo de observatorio; control con calendario de 2023 atribuido al IGP. | Juliaca: 4 de noviembre; Puno: 5 de noviembre. Identificar año, coordenadas, cálculo y aproximación. |
| Euler, Ceva y Menelao | Uso de Ceva documentado en investigación de robótica. No se encontró un uso concreto equivalente para los otros dos. | Ceva puede tener un reemplazo acotado; no inventar aplicaciones para Euler o Menelao. |
| Errores de trigonometría | Bolema y PNA aportan tareas y porcentajes, con muestras de educación superior. Se revisó además una tesis peruana de 5.º. | Evidencia parcial respecto de la población solicitada: no hay aquí una tasa comprobada por error para postulantes peruanos. |
| Errores de química y física | Estudios primarios con ítems y porcentajes sobre cantidad de sustancia, estequiometría, enlaces, gráficas cinemáticas, caída, fuerzas y energía. | Usar para diseñar diagnósticos; conservar población, versión del instrumento y denominador. |

## 1. Vancouver — aritmetica.cuatro-operaciones, idea 5

**Veredicto: CONFIRMADO mediante transcripción; CORREGIR (leve) la atribución al WSJ de ambas cifras.**

Se consultó [The Vancouver Stock Exchange Sources, transcripción alojada en la TUM](https://www5.in.tum.de/~huckle/Vancouv.pdf). No es un facsímil del periódico.

- **Kevin Quinn, “Ever Had Problems Rounding Off Figures? This Stock Exchange Has”, The Wall Street Journal, 8 de noviembre de 1983, p. 37:** explica el truncamiento, sin ambas cifras finales.
- **Wayne Lilley, “Vancouver stock index has right number at last”, Toronto Star, 29 de noviembre de 1983:** informa el índice corregido y su aumento desde el viernes. Cita: “sat at 1098.892, mysteriously up 574.081 points from Friday’s close.”
- **Cálculo propio:** 1098,892 − 574,081 = **524,811**. La primera cifra es reconstruida, no textual.
- La compilación incluye el pasaje de **McCullough y Vinod, “The Numerical Reliability of Econometric Software”, Journal of Economic Literature 37(2), 1999, pp. 633–665, p. 639**, que remite al Toronto Star del **29**, no del 19 de noviembre.

**Redacción propuesta:** «En 1983, la Bolsa de Vancouver corrigió su índice de 524,811 a 1098,892 tras revisar un error acumulado de cálculo».

**Límite:** no se verificó el facsímil. Los puntos corregidos no son dinero ganado.

## 2. Paso cenital en Puno y Juliaca

**Veredicto: CONFIRMADO como fenómeno; fechas de 2026 respaldadas por cálculo aproximado, no por una tabla local del IGP de ese año.**

### 2.1. Lugares y fecha elegida

Coordenadas de referencia:

- **Juliaca:** 15°29′40″ S, 70°07′54″ O, del [Plan de Desarrollo Urbano de Juliaca 2016–2025, volumen 1, alojado por Vivienda](https://eudora.vivienda.gob.pe/observatorio/Documentos/PDU/Juliaca/1%20Volumen%201%20-%20PDU%20Juliaca%202016-2025.pdf).
- **Puno:** 15°50′26″ S, 70°01′42″ O, del [PERTUR al 2021, Gobierno Regional de Puno](https://www.regionpuno.gob.pe/descargas/planes/2013-plan-estrategico-institucional-turismo-pertur-al-2021.pdf).

Son referencias urbanas, no coordenadas de todos los puntos de cada ciudad.

**Fuente astronómica primaria:** U.S. Naval Observatory, [Computing Approximate Solar Coordinates](https://aa.usno.navy.mil/faq/sun_approx), sin fecha editorial indicada. Su algoritmo declara precisión angular aproximada de un minuto de arco dentro de los dos siglos anteriores y posteriores al 2000. Cita breve: “to an accuracy of about 1 arcminute”. La página completa se recuperó indexada; las aperturas directas agotaron el tiempo de respuesta.

| Ciudad | Fecha seleccionada en 2026 | Hora civil peruana aproximada del tránsito | Latitud φ | Declinación solar δ calculada en el tránsito | Distancia cenital \|φ−δ\| |
|---|---|---|---:|---:|---:|
| Juliaca | **4 de noviembre** | **11:24** | −15,4944° | −15,5132° | 0,0187° |
| Puno | **5 de noviembre** | **Entre 11:23 y 11:24** | −15,8406° | −15,8171° | 0,0235° |

**Cálculos propios, no observaciones.** Los decimales permiten reproducir la operación; no expresan una exactitud mayor que la del algoritmo.

### 2.2. Procedimiento reproducible

Se utilizó el algoritmo del USNO con ángulos en grados:

\[
D=JD-2451545,0,\quad
g=357,529+0,98560028D,\quad
q=280,459+0,98564736D
\]

\[
L=q+1,915\sin g+0,020\sin(2g),\qquad
\varepsilon=23,439-0,00000036D
\]

\[
\delta=\arcsin(\sin\varepsilon\sin L).
\]

Para el horario se obtiene la ascensión recta con \(\operatorname{atan2}(\cos\varepsilon\sin L,\cos L)\), respetando el cuadrante, se convierte a horas y se calcula \(E=q/15-RA\). Se normalizan las vueltas completas y se expresa \(E\) en minutos.

**Derivación propia del horario civil**, con longitud λ positiva al este y huso \(TZ=-5\):

\[
t_{\text{tránsito}}=720-4\lambda-E+60TZ.
\]

El resultado está en minutos desde las 00:00 locales. Se itera evaluando δ y E en ese instante, convertido a UTC. Para obtener JD se empleó el instante UTC: días desde 1970-01-01 más 2440587,5.

Comprobación de los días contiguos:

| Ciudad | 3 nov: distancia cenital | 4 nov | 5 nov | 6 nov |
|---|---:|---:|---:|---:|
| Juliaca | 0,2895° | **0,0187°** | 0,3227° | 0,6223° |
| Puno | 0,6357° | 0,3275° | **0,0235°** | 0,2761° |

Al culminar el Sol, la distancia cenital es \(|\varphi-\delta|\). Estas fechas minimizan esa distancia en el entorno calculado. **No se exige una coincidencia matemática exacta entre el centro solar y el cenit durante el tránsito de un día civil:** la declinación cambia continuamente y el Sol tiene un disco de extensión finita.

### 2.3. Control documental y texto recomendado

[Andina, 6 de noviembre de 2023](https://andina.pe/agencia/noticia-dias-sin-sombra-noviembre-conoce-las-fechas-y-horas-del-paso-cenital-del-sol-peru-961820.aspx), reproduce el calendario atribuido al IGP: **Puno, 5 de noviembre de 2023, 11:23 a. m.** Cita: “5 de noviembre: Puno 11:23 a.m.” Es una reproducción periodística oficial, no la tabla original del observatorio.

El mismo cálculo para 2023 selecciona el 5 de noviembre en Puno y el 4 en Juliaca. Esta concordancia sirve de control, no convierte el resultado de 2026 en un comunicado del IGP.

**Texto propuesto para 2026:** «En Juliaca, alrededor del 4 de noviembre, y en Puno, alrededor del 5, el Sol pasa muy cerca del cenit al mediodía solar: un poste vertical proyecta una sombra lateral mínima. Las fechas dependen del año y del lugar».

**Aplicación didáctica propia:** trabajar con la sombra de una varilla y el suelo horizontal; no observar directamente el Sol. No decir «todas las sombras desaparecen», «ocurre exactamente a las 12» ni fijar la misma fecha para todos los años. Este informe da una fecha anual por ciudad, como pide el encargo; no desarrolla el segundo paso del año.

## 3. Euler, Ceva y Menelao: aplicaciones fuera de la geometría escolar

### 3.1. Ceva: uso documentado en investigación de robótica

**Veredicto: CONFIRMADO en el alcance del resumen primario; propuesta de reemplazo.**

**Fuente:** Hodjat Pendar, Maryam Mahnama y Hassan Zohoor, [“Singularity analysis of parallel manipulators using constraint plane method”](https://www.sciencedirect.com/science/article/abs/pii/S0094114X10001576), *Mechanism and Machine Theory* **46(1), 33–43, enero de 2011**. [DOI 10.1016/j.mechmachtheory.2010.08.012](https://doi.org/10.1016/j.mechmachtheory.2010.08.012).

El artículo desarrolla un método geométrico basado en Ceva para identificar configuraciones singulares de ciertos manipuladores paralelos. Cita: “CPM is a methodical technique based on the famous Ceva plane geometry theorem.”

**Redacción propuesta:** «Un método publicado en robótica usa el teorema de Ceva para analizar posiciones especiales en las que ciertos robots de plataforma pierden restricciones de movimiento. Reconocer esas configuraciones ayuda a estudiar cómo puede moverse el mecanismo».

**Alcance:** se recuperaron el resumen y extractos editoriales indexados; el acceso directo devolvió bloqueo. Esto acredita un uso en investigación, no una instalación industrial específica ni una prueba de que el método funcione para cualquier robot. No afirmar que Ceva, por sí solo, garantiza la seguridad de un robot.

La conexión escolar que conviene explicar es **la concurrencia de rectas**. La mecánica detallada pertenece a la fuente, no hace falta trasladarla completa a la ficha.

### 3.2. Recta de Euler y Menelao

**Veredicto: NO SE ENCONTRÓ** una aplicación concreta fuera de la geometría escolar que reuniera caso identificable, vínculo explícito con el resultado y fuente primaria suficiente para recomendarla.

No se recomienda rellenar con «se usa para construir edificios», «sirve en cualquier cámara» o «se utiliza en ingeniería» sin identificar el procedimiento. Tampoco confundir la **recta de Euler de un triángulo** con la fórmula de Euler de poliedros, el pandeo de Euler, sus ecuaciones de fluidos o la fórmula compleja.

**Decisión editorial:** mantener una motivación matemática honesta o buscar otro hecho real de la idea. La ausencia de un caso recuperado no justifica negar aplicaciones posibles.

## 4. Errores de trigonometría

**Resultado general: evidencia útil, pero cobertura parcial de 5.º y postulantes peruanos.**

### 4.1. Ecuaciones, valores y periodicidad: Bolema

**Fuente primaria:** Teresa Castro y Andrea Cárcamo, [“Errores en la Resolución de Ecuaciones Trigonométricas: un Estudio Exploratorio con Estudiantes de Primer Año de Ingeniería”](https://www.scielo.br/j/bolema/a/YjNnLWWKfbN9ByDFHzCvwWH/?format=pdf), *Bolema* **37(75), 336–351, 2023**. [DOI](https://doi.org/10.1590/1980-4415v37n75a16). Tabla 1 y ejemplos.

**Muestra:** 60 estudiantes de ingeniería, primer año, con instrucción previa; tres tareas, 60 minutos.

| Ítem, descrito sin reproducir el examen | Respuesta correcta | Respuesta errónea | Omitida |
|---|---:|---:|---:|
| Tarea 1: comprobar una solución propuesta con π/3 | 23/60 = 38,3 % | 35/60 = 58,3 % | 2/60 = 3,3 % |
| Tarea 2: restricciones de una ecuación trigonométrica fraccionaria | 13/60 = 21,7 % | 32/60 = 53,3 % | 15/60 = 25,0 % |
| Tarea 3: resolver una ecuación con coseno y ángulo doble | 25/60 = 41,7 % | 23/60 = 38,3 % | 12/60 = 20,0 % |

Redondeo propio; el original imprime 21,6 y 41,6.

Se documentan identidades inventadas, valores notables incorrectos y soluciones que omiten periodicidad. Cita: “solo el ángulo principal y no todas las soluciones existentes”.

**Límite:** 58,3 % describe errores de la tarea, no una identidad falsa específica. Se excluyen porcentajes de la figura 2 no legibles.

### 4.2. Ángulos orientados, signos y círculo–gráfica: PNA

**Fuente primaria:** Enrique Martín-Fernández, Luis Rico y Juan F. Ruiz-Hidalgo, [“Conversions Between Trigonometric Representation Systems by Pre-service Secondary School Teachers”](https://funes.uniandes.edu.co/wp-content/uploads/tainacan-items/32454/1203740/Martin2022Conversiones.pdf), *PNA* **16(3), 237–263, 2022**. [DOI](https://doi.org/10.30827/pna.v16i3.21957).

**Muestra:** 72 futuros profesores de matemática de secundaria de una universidad pública española, curso 2016–2017. Se analiza el ítem 3: trasladar un punto de la circunferencia unitaria a la gráfica del coseno y explicar el coseno correspondiente.

| Indicador del mismo ítem | Resultado publicado | Qué permite detectar |
|---|---:|---|
| Representación del ángulo como orientado | 45,83 % | Si el giro tiene orientación y posición, no solo una abertura aguda. |
| Estrategia métrica, tabla 3 | 25 % | El uso de longitudes o razones sin conservar el signo negativo del coseno. |
| Confusión de la gráfica del seno con la del coseno | 22,22 % | Desconexión entre coordenadas y representación funcional. |

Cita breve: “without expressing the negative value of the cosine”.

**Límite:** estas categorías no son errores independientes sumables. La muestra no es de escolares. El estudio aporta evidencia sobre orientación, signo y representaciones; no ofrece por ello una tasa peruana de error al convertir grados a radianes.

### 4.3. Antecedente peruano de 5.º: qué sí y qué no ofrece

**Fuente primaria consultada:** Jesús Vílchez Guizado, [*La enseñanza de las funciones trigonométricas en el quinto grado de educación secundaria*](https://tesis.pucp.edu.pe/server/api/core/bitstreams/b20b3514-c14b-45c1-9096-143f544f4257/content), tesis de maestría, PUCP, **2005**; aplicación en **2000**, Huánuco. No confundir el año de la tesis con su incorporación al repositorio en 2011.

Dos aulas seleccionadas sin muestreo probabilístico: experimental **40**, control **41** en el postest. La tabla 3 registra **42** en el pretest del control; no se igualaron silenciosamente esos denominadores.

La tabla 4 ofrece rendimiento por niveles: aplicación **64 % experimental / 55,5 % control**, y resultado global **68,5 % / 59,4 %**. La prueba de prerrequisitos señala problemas con funciones y simetrías. Cita breve: “identificar los puntos simétricos en el plano”.

**Límite:** esos porcentajes agregados no identifican cuántos confundieron un radián, una razón o un signo de cuadrante. Tampoco este diseño aislado acredita que la propuesta causaría la misma mejora en la app.

### 4.4. Lo que queda sin acreditar y cómo usar lo encontrado

**NO SE ENCONTRÓ, en las fuentes recuperadas, una tabla comprobada de ítems y porcentajes que cubra conjuntamente razones, posición normal, reducción al primer cuadrante y radianes para 5.º o postulantes peruanos.** Se buscaron PNA, Bolema y repositorios peruanos; localizar una tesis no basta para atribuirle datos que no presenta.

Propuesta propia para un diagnóstico breve; **sin porcentajes adjudicados**:

| Tema | Tarea propuesta | Error que distinguiría | Respuesta o criterio |
|---|---|---|---|
| Razón trigonométrica | Dar un triángulo rectángulo rotado, señalar θ y pedir sen θ. | Identificar «opuesto» por la posición del dibujo. | Opuesto a θ / hipotenusa, aunque se rote la figura. |
| Posición normal | Dibujar −π/3 desde el semieje x positivo. | Ignorar el sentido del giro. | Giro horario; lado final en el cuarto cuadrante. |
| Reducción | Comparar sen(5π/6) y sen(π/6), y después sus cosenos. | Conservar la magnitud y perder el signo. | Senos iguales; cosenos de signos opuestos. |
| Radián | Un arco mide 6 cm y el radio 3 cm: explicar el ángulo. | Convertir automáticamente la longitud en grados. | θ = s/r = 2 rad; la razón no depende de la unidad común de longitud. |
| Representaciones | Situar en y = cos θ el valor asociado a θ = 4π/3. | Confundir el punto de la circunferencia con el de la gráfica. | Circunferencia: (−1/2, −√3/2); gráfica: (4π/3, −1/2). |

Pedir una razón breve después de elegir. Una respuesta incorrecta aislada puede deberse a lectura, cálculo o desconocimiento; no clasificar automáticamente toda falla como concepción estable.

## 5. Errores de química y física: evidencia por ítem

Los porcentajes siguientes son de las muestras originales. No se combinaron en un promedio internacional ni se trasladaron a Perú. Los enunciados se describen o parafrasean: no se reproduce una batería completa.

### 5.1. Mol: confundir cantidad de sustancia con masa

**Fuente primaria:** C. Furió, R. Azcona, G. Guisasola y E. Mujika, [“Concepciones de los estudiantes sobre una magnitud «olvidada» en la enseñanza de la química: la cantidad de sustancia”](https://ensciencias.uab.cat/article/download/v11-n2-furio-azcona-guisasola-etal/2433/21550), *Enseñanza de las Ciencias* **11(2), 107–114, 1993**, [DOI](https://doi.org/10.5565/rev/ensciencias.4525). PDF primario abierto.

La **prueba 2**, tabla II, pide comparar masas de cobre y azufre para obtener igual número de átomos, dada una relación de masas atómicas 2:1. Centros de secundaria de Guipúzcoa, España:

| Grupo | n de la tabla | Respuesta correcta: doble masa de Cu | Distractor: doble masa de S |
|---|---:|---:|---:|
| 3.º BUP con química | 191 | 48,2 % | 40,8 % |
| COU de química, Q1 | 142 | 51,4 % | 42,2 % |

Cita: “el mismo número de átomos”. Es una tarea sobre el fundamento del mol, no un test de memorizar el número de Avogadro.

**Límite:** no confundir el tamaño de cada grupo con el total de participantes de todas las pruebas. No es un estudio peruano ni reciente.

**Propuesta propia:** representar partículas y masas antes de aplicar \(n=m/M\); comparar igual masa, igual cantidad de sustancia e igual número de entidades especificadas.

### 5.2. Estequiometría: masa del gas y fórmula molecular

**Fuente primaria:** Abdul Karim, [*Identifikasi Miskonsepsi Siswa pada Konsep Stoikiometri Menggunakan Tes Four-Tier Multiple-Choice (4TMC) di SMA Negeri 8 Kota Tangerang Selatan*](https://repository.uinjkt.ac.id/dspace/bitstream/123456789/51455/1/Abdul%20Karim_1113016200009%20%28watermark%29.pdf), tesis, UIN Syarif Hidayatullah Jakarta, **2020**. Datos: octubre–noviembre de 2019.

**Muestra:** 140 alumnos de grado XI, cuatro aulas de un centro indonesio, selección intencional. Instrumento de cuatro niveles que combina respuesta, explicación y confianza. Se consultaron tablas 4.2–4.3 y discusión; traducción/paráfrasis propia.

| Ítem | Concepción identificada | Resultado |
|---|---|---:|
| 1, sistema cerrado con reacción de HCl y CaCO₃ | Omitir la masa del gas y considerar que disminuye la masa total. | **22/140 = 15,71 %**, patrón B–B; confianza media 4,90. |
| 21, fórmula a partir de relaciones de cantidad de sustancia | Interpretar índices como proporciones de masas, confundiendo fórmula molecular y relación más simple. | **21/140 = 15,00 %**, patrón C–B; confianza media 4,78. |

Cita breve: “jumlah sampel sebanyak 140 siswa”.

**Límite:** los porcentajes corresponden a patrones específicos de respuesta y razón, no a todos los fallos del tema.

**Propuesta propia:** usar balances de partículas y masa en una representación. El ejemplo del recipiente cerrado es un problema de análisis, no una instrucción para que el alumno mezcle reactivos y selle un recipiente.

### 5.3. Enlace químico: moléculas de sal y fuerzas entre partículas

**Fuente primaria:** Kim-Chwee Daniel Tan y David F. Treagust, [“Evaluating students’ understanding of chemical bonding”](https://repository.nie.edu.sg/server/api/core/bitstreams/3f88f91c-5c5b-4f71-98ab-62d68b12e6d8/content), *School Science Review* **81(294), 75–84, septiembre de 1999**.

**Muestra:** 119 alumnos de Secondary Four, 15–16 años, Singapur, abril de 1998. Nueve ítems con respuesta y justificación. Tabla 3:

| Ítem | Concepción detectada | Porcentaje publicado |
|---|---|---:|
| 1, estructura de NaCl | Considerar que el sólido está formado por moléculas. | **80,4 %** |
| 2, alto punto de fusión de SiC | Explicarlo por fuerzas «intermoleculares» fuertes. | **61,8 %** |
| 8, cambio de estado de una sustancia molecular | Afirmar que se rompen enlaces covalentes. | **21,4 %** |

Cita: “Covalent bonds are broken when a substance changes state”.

**Límite:** se contabilizaron respuestas con las dos partes completas; el denominador efectivo puede variar por ítem. No convertir cada porcentaje en un número de alumnos multiplicándolo automáticamente por 119.

**Propuesta propia:** contrastar red iónica, red covalente y sustancia molecular antes de explicar fusión o ebullición. No usar un mismo dibujo de moléculas separadas para los tres casos.

### 5.4. MRUV y gráficas: pendiente, altura y área

**Fuente primaria:** Robert J. Beichner, [“Testing student interpretation of kinematics graphs”](https://moodle2.units.it/pluginfile.php/732262/mod_resource/content/1/TUG%20-K%201994.pdf), *American Journal of Physics* **62(8), 750–762, 1994**. Copia del artículo original alojada por la Universidad de Trieste.

**Muestra final:** 524 estudiantes de secundaria y universidad de EE. UU., después de instrucción; TUG-K de 21 ítems. No confundirla con los 895 participantes de las fases de desarrollo. Tabla III:

| Ítem | Qué se pide | Acierto |
|---|---|---:|
| 5 | Obtener una pendiente cuando la recta pasa por el origen. | **73 %** |
| 6 | Obtener aceleración de una gráfica velocidad–tiempo cuya recta no pasa por el origen. | **25 %** |
| 17 | Obtener velocidad de una gráfica posición–tiempo cuya recta no pasa por el origen. | **21 %** |
| 4 | Interpretar el área de una gráfica velocidad–tiempo para obtener distancia en el caso planteado. | **28 %** |

Cita breve: “slope/height confusion”.

**Límite:** un porcentaje de acierto no identifica por sí solo la razón de todos los fallos; se requiere la opción o explicación del alumno.

**Propuesta propia:** pedir la misma pendiente antes y después de trasladar verticalmente una recta. En una gráfica v–t, distinguir desplazamiento como área con signo y distancia como integral de \(|v|\).

### 5.5. Caída libre y fuerzas: FCI original de 1992

**Fuente primaria:** David Hestenes, Malcolm Wells y Gregg Swackhamer, [“Force Concept Inventory”](https://gwern.net/doc/science/physics/1992-hestenes.pdf), *The Physics Teacher* **30, 141–158, marzo de 1992**. Tablas III y V; cuestionario anexo.

Grupo escolar **Arizona Regular: postest n = 612**, 15 docentes. Columna AZ–R, versión original:

| Ítem | Situación y diagnóstico | Resultado |
|---|---|---|
| 3 | Dos bolas de distinta masa salen horizontalmente de una mesa con igual rapidez: ¿dónde llegan? | **35 %** acierta; **22 %** elige B y **35 %** D, alternativas vinculadas a caída dependiente de masa. |
| 11 | Dos estudiantes en sillas se empujan: comparar las fuerzas mutuas. | **33 %** acierta; **53 %** elige la fuerza mayor del participante más pesado y activo. |
| 17 | Explicar por qué aumenta la rapidez de una piedra al caer. | **60 %** acierta; **18 %** atribuye el aumento principalmente a que la gravedad se intensifica al acercarse al suelo. |

Cita: “heavier objects fall faster”.

**Límite:** n es de postest; no atribuirlo sin más al pretest. No mezclar estos números de ítem con versiones posteriores del FCI.

**Propuesta propia:** separar fuerza y aceleración; comparar cuerpos en un modelo con resistencia del aire despreciable y campo gravitatorio aproximadamente uniforme. Representar los pares de interacción sobre cuerpos distintos.

### 5.6. Energía: confundir rapidez, componentes y trabajo

**Fuente primaria:** Mary Jane Brundage, Alexandru Maries y Chandralekha Singh, [“Using the Energy and Momentum Conceptual Survey to investigate progression in student understanding from introductory to advanced levels”](https://journals.aps.org/prper/pdf/10.1103/PhysRevPhysEducRes.19.020132), *Physical Review Physics Education Research* **19, 020132, 19 de septiembre de 2023**. [DOI](https://doi.org/10.1103/PhysRevPhysEducRes.19.020132).

Universidad pública estadounidense, enseñanza principalmente expositiva. Aquí se usa únicamente el **postest introductorio: n = 336**; no se mezcla con los 42 estudiantes del postest avanzado.

| Ítem EMCS | Situación | Resultado introductorio |
|---|---|---|
| 8 | Elevar un bloque la misma altura, verticalmente o por una rampa sin fricción, con velocidad constante en cada recorrido. | **45 %** acierta; **33 %** considera menor el trabajo de la tensión por la rampa. |
| 22 | Tres lanzamientos con igual rapidez inicial y diferente dirección: comparar rapidez a una misma altura. | **29 %** acierta; **39 %** ordena según las componentes verticales iniciales. |

Cita breve: “ranked the speeds”.

**Propuesta propia:** fijar el sistema y las condiciones antes de usar conservación de energía. Para el segundo caso, sin resistencia del aire, \(v^2=v_0^2-2g\Delta h\): la rapidez a igual altura no depende del ángulo inicial, siempre que todos alcancen esa altura.

## 6. Recomendaciones para trasladar la investigación a la app

Estas son propuestas de diseño de esta auditoría, no resultados experimentales sobre Mesa de Estudios:

1. **Guardar qué se preguntó, a quién y cuándo.** Una ficha que diga «el 80 % se equivoca» sin población, instrumento y contexto no es reutilizable.
2. **Separar respuesta de explicación.** Preguntar por la opción y después por su razón permite distinguir azar, error de cálculo y modelo conceptual.
3. **No sumar categorías incompatibles.** Aciertos, omisiones, errores por tarea y concepciones por combinación respuesta–razón son medidas distintas.
4. **Usar los porcentajes para seleccionar qué investigar, no para etiquetar al alumno.** Las muestras extranjeras y antiguas justifican probar una dificultad; no predicen su frecuencia local.
5. **Medir los diagnósticos propios.** Registrar recuentos y denominadores por ítem, curso y versión. Reportar «8 de 30 en este piloto», sin convertirlo en «los postulantes peruanos».
6. **Conservar las condiciones físicas.** «Sin fricción», «sin resistencia apreciable del aire», «sistema cerrado», «misma altura» o «entidad especificada» forman parte del razonamiento correcto.
7. **Mantener separadas evidencia y adaptación.** Los ítems propios de este informe no están validados por el hecho de inspirarse en una investigación.

## 7. Cierre de alcance

Los cinco pendientes fueron investigados y documentados. Quedan explícitamente abiertos: el facsímil periodístico de Vancouver; una tabla original del IGP de 2026 para ambas ciudades; aplicaciones concretas de la recta de Euler y Menelao; y porcentajes por error para la población peruana precisa solicitada en trigonometría. En los demás casos se entrega la evidencia recuperada con su alcance y las propuestas correspondientes.

No se introdujeron resultados inventados para cerrar esos vacíos.
