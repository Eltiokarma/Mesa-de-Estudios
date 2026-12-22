# Auditoría del laboratorio: contenido y dimensión de las mesas (22 dic 2026)

Encargo de Gerson: auditar el contenido de las mesas del laboratorio y decidir, mesa por mesa, si se explica mejor en 2D o en 3D. Rama `claude/auditoria-contenido-lab`, sobre `claude/admiring-pascal-iy5wnz` (las 52 mesas de la «Mesa 7»). No está integrada a `main`.

Los informes completos de cada curso (con las cuentas recalculadas, las capturas que se abrieron y lo que no se miró) están en `herramientas/auditoria-lab/informes/`. Este documento es el resumen que decide.

Página privada para recorrerla con capturas y probar la muestra 2D: <https://claude.ai/artifact/HgpZURs1dc5ai5daJDV7x3>. La lista de las 834 mesas que mostraba el laboratorio al auditar (736 en 2D y 98 en 3D, contando el juego de cada idea) está en `herramientas/auditoria-lab/mesas.tsv`.

> **Actualización, 22 dic por la tarde.** Gerson aprobó publicar las 28 mesas listas y corregir las otras 24 con las recomendaciones de esta auditoría. Las 24 ya están corregidas en esta rama: el detalle, con lo que queda abierto, está en la **sección 11**. Las secciones 1 a 10 cuentan la auditoría como se hizo, antes de esas correcciones.

## 1. Resumen

- **Las 52 mesas de la Mesa 7:** se miraron una por una en el navegador (todos los casos, giradas, y parte en tema oscuro) y se recalcularon aparte dos o más casos de cada una. **No se encontró ningún número mal.** Los problemas son de sentido, de rótulos al girar y de Predice adelantadas.
- **Dimensión:** 16 piden 3D, 16 piden 2D y 20 tienen casos de las dos clases (una parte vive en un plano y otra necesita volumen).
- **Estado del contenido:** 16 listas para aprobar tal cual, 12 listas con un pulido menor a la vista, 14 esperan una decisión tuya (Regla 3 o una de las nueve preguntas) y 10 tienen algo por corregir antes.
- De las 16 listas, 12 además están en la dimensión correcta (3D o «las dos»); las otras 4 son correctas pero su idea vive en un plano.
- **Se corrigieron** 57 problemas en 37 unidades, con un commit por unidad (sección 8).
- **El resto del laboratorio (barrido ligero):** 782 mesas en 8 cursos, vistas como abren, con su texto. 23 cambiarían de dimensión y 55 tienen un problema de sentido de gravedad media o alta (sección 6).
- **La muestra 2D:** `fisica.movimiento-rectilineo` tiene ahora «La pista y su gráfica» (id `pista-y-grafica-2d`) junto a la mesa 3D, con el mismo motor (sección 5).

### Cómo se decidió la dimensión

La pregunta fue una sola: **¿qué se pierde si la mesa se mira desde una vista fija?** Si no se pierde nada (la idea vive en un plano o en una recta: plano cartesiano, gráficas, MRU, barras, conteos en fila), el veredicto es 2D, aunque la escena 3D esté bien hecha. Si girar o la profundidad muestran algo de la idea (un cuerpo, tres direcciones perpendiculares, una cara escondida), es 3D. «Las dos» quiere decir que unos casos de la mesa son de un tipo y otros del otro: ahí lo razonable es partirla más adelante, no rehacerla entera.

## 2. Lo que hay que cambiar primero

### Por corregir antes de aprobar

- **quimica.materia-y-energia** · «Separar o transformar» (2D): Ciencia: al destilar con 30 o 40 g de sal en 70 o 60 g de agua no toda se disuelve (36 g por 100 g de agua) y la escena la dibuja disuelta.
- **quimica.recursos-naturales** · «Cuatro instalaciones por dentro» (las dos): «Hierve el residuo» a 400 °C: el residuo es justo lo que no hierve en la torre. El tanque del queroseno queda escondido.
- **algebra.funciones** · «El recipiente que dibuja su gráfica» (las dos): Al girar, la pizarra con la gráfica h(V) queda de canto o se ve por detrás, con la curva al revés.
- **algebra.matrices-y-determinantes** · «Cuatro cajas y su determinante» (3D): La matriz A y los números de u y v no se ven: el alumno no puede comprobar el determinante.
- **algebra.numeros-complejos** · «Cuatro lugares del plano complejo» (las dos): El puente no dice qué ecuación es y la unidad no enseña cuadráticas con raíces complejas. Además, el caracol (pregunta abierta).
- **algebra.programacion-lineal** · «Cinco negocios bajo un techo» (3D): Las restricciones no se ven escritas ni se dice qué cuentan x e y. Además, la mesa del techo (pregunta abierta).
- **trigonometria.angulos-en-posicion-normal** · «Del faro al robot» (2D): Los ejes no llevan nombre ni sentido, y la lectura da la x e y del punto que viaja mientras los controles dicen otra cosa.
- **trigonometria.coordenadas-polares-y-complejos** · «Un largo y un giro» (las dos): Tres controles no hacen nada según el caso y la escalera no dice que el escalón k es zᵏ.
- **trigonometria.funciones-trigonometricas** · «Cuatro lugares, una misma onda» (las dos): Al girar se ve el papel por detrás y la escena queda vacía; el reto 4 no se puede cumplir con 10 de 32 combinaciones de B y C.
- **razonamiento-matematico.juegos-recreativos** · «Dados y cerillas en el espacio» (3D): El caso «Cerillas» (tetraedro) no enseña lo de la idea 6 (cuadrados en cuadrícula) y su control «Arriba» no hace nada.

### Esperan una decisión tuya

- **fisica.fisica-moderna** · «Luz que arranca electrones» (2D): Regla 3: el «Reflector rojo» es la Predice de la idea 1 con los mismos números.
- **fisica.mruv-y-caida-libre** · «Fotos de un movimiento» (2D): Regla 3: el caso Pista rotula «a = −5 m/s²», el signo que pregunta la Predice de la idea 1.
- **fisica.ondas-electromagneticas** · «La misma onda en cinco lugares» (3D): Regla 3: la antena abre con «f = 100 MHz · λ = 3 m», la Predice de la idea 3 (el glosario y otra mesa usan el mismo par).
- **fisica.termodinamica** · «La misma energía, cinco destinos» (2D): Regla 3: el Baño de agua muestra Q = W con ΔU = 0, la Predice de la idea 4. Y el color de W y ΔU (pregunta abierta).
- **quimica.funciones-organicas** · «Seis olores, seis grupos» (3D): Regla 3 en parte: la acetona rotulada «cetona» adelanta la Predice de la idea 2.
- **quimica.hidrocarburos** · «Modelos sobre la mesada» (3D): Regla 3: la lectura dice «El doble del eteno no gira», la Predice de la idea 5.
- **quimica.mol-y-composicion** · «El mostrador de los moles» (las dos): Regla 3: «Igual masa» deja ver el principio de la Predice de la idea 2.
- **algebra.sistemas-de-ecuaciones** · «Tres planos en cinco lugares» (3D): El azul de la tercera ecuación está fuera de la paleta y la mesa vecina pinta las ecuaciones con otros colores (pregunta abierta).
- **aritmetica.mcd-y-mcm** · «¿MCD o MCM? Cinco escenas» (las dos): La mesa vieja «Ladrillos que arman un cubo» repite la escena nueva (pregunta abierta).
- **aritmetica.mezclas-y-aleaciones** · «La media en equilibrio» (2D): Es una palanca en un plano. Falta el caso de examen con dos concentraciones intermedias (pregunta abierta).
- **geometria.areas-poligonales** · «Superficies que se cortan» (las dos): La cometa responde el método de la Predice de la idea 4 y llama b y h a lo que la unidad llama d₁ y d₂ (pregunta abierta).
- **trigonometria.razones-trigonometricas-agudas** · «El triángulo escondido» (las dos): Regla 3: el reto 2 es el mismo objeto y la misma pregunta que la Predice de la idea 1.
- **trigonometria.recta-en-el-plano** · «La pendiente en cinco lugares» (2D): Regla 3: deja ver que la recta vertical no tiene pendiente (Predice de «pendiente»). Vista desde atrás, la recta parece de pendiente contraria.
- **razonamiento-matematico.razonamiento-inductivo** · «Cinco patrones que crecen» (3D): Los retos heredados de «El cubo que crece» cambiaron de posición (pregunta abierta).

### Regla 3: mesas que dejan ver la respuesta de una Predice

El laboratorio se puede abrir antes de hacer la idea (queda libre: `app/teoria.js`, comentario de la prueba de entrada), así que una mesa que abre con el caso de una Predice la responde. Pasa, entera o en parte, en estas mesas; cada informe trae la Predice exacta y una propuesta:

- **fisica.fisica-moderna:** adelanta la Predice de la idea 1 (`fotoelectrico`). La Predice pregunta qué pasa con luz roja de 4,5 × 10¹⁴ Hz (hf = 1,86 eV) sobre sodio si la lámpara brilla diez veces más. El montaje «Reflector rojo» es esa misma situación con los mismos números: la lectura dice «Reflector: nada» a cualquier brillo, y el reto 1 y su «bien»…
- **fisica.mruv-y-caida-libre:** adelanta en parte la Predice de la idea 1 (`aceleracion`): pregunta el signo de la aceleración de una combi que frena (−3 m/s²) y el caso Pista rotula «a = −5 m/s²» con la flecha hacia atrás; otros números, la misma respuesta. Las de las ideas 5 y 6 están cuidadas (en la Luna cae un solo cuerpo; la pelota no muestra a). La idea…
- **fisica.ondas-electromagneticas:** adelanta la Predice de la idea 3 (`espectro`): «Una radio FM transmite con f = 100 MHz. ¿Qué longitud de onda tiene su señal?» (3 m). El primer caso de la mesa, el que se ve al abrir, rotula «λ = 3 m» y su lectura dice «f = 100 MHz · λ = 3 m». Las de las ideas 1 y 2 (llega en el vacío, todas a c) las roza la consigna («La onda…
- **fisica.termodinamica:** adelanta la Predice de la idea 4 (`cuatro-procesos`): «Un gas ideal se expande lentamente con su temperatura fija y hace 400 J de trabajo. ¿Cuánto calor recibe?». El caso Baño de agua lo muestra con otros números («Q = ΔU + W: 30,9 J = 0 J + 30,9 J») y el «bien» del reto 1 lo dice («ΔU = 0 y Q = W»). El comentario del glosario…
- **quimica.funciones-organicas:** adelanta en parte la Predice de la idea 2 (aldehído-cetona), que pregunta qué es un C=O en el carbono del medio: el quitaesmalte muestra un C=O entre dos carbonos rotulado «cetona», y el `bien` del reto 5 dice la regla entera («En el extremo es aldehído; entre dos carbonos, cetona»). Las de las ideas 1, 3 y 4 (ciclohexanol,…
- **quimica.hidrocarburos:** adelanta la Predice de la idea 5 («¿puede el cis volverse trans solo con girar?»): la lectura del primer caso dice «El doble del eteno no gira» y el `bien` del reto 5, «para girar su doble enlace habría que romper una parte». Roza la de la idea 3 (los seis enlaces del benceno): el modelo los dibuja iguales, con el aro, pero no…
- **quimica.mol-y-composicion:** adelanta en parte la Predice de la idea 2 («18 g de agua y 18 g de azúcar, ¿dónde hay más moléculas?»): «Igual masa» muestra, para cualquier m, que el agua trae unas 19 veces más moles que el azúcar (5,56 contra 0,29). No se puede poner justo 18 g (m va de 10 en 10), pero el principio y la razón quedan a la vista. Las Predice…
- **algebra.numeros-complejos:** adelanta el mecanismo de la Predice de la idea 2 (ver «Preguntas abiertas»): en el piso 2 el rótulo y la lectura muestran que dos giros de 90° dejan −z. No muestra el caso literal (z nunca es 1, porque b empieza en 1). No adelanta las de las ideas 1 (una resta), 3 (z · z̄: el lago no multiplica) ni 5 (cuántos u cumplen u⁴ = 1;…
- **aritmetica.analisis-combinatorio:** adelantaba la Predice de la idea 3 («5 personas en una mesa redonda» → 24) porque la mesa abría con n = 5 y «Mesa redonda» mostraba «120 ÷ 5 = 24 rondas» con un toque; con n = 5 y r = 2 la cola da 5 · 4 = 20, la respuesta de la Predice de la idea 5. Mitigado (ver abajo), no eliminado: n = 5 sigue al alcance del control.
- **geometria.areas-poligonales:** adelanta la Predice de la idea 4 (cometa de 90 cm por 60 cm, varillas a escuadra que no se cruzan por el medio). El caso «Cometa» es el mismo objeto con la misma condición, su lectura escribe «S = b · h ÷ 2» y el corte la arma como medio rectángulo: descarta las tres opciones falsas (5 400, «no se puede: no es un rombo», 1…
- **geometria.proporcionalidad-y-semejanza:** adelanta en parte la Predice de la idea 5 (área de figuras semejantes: «lados a la mitad, ¿qué parte del área?» → la cuarta parte), porque en Linterna y Maqueta la lectura dice de entrada «Altura × 2 … Área × 4» y el reto 6 lo remata («4 veces el área, no el doble»). Es la relación inversa con otro objeto, y la mesa es…
- **trigonometria.razones-trigonometricas-agudas:** adelanta la Predice de la idea 1 («miras desde α, entre la escalera y la pared: ¿cuál es el cateto opuesto?» → el piso): es el mismo objeto y la misma pregunta que el reto 2 («En la escalera, haz que el piso sea el cateto opuesto») y su «bien» da la respuesta. También muestra el principio de la Predice de la idea 2 (el cociente…
- **trigonometria.recta-en-el-plano:** adelanta la Predice de la idea «pendiente» (¿pendiente de la recta por (2; 1) y (2; 5)? → no tiene, es vertical): con Δx = 0 la lectura dice «Δx = 0: vertical, θ = 90° y no hay pendiente», y el reto 3 pide justo «una recta que no tenga pendiente» y explica por qué. La mesa vieja «Dos puntos en cualquier cuadrante» ya hacía lo…

Recomendación general: que ninguna mesa **abra** con el caso de una Predice de su unidad ni escriba la regla en la lectura; donde el caso es el corazón de la mesa (el caracol, la cometa), cambiar la Predice. No se cambió ninguna por cuenta propia, salvo análisis combinatorio y potenciación, donde bastaba mover el valor de partida o un texto de acierto.

### Piden 2D

- **fisica.fisica-moderna** · «Luz que arranca electrones»: Se comparan dos alturas (hf contra φ) y se cuentan electrones: cabe en un plano.
- **fisica.movimiento-rectilineo** · «La gráfica junto a la pista»: El movimiento va por una recta y su gráfica vive en un plano; la vista que enseña es «Desde arriba».
- **fisica.mruv-y-caida-libre** · «Fotos de un movimiento»: Las fotos de costado forman una gráfica plana; el giro solo pasa de una vista plana a otra.
- **fisica.termodinamica** · «La misma energía, cinco destinos»: Lo que enseña son dos columnas de energía: un gráfico de barras con las máquinas de escenario.
- **quimica.materia-y-energia** · «Separar o transformar»: Los seis montajes se ven enteros en un corte lateral; al girar no aparece nada nuevo.
- **quimica.nomenclatura-inorganica** · «Los iones que calzan»: Contar pernos y huecos ocurre en un plano: la vista desde arriba lo muestra todo.
- **quimica.reacciones-y-balance** · «La balanza de los átomos»: Balancear es contar átomos a cada lado: la cuenta vive en una fila.
- **aritmetica.estadistica** · «Cinco datos, cinco lugares»: Las cinco escenas comparan alturas o posiciones contra una misma línea; en perspectiva un vaso tapa a otro.
- **aritmetica.mezclas-y-aleaciones** · «La media en equilibrio»: Es una palanca: valores sobre una regla y un apoyo que camina. Al girar no aparece nada y el fondo tapa el apoyo.
- **geometria.circunferencia** · «La circunferencia en cinco lugares»: Los cinco teoremas viven en el plano de la circunferencia y la vista oblicua deforma los ángulos.
- **geometria.geometria-analitica** · «Lugares en el plano cartesiano»: Es el plano cartesiano; la propia mesa trae el botón «De frente, como en tu cuaderno».
- **geometria.longitud-y-areas-circulares** · «Cinco cosas redondas»: Cada medida vive en un plano (perfil o planta); en perspectiva los círculos se vuelven elipses.
- **geometria.proporcionalidad-y-semejanza** · «Triángulos semejantes en el espacio»: Los dos triángulos están en un plano vertical; al girar quedan de canto.
- **trigonometria.angulos-en-posicion-normal** · «Del faro al robot»: x, y, r y el cuadrante viven en un plano; al girar cambia dónde quedan «izquierda» y «fondo».
- **trigonometria.recta-en-el-plano** · «La pendiente en cinco lugares»: La pendiente es Δy ÷ Δx en un plano; girar solo deforma la inclinación que se ve.
- **razonamiento-matematico.certezas** · «Sacar a ciegas»: La idea es una cuenta en fila (lo que sale sin cumplir y la que obliga).

## 3. Tabla de las 52 mesas

Estado: **Lista** (se puede aprobar tal cual), **Lista con pulido** (correcta; queda un rótulo, un control o una vista por pulir), **Espera decisión** (correcta, pero depende de una decisión de Gerson) y **Por corregir** (hay algo de sentido o de ciencia que arreglar antes). «Corregido» cuenta lo que ya se arregló en esta rama; «queda» es lo que sigue abierto, con su gravedad más alta.

### Física

| Unidad | Mesa | Veredicto | Motivo | Problemas que quedan | Gravedad | Corregido | Estado |
|---|---|---|---|---|---|---|---|
| fisica-moderna | «Luz que arranca electrones» (`foto-3d`) | **2D** | Se comparan dos alturas (hf contra φ) y se cuentan electrones: cabe en un plano. | Regla 3, lo dicho arriba (+1 de pulido) | media | 3: El rótulo de la figura decía «Kmáx = 1,01 eV» y la lectura «Kmáx =…; En Tres metales el rótulo «φ = 5,6» del platino salía atenuado, como… | Espera decisión |
| movimiento-rectilineo | «La gráfica junto a la pista» (`pista-y-grafica-3d`) | **2D** | El movimiento va por una recta y su gráfica vive en un plano; la vista que enseña es «Desde arriba». | «Desde arriba», los rótulos del tiempo salen en escalera o en zigzag («10 s» abajo, «20 s» y «30 s» cada vez más arriba; en Piscina, «20 s» encima de…; Piscina, vista «La pista»: el rótulo «volvió» cae sobre el borde izquierdo (x = 0) y empuja «20 s» y «10 s» un renglón hacia arriba; «20 s» queda a…; La lectura da posiciones con dos decimales calculadas con un t que no es el que se lee: a «t = 13,5 s» dice «Frente en 203,12 m» (15 · 13,5 = 202,5);… (+5 de pulido) | media | no | Lista con pulido |
| mruv-y-caida-libre | «Fotos de un movimiento» (`fotos-3d`) | **2D** | Las fotos de costado forman una gráfica plana; el giro solo pasa de una vista plana a otra. | Regla 3 del caso Pista, lo dicho arriba (+5 de pulido) | media | no | Espera decisión |
| ondas-electromagneticas | «La misma onda en cinco lugares» (`onda-lugares-3d`) | **3D** | E, B y el avance son tres direcciones perpendiculares: en una vista fija una se aplasta. | Regla 3 de la antena, lo dicho arriba (+2 de pulido) | media | 1: Microondas, girado hacia atrás: la pared del fondo era opaca y tapaba… | Espera decisión |
| termodinamica | «La misma energía, cinco destinos» (`energia-3d`) | **2D** | Lo que enseña son dos columnas de energía: un gráfico de barras con las máquinas de escenario. | Regla 3 del Baño de agua, lo dicho arriba; W y ΔU sin color propio: ver «Preguntas abiertas». (+5 de pulido) | media | no | Espera decisión |

### Química

| Unidad | Mesa | Veredicto | Motivo | Problemas que quedan | Gravedad | Corregido | Estado |
|---|---|---|---|---|---|---|---|
| ambiente-y-quimica-aplicada | «Cinco maquetas del ambiente» (`maquetas-3d`) | **las dos** | La capa de ozono y el cerro ganan al girar; invernadero, smog y planta de agua son cortes laterales. | La consigna dice «cuenta lo que ves», pero a 360 px los 15 rayos infrarrojos y las 9 a 24 moléculas de CO₂ se montan unos sobre otros y no se pueden… (+5 de pulido) | media | no | Lista con pulido |
| biomoleculas-y-productos-naturales | «Del alimento a su molécula» (`alimento-3d`) | **3D** | Las hélices y el doblez de las cadenas solo se entienden girando. | solo pulido: Los rótulos «16 glucosas» y «enlace glucosídico» (y sus pares de los otros casos) flotan a la izquierda, sin… | baja | 1: El ADN y la hélice α salían enrollados hacia la izquierda (imagen en… | Lista |
| funciones-organicas | «Seis olores, seis grupos» (`seis-olores-3d`) | **3D** | La pirámide de la amina frente al C=O plano solo se distingue girando. | solo pulido: El reto 3 («Gira hasta ver una pirámide») se da por logrado con solo elegir «Pescado», sin girar; lo mismo… | baja | no | Espera decisión |
| hidrocarburos | «Modelos sobre la mesada» (`modelos-sobre-la-mesada`) | **3D** | El giro del etano, la silla del ciclohexano y el benceno plano son preguntas de espacio. | solo pulido: Mientras gira solo, la lectura puede decir «Etano a 60°: intermedia» por unos cuadros (59,6° se muestra como… | baja | 1: El texto alternativo decía el giro sin redondear mientras la… | Espera decisión |
| materia-y-energia | «Separar o transformar» (`separar-3d`) | **2D** | Los seis montajes se ven enteros en un corte lateral; al girar no aparece nada nuevo. | Destilar con 30 o 40 g de sal: en 70 o 60 g de agua solo se disuelven unos 25 y 22 g (36 g por cada 100 g de agua), y la escena dibuja todos los… (+3 de pulido) | media | no | Por corregir |
| mol-y-composicion | «El mostrador de los moles» (`moles-3d`) | **las dos** | Los volúmenes a escala (1 mol, 22,4 L junto a 18 mL) piden 3D; «Por elemento» es un gráfico de barras. | Regla 3, idea 2 (ver arriba); Al girar unos 130°, los rótulos de las balanzas de atrás se pisan y quedan atenuados («cobre» sobre «hierro», «azúcar» sobre «sal»;… (+3 de pulido) | media | 2: En «Igual masa» con m ≥ 110 g la columna de agua se salía del cuadro…; Texto alternativo en singular con más de un mol («2 mol de azúcar… | Espera decisión |
| nomenclatura-inorganica | «Los iones que calzan» (`iones-3d`) | **2D** | Contar pernos y huecos ocurre en un plano: la vista desde arriba lo muestra todo. | solo pulido: La lectura pone las tres cargas en carmín (+2, −1 y la suma), mientras los rótulos de la figura van en… | baja | 2: Con la vista inicial los pernos quedaban detrás del bloque del…; Texto alternativo «1 Ca²⁺ suman +2 y 1 OH⁻ suman −1» | Lista |
| reacciones-y-balance | «La balanza de los átomos» (`balanza-3d`) | **2D** | Balancear es contar átomos a cada lado: la cuenta vive en una fila. | Al girar unos 130° los rótulos de las moléculas se pisan («c: 1 H₂O» queda cortado por «b: 1 CO₂») y el decorado (la hornilla, la tabla del clavo)… (+3 de pulido) | media | 2: Reto 3 ya cumplido al entrar: «En el cohete, deja que sobre solo…; Texto alternativo «junto a el cohete», «junto a el clavo», «junto a… | Lista con pulido |
| recursos-naturales | «Cuatro instalaciones por dentro» (`plantas-3d`) | **las dos** | Torre y electrólisis ganan al girar; flotación y alto horno se leen igual en plano. | Ciencia de la torre: decir que a 400 °C «hierve el residuo» y a 0 °C «hierven los gases» sigue la tabla de la idea 1 (cada fracción con su «intervalo…; El deslizador muestra «100°C», sin espacio; la lectura y la figura sí ponen «100 °C»; En la torre, el tanque del queroseno queda escondido detrás de la torre y del tanque del residuo en la vista inicial: su rótulo flota encima del… (+4 de pulido) | media | 2: Lectura mal construida en los extremos: «Plato a 0 °C: hierve gases»…; De 325 °C para arriba el rótulo de la temperatura caía sobre… | Por corregir |

### Álgebra

| Unidad | Mesa | Veredicto | Motivo | Problemas que quedan | Gravedad | Corregido | Estado |
|---|---|---|---|---|---|---|---|
| ecuaciones-lineales-y-cuadraticas | «Cuatro ecuaciones que se tocan» (`ecuacion-3d`) | **las dos** | La bandeja que se dobla y se llena necesita volumen; el chorro, la balanza y el patio viven en un plano. | La mesa figura solo en la idea 4 («Completar el cuadrado»), pero de los cuatro objetos solo el patio completa el cuadrado; la balanza es de la idea 1… (+4 de pulido) | media | 1: La balanza en equilibrio se veía inclinada: con la vista de partida… | Lista |
| exponenciales-y-logaritmos | «¿Cuántos pasos hicieron falta?» (`pasos-3d`) | **las dos** | El papel que se dobla y el montón de granos ganan con el volumen; la pelota y el café son barras de una serie. | solo pulido: El control «b, fracción que queda (pelota y café)» no cambia nada en el papel ni en el tablero; la etiqueta… | baja | 3: Con n = 0 la lectura decía «2⁰ = 1 capas» y «1 granos», y la…; El rótulo del café redondeaba a un decimal («+1,9 °C») y la lectura a… | Lista |
| factorizacion | «Piezas que arman un bloque» (`bloque-3d`) | **3D** | Las piezas son volúmenes que giran y se reacomodan en un bloque: desde una sola vista no se ve cómo calzan. | ninguno | — | nada que corregir | Lista |
| funciones | «El recipiente que dibuja su gráfica» (`recipiente-3d`) | **las dos** | El recipiente gana con el volumen, pero la gráfica h(V), que es la función, es plana y al girar se pierde. | Al girar, la pizarra con la gráfica queda de canto o se ve por detrás, y la curva aparece al revés, como si h bajara al crecer V… (+2 de pulido) | media | 1: Mientras el agua entra sola, la lectura y el rótulo redondeaban V a… | Por corregir |
| matrices-y-determinantes | «Cuatro cajas y su determinante» (`cajas-volumen`) | **3D** | El determinante de 3 × 3 es un volumen con signo: el mazo que se inclina y el cartón que se aplasta no caben en un plano. | La consigna dice que u, v y w son las columnas de A, pero A no se ve en ningún lado y de u y v no se muestra ningún número (solo están en la… (+2 de pulido) | media | 1: La lectura separaba sus partes con «·», que en esta unidad es el… | Por corregir |
| numeros-complejos | «Cuatro lugares del plano complejo» (`lugares-3d`) | **las dos** | El puente (el arco que baja en a ± bi) y el caracol usan la profundidad; el lago y el patio son un plano. | El puente no dice qué ecuación es: el alumno ve un cable y un arco, y el reto le habla de «raíces reales», pero (x − a)² + b² = 0 no aparece en la… (+2 de pulido) | media | 1: Con /z/ grande (z = 3 + 3i) los peldaños se alargaban y el caracol se… | Por corregir |
| programacion-lineal | «Cinco negocios bajo un techo» (`cinco-negocios`) | **3D** | Z es una altura sobre cada plan: que el punto más alto caiga en una esquina se ve al girar. | Las restricciones tampoco se ven escritas: el alumno solo se entera de que existen cuando un plan «no se puede: falta harina». No hay cómo relacionar… (+2 de pulido) | media | 2: La mesa no mostraba la función objetivo: Z = 40x + 50y solo estaba en…; La descripción decía «de el gallinero» y «de el puesto de la feria»… | Por corregir |
| sistemas-de-ecuaciones | «Tres planos en cinco lugares» (`planos-lugares`) | **3D** | Tres planos y lo que comparten (un punto, una recta o nada) no se muestran en una vista fija. | El color de la tercera ecuación es un azul fijo escrito en la pieza, fuera de los cinco colores del sistema (ver «Preguntas abiertas»); Las dos mesas de la misma idea pintan las ecuaciones distinto: la nueva usa carmín, verde y azul; la anterior «Tres planos» (`alg-planos-3d`) usa… (+3 de pulido) | media | 1: La lectura decía «sin solución, se cortan de a dos» (regional) y «sin… | Espera decisión |

### Aritmética

| Unidad | Mesa | Veredicto | Motivo | Problemas que quedan | Gravedad | Corregido | Estado |
|---|---|---|---|---|---|---|---|
| analisis-combinatorio | «Contar sin listar» (`contar-sin-listar`) | **las dos** | El ropero usa tres ejes (polos × pantalones × pares); candado, cola, ronda y equipo se leen igual desde una vista fija. | solo pulido: En candado y cola la lectura no lleva color por variable («5 · 5 · 5 = 125» va en negro; en el ropero n es… | baja | 2: Con los valores de partida (n = 5, r = 3), un toque en «Mesa redonda»…; El reto 5 («justo 10 equipos») se cumplía solo al entrar a «Equipo»… | Lista |
| estadistica | «Cinco datos, cinco lugares» (`lugares-3d`) | **2D** | Las cinco escenas comparan alturas o posiciones contra una misma línea; en perspectiva un vaso tapa a otro. | En los vasos, de frente, el rótulo «2 cm» queda encima del vaso de 9 cm (el de 2 cm está detrás): hay que girar para saber cuál es cuál (+2 de pulido) | media | 2: El reto 1 («que el agua se empareje justo en 5 cm») se cumplía solo:…; Reto 2 del balancín: la tabla queda horizontal solo en un paso de… | Lista con pulido |
| magnitudes-proporcionales | «Cuatro parejas que cambian juntas» (`parejas-3d`) | **las dos** | El muro (obreros × horas × días) y la linterna necesitan profundidad; el tanque y los engranajes se ven igual de perfil. | En el muro, los rótulos «8 horas», «6 días» y «2 obreros» van apilados encima del bloque y no pegados a la arista que mide cada uno: no se sabe qué… (+2 de pulido) | media | 3: El reto 3 («que la rueda dorada dé justo 3 vueltas») se cumplía al…; Plural con 1 en la lectura: «6² × 1 rayos = 36» y «48 dientes × 1… | Lista con pulido |
| mcd-y-mcm | «¿MCD o MCM? Cinco escenas» (`caja-que-se-llena`) | **las dos** | La caja, la poza y el cubo de ladrillos piden una medida que cierre en tres lados; las bandejas y los faros viven en un plano. | La mesa «Ladrillos que arman un cubo» (`ladrillos-cubo`) sigue en el laboratorio y repite la escena «Ladrillos» de esta mesa (+3 de pulido) | media | 1: En el cubo de ladrillos los rótulos decían «2 de 12», «3 de 8» y «4… | Espera decisión |
| mezclas-y-aleaciones | «La media en equilibrio» (`balanza-3d`) | **2D** | Es una palanca: valores sobre una regla y un apoyo que camina. Al girar no aparece nada y el fondo tapa el apoyo. | solo pulido: Girada 130°, los objetos del fondo tapan el apoyo y el rótulo de un platillo queda tenue | baja | 1: El texto alternativo decía «Una regla en equilibrio» también cuando… | Espera decisión |
| numeracion | «La misma cantidad, otra base» (`lugares-3d`) | **3D** | Unidad, fila, capa y caja son b, b² y b³ en tres ejes; en una vista fija un cubo se confunde con una capa. | solo pulido: En los focos, el rótulo «128» toca el borde izquierdo de la figura a 360 px, y al girar los rótulos de cifras… | baja | 1: La palabra «base» de la consigna y del control «Lugar y base» se… | Lista |
| numeros-racionales | «Una parte de otra parte» (`parte-de-parte-3d`) | **las dos** | Solo el queso usa el volumen (el segundo corte va en el alto); torta, tanque y pelota se leen en un plano. | solo pulido: Pelota: el primer rebote sube a 3/4 y el segundo a 1/2 de esa altura; una pelota real rebota siempre la misma… | baja | 1: Texto alternativo: «1/2 de 1/2 son 1 trozos»,… | Lista |
| potenciacion-y-radicacion | «Cuatro construcciones con N piezas» (`obras-3d`) | **las dos** | El cubo de cajas y el queso en capas son k³ y no existen sin profundidad; el patio es un cuadrado visto desde arriba. | solo pulido: En las gradas cada «pieza» es una columna de distinta altura: N cuenta columnas, no bloques iguales | baja | 2: El «bien» del reto 2 daba la regla de la Predice 3 («El patio…; Plural con 1: la lectura decía «faltan 1» (N = 80, 63, 48…) y el… | Lista |

### Geometría

| Unidad | Mesa | Veredicto | Motivo | Problemas que quedan | Gravedad | Corregido | Estado |
|---|---|---|---|---|---|---|---|
| areas-poligonales | «Superficies que se cortan» (`superficies-3d`) | **las dos** | El corte que arma el rectángulo se lee de frente; solo carpa y techo usan la altura de la cara. | Regla 3 con la cometa (arriba); En la cometa, las varillas llevan las letras «b» y «h» (rótulos y deslizadores), y la unidad las llama d₁ y d₂ (regla de las ideas 3 y 4, tabla… (+2 de pulido) | media | no | Espera decisión |
| circunferencia | «La circunferencia en cinco lugares» (`circunferencia-3d`) | **2D** | Los cinco teoremas viven en el plano de la circunferencia y la vista oblicua deforma los ángulos. | solo pulido: El control «Medida» muestra 1 a 5, sin unidad ni significado; el valor real (80°, 15 m…) solo sale en la… | baja | 1: Faja con «Medida» en 1 (dos poleas de 20 cm, el destino del reto 6):… | Lista |
| geometria-analitica | «Lugares en el plano cartesiano» (`lugares-3d`) | **2D** | Es el plano cartesiano; la propia mesa trae el botón «De frente, como en tu cuaderno». | solo pulido: El caso inicial de la antena coincide con la Predice de la idea 5 (arriba) | baja | 1: Reto 1, texto de acierto: preguntaba «¿Hay otro lugar para Q?» y en… | Lista |
| longitud-y-areas-circulares | «Cinco cosas redondas» (`redondos-3d`) | **2D** | Cada medida vive en un plano (perfil o planta); en perspectiva los círculos se vuelven elipses. | solo pulido: El control «R» no cambia nada en rueda, pizza y cabra | baja | 1: Reto 1, texto de acierto: decía «con 5 cm de radio, unos 31,4 cm»… | Lista |
| poligonos-regulares | «Cuatro objetos y su centro» (`poligonos-3d`) | **las dos** | Radio, apotema y lado viven en el plano; las losetas que cierran una esquina de poliedro, no. | solo pulido: Fuera de escala sin aviso: un lápiz de lado 2 cm mide 4 cm de grueso, y una glorieta de 3 lados de 1 m tiene… | baja | 2: Los rótulos de R, a y ℓ iban sin unidad («R = 2») y la unidad cambia…; Reto 1 (lápiz parado en una arista): con «avance» en 0,48 la lectura… | Lista |
| proporcionalidad-y-semejanza | «Triángulos semejantes en el espacio» (`semejanza-3d`) | **2D** | Los dos triángulos están en un plano vertical; al girar quedan de canto. | Al girar unos 130°, los triángulos quedan de canto y los rótulos se montan: en Linterna «1,2 m» queda tapado por «2,4 m» (solo se lee «m»), en Espejo… (+3 de pulido) | media | 1: El «bien» del reto 4 decía «pantalla» y la escena y el texto… | Lista con pulido |
| puntos-notables | «Cuatro lugares por encontrar» (`lugares-3d`) | **las dos** | La placa que cae pide 3D; antena, aspersor y tres luces son planta pura. | solo pulido: Los controles «A lo ancho» y «A lo largo» no llevan unidad (cm en la placa, km en la antena, m en el jardín y… | baja | no | Lista |
| relaciones-metricas | «Cinco lugares y sus medidas» (`metricas-3d`) | **las dos** | El cuarto (diagonal del espacio) es 3D de verdad; tres pozas y techo viven en un plano. | En la Bola, cuando la varilla que gira pasa cerca de la fija, los cuatro rótulos se juntan y no se sabe cuál nombra a cuál («PC ≈ 3,34» al lado de… (+4 de pulido) | media | 2: En la Bola de vidrio la lectura decía «PC · PD = 3 · 4 = 12» con los…; El texto alternativo del Techo decía «El pendolón parte la viga», y… | Lista con pulido |
| simetria | «Objetos que calzan consigo mismos» (`objetos-3d`) | **3D** | Planos, ejes y centro de simetría de un cuerpo solo se comprueban en el espacio. | El control «Ángulo del plano vertical o del giro» no cambia nada con «Reflejo: plano horizontal» ni con «Por el centro»… (+2 de pulido) | media | 3: El cántaro se veía de entrada con una sola asa (la otra quedaba…; El texto alternativo de los giros decía «alrededor de el eje vertical» | Lista con pulido |

### Trigonometría

| Unidad | Mesa | Veredicto | Motivo | Problemas que quedan | Gravedad | Corregido | Estado |
|---|---|---|---|---|---|---|---|
| angulo-trigonometrico | «El giro que sube en espiral» (`giro-3d`) | **3D** | Por el eje, 30° y 390° terminan igual; solo de costado la espiral deja contar las vueltas. | En la escalera, al empezar el giro (hasta unos 100°) el rótulo de la altura («0,49 m») queda debajo del rótulo «θ = 81°» y no se lee… (+3 de pulido) | media | no | Lista con pulido |
| angulos-en-posicion-normal | «Del faro al robot» (`posicion-3d`) | **2D** | x, y, r y el cuadrante viven en un plano; al girar cambia dónde quedan «izquierda» y «fondo». | Los ejes no llevan nombre ni flecha, y no hay rótulos de cuadrante. El reto 1 habla de «a la izquierda y al fondo», pero después de girar la escena…; Durante el 70 % de cada ciclo la lectura dice «girando» y da la x y la y del punto que viaja («x = 5, y = 0,3») mientras los controles dicen x = 4, y…; Al girar la escena, los rótulos de x e y se enciman o quedan detrás de la figura y no se leen (`02-molino-giro.png`: «x = 4,7» debajo de «y = 1,6»;… (+1 de pulido) | media | no | Por corregir |
| coordenadas-polares-y-complejos | «Un largo y un giro» (`polares-3d`) | **las dos** | Radar y grúa son el plano polar visto desde arriba; solo la escalera usa la altura (el exponente). | Tres controles no hacen nada según el caso: en Radar y Grúa, /z/ y n; en Escalera, r (`03-z-0-9.png`, `04-z-1.png`, `05-z-1-2.png` son idénticas). La…; En la escalera nada dice que el escalón k es zᵏ ni qué es z: la lectura habla de «Escalón 5: largo 2,49», el control se llama /z/ y la consigna no lo… (+3 de pulido) | media | 1: La consigna decía «En el barco y la grúa» y el control se llama… | Por corregir |
| funciones-trigonometricas | «Cuatro lugares, una misma onda» (`ondas-3d`) | **las dos** | La gráfica vive en el papel; solo la rueda gana con el giro (su hélice es onda de frente y círculo de costado). | Al girar la escena más de un cuarto de vuelta se mira el papel por detrás: la onda desaparece, el objeto queda tapado y la escena parece vacía… (+3 de pulido) | media | 1: El reto 4 («pausa cuando el foco pase por la altura del eje») es… | Por corregir |
| razones-trigonometricas-agudas | «El triángulo escondido» (`triangulo-escondido-3d`) | **las dos** | En la caja el triángulo está escondido en la diagonal; en rampa, escalera, techo y cometa está en un plano. | Regla 3, lo de arriba. En el laboratorio no bloquea nada (excepción del 15 nov), pero la mesa aparece listada bajo la idea 1 y quien entra antes de…; En la caja mirando α, el rótulo «α = 60°» pisa a «H = 50 cm» (`x3-caja-30-arriba.png`).; Al girar, CO y CA quedan detrás del objeto y se ven atenuados hasta casi no leerse (`00-rampa-giro.png`, `02-techo-giro.png`). (+4 de pulido) | media | no | Espera decisión |
| recta-en-el-plano | «La pendiente en cinco lugares» (`pendiente-3d`) | **2D** | La pendiente es Δy ÷ Δx en un plano; girar solo deforma la inclinación que se ve. | Regla 3, lo de arriba.; Al girar, los rótulos de Δx, Δy y θ quedan detrás del vidrio o de la figura y no se leen (`01-escalera-ele-ctrica-giro.png`, `02-toboga-n-giro.png`,…; El control dice Δx = 5 y la figura «Δx = 500 m» (teleférico) o «Δx = 50 m» (carretera, donde además Δy va de 1 en 1 m). La consigna solo avisa lo del… (+4 de pulido) | media | 1: En la escalera eléctrica la figura rotula m₁ y m₂ y la lectura decía… | Espera decisión |

### Razonamiento matemático

| Unidad | Mesa | Veredicto | Motivo | Problemas que quedan | Gravedad | Corregido | Estado |
|---|---|---|---|---|---|---|---|
| certezas | «Sacar a ciegas» (`sacar-a-ciegas`) | **2D** | La idea es una cuenta en fila (lo que sale sin cumplir y la que obliga). | A 360 px casi no se distingue un guante izquierdo de uno derecho (solo cambia el lado del pulgar y la mitad sale de espaldas); el alumno depende de… (+3 de pulido) | media | 1: El reto 4 de los guantes decía lo contrario de lo que se ve: en el… | Lista con pulido |
| juegos-recreativos | «Dados y cerillas en el espacio» (`dados-y-cerillas-3d`) | **3D** | Las caras tapadas de los dados y el tetraedro de cerillas solo se entienden viendo el cuerpo por varios lados. | En «Cerillas» el control «Arriba» no cambia nada (ni figura ni lectura); El caso «Cerillas» está asignado a la idea 6 («Cerillas y cuadrados de todo tamaño»), que enseña a contar y romper cuadrados de una cuadrícula; el… (+3 de pulido) | media | no | Por corregir |
| maximos-y-minimos | «El camino que se despliega» (`despliegue-3d`) | **3D** | El camino quebrado sobre dos superficies se vuelve recta al desplegar: ese paso es la lección. | solo pulido: El control «x» no lleva unidad y cambia de sentido por caso (metros en el cuarto, centímetros en la lata y en… | baja | 1: La lectura decía «L ≈ 10 m» y «L ≈ 15 cm» en los óptimos, donde el… | Lista |
| ordenamiento-de-informacion | «Cuatro lugares, cuatro personas» (`lugares-3d`) | **3D** | «A la derecha de» cambia según dónde se pare uno: girar hasta ponerse detrás de la persona es el gesto. | En el cine, los cuatro rótulos («1 · Ana»…) se enciman y tapan las cabezas y la mano turquesa, que es lo que la consigna pide mirar… (+2 de pulido) | media | no | Lista con pulido |
| razonamiento-inductivo | «Cinco patrones que crecen» (`cubo-que-crece`) | **3D** | Cada patrón esconde piezas que el dibujo plano no deja contar. | «3 caras», «2 caras» y «1 cara» no hacen nada en Naranjas ni en Andamio (la lectura avisa: «Las caras se cuentan en los patrones de cubos») y en la… (+3 de pulido) | media | 1: La torre rotulaba la columna y solo tres de sus cuatro brazos,… | Espera decisión |
| traslados-y-puntos-cardinales | «La ruta en la maqueta» (`ruta-en-la-maqueta`) | **las dos** | Mototaxi y lancha viven en un mapa; el dron (sube) y la sombra (el Sol en el cielo) piden profundidad. | En la maqueta del mototaxi la ruta ocupa un rincón chico entre edificios y, con la ruta completa, el rótulo del tercer tramo («1 O») no se ve; en… (+4 de pulido) | media | 3: El rumbo de la sombra salía como «suroeste» o «sureste» todo el día…; El «bien» del reto de la sombra decía, sin condición, «Es mediodía.… | Lista con pulido |

### Razonamiento verbal

| Unidad | Mesa | Veredicto | Motivo | Problemas que quedan | Gravedad | Corregido | Estado |
|---|---|---|---|---|---|---|---|
| textos-discontinuos | «Del mapa al terreno» (`mapa-3d`) | **3D** | Contrasta el mapa plano con el terreno que representa: al levantarlo se ve qué dice una curva de nivel. | solo pulido: Al girar, dos rótulos se pisan: en el cerro «3850» queda debajo de «3950 a 4000 m»… | baja | no | Lista |

## 4. Las nueve preguntas abiertas

Recomendaciones; la decisión es de Gerson. El detalle de cada una está en la sección «Preguntas abiertas» del informe de su curso.

1. **fisica.termodinamica: W y ΔU van sin color propio.**
   - Lo que se encontró: No es un descuido de la mesa. La cabecera de la unidad fija Q en violeta y deja W y ΔU en tinta («Sin verde: W va junto a P y ΔU junto a T»), y la pieza 2D hace lo mismo. En la mesa 3D eso queda corto: los dos destinos de la energía solo se distinguen por lo tenue, y en tema oscuro las columnas de Q y de W/ΔU se ven del mismo lila.
   - Recomendación: No darles un color nuevo y separarlos por forma: W macizo y ΔU rayado o hueco, en la pieza 3D y en la barra 2D. Si prefieres color, el único libre de la paleta es el verde para W, y el molde de la unidad lo desaconseja junto al naranja de P.
2. **algebra.sistemas-de-ecuaciones: Azul fijo en la tercera ecuación.**
   - Lo que se encontró: En esta mesa el color nombra ecuaciones (planos), no variables, así que no rompe la letra de «un color por variable». Pero el azul está escrito a mano en la pieza, fuera de los cinco colores del sistema. El choque real está en la mesa vecina, «Tres planos», que pinta las ecuaciones 1 y 2 con los colores que en la unidad son de x e y.
   - Recomendación: Usar para las tres ecuaciones un trío del sistema que no pise los colores de x, y, z, y pasar «Tres planos» al mismo trío.
3. **aritmetica.mcd-y-mcm: La mesa anterior de ladrillos quedó repetida.**
   - Lo que se encontró: El laboratorio tiene las mismas cinco mesas que en main. La primera creció de una escena a cinco, y su escena «Ladrillos» hace lo mismo que «Ladrillos que arman un cubo» (ladrillos-cubo), con mejores rótulos y lectura.
   - Recomendación: Sacar ladrillos-cubo y pasar uno o dos de sus retos al final de la mesa nueva. «Tres combis» se queda: es el 2D arrastrable del MCM en el tiempo. El riesgo son los logros que algún alumno ya tenga guardados en la mesa que sale.
4. **algebra.programacion-lineal: Se parece a la mesa anterior del techo.**
   - Lo que se encontró: Lo único propio de «El techo de Z» es inclinar Z, y eso ya está en 2D en «Z que gira y se desliza». Además, la mesa anterior deja ver la clave de la Predice de la idea 4.
   - Recomendación: Quedarse con «Cinco negocios» y retirar «El techo de Z». La alternativa es juntarlas, con un sexto negocio de precios variables.
5. **razonamiento-matematico.razonamiento-inductivo: Absorbió «El cubo que crece».**
   - Lo que se encontró: El id se conserva y un caso guardado viejo se abre como cubo. Los retos, en cambio, pasaron de 5 a 6 y en otro orden; como los logros se guardan por número de reto, quien logró el reto 1 viejo verá marcado «pirámide de 55 naranjas». Se perdieron tres retos del cubo (36 cubitos de dos caras, cubo de lado 2, guardar lados 3 y 4) y la lectura fija con los cuatro grupos.
   - Recomendación: Mantener la mesa y el id, reordenar los retos para que los dos que sobreviven queden en su número viejo, y recuperar el de las aristas. Si todavía no hay alumnos con avance guardado, basta recuperar ese reto.
6. **razonamiento-verbal.textos-discontinuos: Salió «El gráfico de la cooperativa».**
   - Lo que se encontró: Esa mesa enseñaba que cortar el eje exagera (82 t contra 88 t, con el eje desde 0, 60 u 80). La mesa nueva no lo cubre, pero «El eje libre» sí, entero y con más; además es el mismo juego del «Juega» de la idea 2. Ninguna de las dos usa textos de lectura de examen.
   - Recomendación: Dejarlo como está. Lo único que se pierde son sus tres retos; el de «exagerar menos» se puede pasar a «El eje libre».
7. **algebra.numeros-complejos: El caracol deja ver que dos giros invierten la flecha.**
   - Lo que se encontró: Sí adelanta el mecanismo de la Predice de la idea 2: en el piso 2 se lee que dos giros de 90° dan −z. No adelanta el caso literal.
   - Recomendación: Cambiar la Predice (por ejemplo, multiplicar por −i, que la mesa nunca hace) y dejar el caracol, que es lo que justifica el 3D en esa mesa.
8. **geometria.areas-poligonales: La cometa usa el método que pregunta una Predice.**
   - Lo que se encontró: La Predice de la idea 4 es una cometa de 90 cm por 60 cm con varillas a escuadra que no se cruzan por el medio. La mesa se abre sin pasar por la idea 4, su cometa cumple la misma condición, la lectura escribe «S = b · h ÷ 2» y el corte la arma como medio rectángulo: el método queda respondido. Además llama b y h a lo que la unidad llama d₁ y d₂.
   - Recomendación: Volver rombo la cometa de la mesa (varillas cruzadas por el medio) y rotularlas d₁ y d₂. El rombo ya lo da la regla de la idea 3, así que la Predice conserva su pregunta («¿y si no se cruzan por el medio?»). La alternativa es quitar el caso y cambiar el reto 4.
9. **aritmetica.mezclas-y-aleaciones: Sin alcohol, por regla de la unidad.**
   - Lo que se encontró: Se entiende igual: la balanza no depende del ingrediente, y el café y el oro se reconocen. Lo que falta es el caso de examen con dos concentraciones intermedias «en grados»: en refresco y pintura uno de los ingredientes está al 0 %.
   - Recomendación: Mantener la regla y convertir «Pintura» en una mezcla de dos concentraciones intermedias, con el lenguaje que la teoría ya usa («una mezcla de 35° tiene 35 % de líquido puro»). Queda en tus manos si «grados» puede ir en la mesa sin decir de qué.

## 5. La muestra 2D: «La pista y su gráfica»

`fisica.movimiento-rectilineo` tiene ahora dos mesas con la misma idea: la 3D «La gráfica junto a la pista» (`pista-y-grafica-3d`) y la 2D «La pista y su gráfica» (`pista-y-grafica-2d`), segunda del laboratorio. La 3D no se tocó, salvo dos textos.

- **Qué es:** la pista arriba y la gráfica x–t abajo, con el mismo reloj. Cada móvil deja su recta mientras avanza; cada 5 s queda una marca en la pista y otra en la recta, para que la rapidez se vea también con la mesa en pausa.
- **Qué se arrastra sobre el dibujo:** la inclinación de la recta (cambia la velocidad), el extremo de la cota de distancia y el reloj. Los tres tienen también su − y +.
- **Casos:** buses de frente, alcance, tren y túnel, ida y vuelta (un mototaxi hasta el mercado) y bote en el río (con un tronco que lleva la corriente). Piscina y faja no pasaron porque van a otra escala (1 a 2 m/s); en su lugar entraron los dos últimos, que enseñan lo mismo a escala de calle.
- **Motor:** `nucleo/rectilineo3d.js`, el de la mesa 3D. Ahora acepta velocidad y distancia en números, suma los casos `vuelta` y `rio`, y redondea el reloj a 0,1 s para que la lectura dé el número que sale de la cuenta. Pieza nueva: `nucleo/kit/piezas/fis-rectilineo-2d.js`, con sus pruebas.
- **Colores:** posición y distancias en violeta, tiempo en turquesa y velocidad en naranja, como en toda la unidad. Vehículos en tinta y paisaje en tonos translúcidos, para que solo las variables resalten.
- **Seis retos** comprobados con el motor: uno de la idea central (inclinar la recta), tres de caso exacto, uno de desplazamiento contra recorrido y uno que compara dos casos guardados.

Lo que le falta, dicho por el lector que la barrió sin haberla hecho:

- Amarrar más la pista con la gráfica. En la pista x va de izquierda a derecha y en la gráfica sube. Hoy las unen la misma marca triangular en la regla y en el eje x, los mismos números y el mismo color. Faltaría probar con alumnos si eso alcanza o si conviene una guía que viaje del vehículo a su punto.
- Usar mejor el espacio de la gráfica. En «Buses de frente» y en «Alcance» todo pasa en una parte de la cuadrícula, porque el reloj siempre va de 0 a 30 s.
- Arrastrar los vehículos mismos. Hoy se arrastran tres círculos (el reloj, la distancia y la inclinación de la recta); la manija de la app taparía el vehículo, y cambiarla es de app/teoria.js.
- En «Bote en el río», mostrar la suma. El control dice 10 m/s y el bote va a 12 m/s desde la orilla. No puse «10 + 2» en el rótulo porque es la regla que pregunta la Predice de velocidad relativa: lo decides tú.
- Que el reto siga a la situación elegida. El reto 1 es de «Alcance» y se queda puesto en las otras cuatro; eso lo maneja la pantalla común.
- Un festejo del encuentro. Hoy aparece el anillo con su nombre y sus dos líneas a los ejes; no hay destello, a propósito (nada decorativo mientras se razona), pero se puede probar.

## 6. El resto del laboratorio: barrido ligero

Cada mesa se miró como abre (una captura a 360 × 640) junto con su consigna, controles, lectura y reto; las 3D de tandas anteriores, además, con dos o más capturas y una girada. No se movieron controles ni se recalcularon todos los números. Las tablas completas, una fila por mesa, están en `herramientas/auditoria-lab/informes/barrido-<curso>.md`.

| Curso | Mesas miradas | Cambiarían de dimensión | Fallan en sentido (media o alta) |
|---|---|---|---|
| Física | 115 | 6 | 8 |
| Química | 104 | 1 | 8 |
| Álgebra | 104 | 1 | 5 |
| Aritmética | 103 | 1 | 7 |
| Geometría | 88 | 12 | 12 |
| Trigonometría | 96 | 1 | 8 |
| Razonamiento matemático | 91 | 1 | 4 |
| Razonamiento verbal | 81 | 0 | 3 |

Nota: son más mesas que las del campo `laboratorio` de cada unidad, porque el laboratorio muestra también el juego de cada idea que no tiene mesa propia.

### Las que cambiarían de dimensión

- **fisica.movimiento-parabolico-y-circular** · `dos-sombras-3d` (hoy 3D → debería ser 2D): el tiro vive en un plano vertical y sus dos «sombras» son las proyecciones sobre los ejes x e y: en 2D se ven las dos a la vez sin girar
- **fisica.movimiento-circular** · `gira-3d` (hoy 3D → las dos): cada giro vive en un plano; el 3D solo deja ver que la rueda de la fortuna gira en vertical y el carrusel en horizontal. La unidad ya tiene el par 2D (rueda, giro)
- **fisica.estatica** · `equilibrio-3d` (hoy 3D → las dos): los cinco montajes son de fuerzas coplanares; girar no enseña nada y por detrás la pared tapa la escalera. Vale como objeto; la unidad ya tiene par 2D
- **fisica.dinamica** · `fuerzas-3d` (hoy 3D → las dos): cajón, rampa, ascensor, polea y curling son problemas de un plano; el 3D da objeto, no idea
- **fisica.gravitacion** · `cinco-orbitas` (hoy 3D → debería ser 2D): las órbitas son planas y la ley de áreas se juzga comparando sectores: la perspectiva los deforma, y de canto no se ven
- **fisica.temperatura-y-calor** · `calor-en-marcha` (hoy 3D → debería ser 2D): lo que enseña es la meseta de T mientras entra Q, y eso se ve en una curva T–Q al lado de la olla, que hoy no existe; girar la olla no añade nada
- **quimica.ambiente-y-quimica-aplicada** · `cubo-partido` (hoy 2D → las dos): la gráfica A–k está bien en 2D, pero el cubo que se parte nunca se ve: de dónde salen las caras nuevas solo se entiende viendo los cubitos separarse
- **algebra.productos-notables** · `arma-desarma` (hoy 3D → las dos): (a + b)², (a − b)² y (a + b)(a − b) son áreas: se muestran como losas de alto 1 y girarlas no enseña nada (ya existe «rectangulo-x-p-q» en 2D); (a + b)³ y a³ − b³ sí necesitan volumen
- **aritmetica.probabilidades** · `tres-dados` (hoy 3D → las dos): Con dos dados es una capa plana que repite la tabla 2D `dados-condicion`; con tres dados sí hacen falta tres ejes.
- **geometria.simetria** · `reflejo-plano` (hoy 2D → debería ser 3D): es la simetría respecto de un plano: en la vista oblicua fija no se puede ver que PP′ sea perpendicular al espejo ni que H sea su punto medio
- **geometria.geometria-del-espacio** · `juego-recta-perpendicular (j)` (hoy 2D → debería ser 3D): la idea es que la varilla forme 90° con todas las rectas del piso: en el dibujo oblicuo fijo el 90° con n no se ve recto y el 60° con m tampoco mide 60° en pantalla
- **geometria.geometria-del-espacio** · `sombra-libre` (hoy 2D → debería ser 3D): **tiene un deslizador «cámara»**: imita el giro 3D en un dibujo plano. Es la misma escena, con los mismos 30°, que «varilla y sombra» de la pieza 3D
- **geometria.geometria-del-espacio** · `tres-perpendiculares-libre` (hoy 2D → debería ser 3D): el teorema dice que PB sale perpendicular a ℓ: en la vista oblicua fija ese ángulo recto no se puede comprobar, hay que creerle a la marca
- **geometria.geometria-del-espacio** · `diedro-abierto` (hoy 2D → debería ser 3D): el diedro se dibuja oblicuo y α = 120° no mide 120° en pantalla; la escena «diedro» de la pieza 3D ya lo muestra girando (o, si se queda en 2D, va de perfil, donde el ángulo es verdadero)
- **geometria.geometria-del-espacio** · `juego-rectas-cruzadas (j)` (hoy 2D → debería ser 3D): dos rectas que se cruzan sin tocarse: en un dibujo fijo parecen cortarse; solo al girar se ve que una pasa por encima
- **geometria.geometria-del-espacio** · `juego-triedro (j)` (hoy 2D → las dos): las tres caras abiertas sobre la mesa van bien en 2D (se ve la suma y el hueco); «cierra en punta» solo se vería plegándolas, como en `desarrollo-3d`
- **geometria.poliedros** · `familias` (hoy 2D → debería ser 3D): **es un alambre con un deslizador «girar el sólido»**: imita el 3D. Con la base de 12 lados o la bipirámide, las aristas de atrás y las de adelante se confunden y contar C, V y A es adivinar
- **geometria.poliedros** · `cinco-regulares` (hoy 2D → debería ser 3D): **alambre con deslizador «girar»**: en el dodecaedro y el icosaedro no se pueden contar los lados por cara ni las caras por vértice, que es lo que pide la consigna. `desarrollo-3d` ya trae los cinco en 3D
- **geometria.poliedros** · `juego-medidas (j)` (hoy 2D → las dos): la caja pide 3D para ver dónde va la varilla; la cuenta (d = a√2) vive en la cara del fondo vista de frente, donde es un cuadrado de verdad
- **geometria.prisma-y-piramide** · `piramide-en-prisma` (hoy 2D → debería ser 3D): la cúspide se arrastra «a lo ancho» y «a lo hondo» sobre la tapa: en un dibujo oblicuo fijo no se distingue hacia dónde se movió
- **geometria.prisma-y-piramide** · `juego-paralelepipedo (j)` (hoy 2D → debería ser 3D): la diagonal AG cruza por dentro de la caja: en la vista fija se confunde con la diagonal de una cara
- **trigonometria.triangulos-rectangulos** · `torre-campo` (hoy 3D → debería ser 2D): el triángulo de la visual está entero en un plano vertical y la mejor vista es la de costado; girar no enseña nada y la misma unidad ya lo resuelve en 2D (`instrumento`, `faro`)
- **razonamiento-matematico.rutas-y-visualizacion-espacial** · `caja-que-crece` (hoy 2D → debería ser 3D): dibuja en oblicua una caja de tres dimensiones; con 3 × 2 × 2 las aristas de adelante y de atrás se enredan y no se puede girar. Su gemela `caja-que-gira` ya tiene los mismos tres controles

### Las que fallan en sentido (gravedad media o alta)

- **fisica.movimiento-parabolico-y-circular** · `dos-sombras-3d` (3D, media): escena casi vacía: una línea de piso, una pared gris, una bolita y las letras «x», «y», «vx», «vy» sin escala ni unidades; de frente no se distingue cuál sombra es cuál
- **fisica.gravitacion** · `cinco-orbitas` (3D, media): en «Cometa Halley» la elipse queda como una raya, el Sol y el cometa son puntos, la etiqueta de v cae lejos de su flecha y, girada, la de F se corta en el borde derecho; la lectura dice «t = 9,6 de T = 27,3 días» (falta la unidad en t); el texto alternativo dice «de el Sol»
- **fisica.gravitacion** · `orbita-plano-3d` (3D, media): la escena ocupa un tercio del lienzo; la letra g cae dentro del planeta oscuro y no se lee; el primer reto se cumple con un toque (elegir 2 R)
- **fisica.trabajo-y-energia** · `rampa` (2D, media): la rampa sale diminuta (un triángulo de 40 px) con «2 kg», «θ = 37°» y «h = 2 m» amontonados, y los valores de energía flotan lejos, arriba a la derecha
- **fisica.temperatura-y-calor** · `calor-en-marcha` (3D, media): el reto «pausa cuando entra calor pero el termómetro sigue en 0 °C» se da por logrado sin pausar: basta elegir «Hielo» y esperar (la condición solo mira la fase)
- **fisica.induccion-electromagnetica** · `barra-libre` (2D, media): «ℓ = 0,6 m» cae sobre el foco y las cruces del campo; «ε = 1,08 V» cae sobre los números de la regla
- **fisica.ondas-electromagneticas** · `regla-continua` (2D, media): los nombres de las bandas se pisan («gamma ultravioleta» pegados, «visible» sobre «ultravioleta», «infrarrojo» sobre una marca) y el control se llama «log λ», con valores como −6,25, que un alumno de 5.º no lee
- **fisica.ondas-electromagneticas** · `cambio-medio` (2D, media): la lectura escribe «λ = 700 / 1,6 = 429 nm» mientras la figura dice n = 1,63: 700 / 1,6 da 437,5, así que la cuenta que se lee no cuadra; «λ₀ = 700 nm» pisa la onda
- **quimica.propiedades-periodicas** · `tres-propiedades` (2D, media): la manija (círculo naranja) tapa el símbolo del elemento elegido: «Na» no se lee
- **quimica.propiedades-periodicas** · `dos-elementos` (2D, media): las dos manijas tapan «N» y «O», justo los que se comparan
- **quimica.liquidos-y-solidos** · `dos-liquidos` (2D, media): el rótulo «etanol» queda debajo de «67 °C 87 °C» y tachado por la línea punteada: no se lee
- **quimica.liquidos-y-solidos** · `mapa-co2` (2D, media): con eje lineal hasta 80 atm, la línea sólido–gas queda pegada al eje: el reto de «el hielo seco que sublima» pasa en una franja de 3 px; además el rótulo naranja «gas» del punto choca con «triple»
- **quimica.hidrocarburos** · `cadena-que-crece` (2D, media): en zigzag los enlaces C–C quedan en rayitas de 3 px y la manija tapa el subíndice del último CH₃
- **quimica.hidrocarburos** · `a-contra-b` (2D, media): los mismos enlaces en rayita: cuesta «seguir las uniones», que es lo que pide la consigna
- **quimica.hidrocarburos** · `espejo-no-encaja` (3D, media): en la vista inicial el cuarto sustituyente queda justo detrás del carbono y su rótulo cae encima: el átomo central se lee «Cl» (o «H» en CH₂FCl), el C no tiene rótulo y solo se ven tres sustituyentes
- **quimica.biomoleculas-y-productos-naturales** · `grasa-mixta` (2D, media): el doble enlace C=O no se ve (queda un muñón bajo el O) y el enlace C–C₁₅H₃₁ es un punto: el éster no se reconoce; además el «doble cis» del reto no se dibuja, solo se nombra
- **algebra.numeros-reales** · `dos-intervalos` (2D, media): el rótulo «B = (3, 5)» queda debajo del círculo del extremo derecho de A: se lee «: (3, 5)»; además aquí los intervalos van con coma y paréntesis, «(3, 5)», y en inecuaciones y valor absoluto con punto y coma y ángulos, «⟨−1; 2⟩»
- **algebra.productos-notables** · `arma-desarma` (3D, media): en (a − b)² el cuadrado que queda (el resultado) es negro y no lleva rótulo, b² no se ve y «a²» flota fuera de la figura; en (a + b)³ ninguna pieza lleva rótulo; el cubo de (a + b)³ repite «cubo-se-abre» y «piezas-elegidas»
- **algebra.division-de-polinomios** · `resto-libre` (2D, media): el rótulo del punto, «r = −3», cae sobre la curva y el eje y: se lee «r=.=3»
- **algebra.inecuaciones** · `parabola-libre` (2D, media): el eje y va de −40 a 40 y aplana la parábola: cerca de las raíces casi coincide con el eje, y el tramo violeta de la solución (de −1 a 2) queda tapado entre los dos círculos de arrastre; lo que la consigna pide mirar apenas se ve
- **algebra.exponenciales-y-logaritmos** · `juego-logaritmica (j)` (2D, media): los rótulos de los puntos se pisan: «(1; 0)» queda debajo del círculo de arrastre y «(2; 1)» atravesado por la curva roja
- **aritmetica.estadistica** · `juego-tabla-frecuencias (j)` (2D, media): La columna F sale vacía. El título es «Contar, dividir, acumular» y la consigna pide mirar las columnas, pero la acumulada está escondida (`pasoF: 9`, reservada para la predicción de la idea). En el laboratorio, sin predicción, parece un error.
- **aritmetica.estadistica** · `cuatro-barras` (2D, media): El eje dice «categoría» y 1, 2, 3, 4: los nombres (combi, a pie, bici, mototaxi) no están en la figura y el reto pide «el ángulo de combi». Los asideros tapan los valores de las barras («3» no se lee, «4» a medias). El título promete sectores y no hay gráfico de sectores, solo cuatro ángulos en la…
- **aritmetica.magnitudes-proporcionales** · `juego-inverso-compuesto (j)` (2D, media): En la leyenda, la ficha «edad × lo que recibe» pisa su propia explicación: se lee «edad × lo que recibeigual para los tres».
- **aritmetica.numeros-racionales** · `dos-puntos` (2D, media): Abre con 3/5 y 4/7 casi en el mismo sitio: los dos asideros se enciman y un rótulo pisa al otro punto. En una recta de 0 a 4, la separación 1/35 que da la lectura mide unos 2 px: el reto («lo más cercanas posible») no se puede ver.
- **aritmetica.potenciacion-y-radicacion** · `cubo-de-cubitos` (3D, media): Al girar, el rótulo «r = 23» queda pisado por «4³», con la cáscara pegada y aparte (se lee «r = ∠3»); de frente se lee bien.
- **aritmetica.potenciacion-y-radicacion** · `encerrar` (2D, media): El tramo de x² a (x + 0,1)² mide cerca de 1 unidad en una recta de 0 a 100: unos 3 px. No se ve si N queda dentro o fuera; el rótulo «N = 30» queda pisado por el asidero. La mesa se juega leyendo la lectura, no la figura.
- **aritmetica.probabilidades** · `tres-dados` (3D, media): Abre en «Dos» (plano). En «Tres», los cubitos verdes quedan dentro del cubo de 216 translúcidos y no se pueden contar, que es lo que pide la consigna. Rótulos de los ejes desvaídos o tapados.
- **geometria.triangulos** · `juego-isosceles (j)` (2D, media): **la lectura se corta en el borde derecho**: «…BC ≈ 8,2 cm» pierde el final
- **geometria.triangulos** · `bisectrices` (2D, media): **la lectura se sale de la tarjeta**: «…= 125°; m∠A = 70°» queda cortada después de «m∠A»
- **geometria.puntos-notables** · `cuatro-centros` (2D, media): **figura de unos 110 px con H, I, G y O amontonados** (letras encima de los puntos); la lectura «acutángulo · fuera: ninguno» no se entiende sin saber que habla de los centros
- **geometria.puntos-notables** · `euler-libre` (2D, media): **la lectura «GH : OG = 2 · R/2 = 1,68» se lee como una sola cuenta** (2 · R/2 = 1,68); en la figura H, G, N y O se pisan con la circunferencia de nueve puntos
- **geometria.poligonos-y-cuadrilateros** · `trapecio-libre` (2D, media): **la lectura y la consigna hablan del tramo PQ, pero P y Q no tienen letra en la figura** (solo un trazo grueso entre las diagonales)
- **geometria.areas-poligonales** · `triangulo-libre` (2D, media): **la lectura «b = 4 · h = 3 · S = 6» se lee como una cadena de productos**; h, A y H se pisan con el círculo de A
- **geometria.geometria-del-espacio** · `juego-recta-perpendicular (j)` (2D, media): solo el 60° va rotulado; el 90° con n no aparece en la figura
- **geometria.geometria-del-espacio** · `sombra-libre` (2D, media): duplica la mesa 3D de la misma unidad, con menos
- **geometria.geometria-del-espacio** · `juego-rectas-cruzadas (j)` (2D, media): ninguno más a la vista (30° y 3 m rotulados)
- **geometria.poliedros** · `familias` (2D, media): las aristas ocultas van punteadas, pero en la bipirámide casi todas quedan punteadas
- **geometria.poliedros** · `cinco-regulares` (2D, media): el dodecaedro es una maraña de líneas llenas y punteadas
- **geometria.prisma-y-piramide** · `juego-paralelepipedo (j)` (2D, media): **«5,83», «5», G y C se pisan con los círculos; y la lectura usa «A = 66» para el área cuando A es un vértice de la figura**
- **trigonometria.angulo-trigonometrico** · `dos-giros` (2D, media): la lectura no entra en el ancho y se corta: «θ = 120° + (−210°) = −90°: 1/4 de vuel»
- **trigonometria.coordenadas-polares-y-complejos** · `cuatro-cuadrantes` (2D, media): el rótulo « / z / = 2,24» cae sobre el eje real negativo y tapa sus números: con la rayita del eje se lee «− / z / = 2,24»; «206,57°» queda sobre el arco (texto alternativo: «−2 + −1i»)
- **trigonometria.coordenadas-polares-y-complejos** · `producto-cociente` (2D, media): z y w salen cortas en un plano de −4 a 4: sus rótulos, las dos manijas y los números ±1 del eje se amontonan junto al origen; «w» casi no se lee
- **trigonometria.identidades-fundamentales** · `tres-triangulos` (2D, media): a 50°, los rótulos «cot x», «sec x», «csc x», «P» y «Q» caen uno sobre otro en el centro de la figura: no se sabe qué tramo es cada uno
- **trigonometria.recta-en-el-plano** · `juego-distancia (j)` (2D, media): el rótulo «d ≈ 4,24» pisa a «Δy = 3»: se lee «4,24Δy = 3» y la Δ queda tapada
- **trigonometria.triangulos-oblicuangulos** · `torre-rumbos` (3D, media): al abrir, el rótulo «AB» tapa «10 m» (se lee «10 r») y lo mismo pasa girada y con otros rumbos; el norte no queda arriba ni se rotulan S y O, y la escena ocupa poco; las elevaciones (38,7° y 53,1°) solo están en el texto alternativo
- **trigonometria.triangulos-oblicuangulos** · `viaje-libre` (2D, media): las manijas tapan los rótulos «C» y «B», «70°» va en carmín sobre la punta carmín de la flecha y «A» queda bajo la línea del norte
- **trigonometria.triangulos-rectangulos** · `torre-campo` (3D, media): girada, «visual» tapa «12 m» y en el faro «24 m» queda detrás del faro; el reto sigue diciendo «En la torre…» con otro objeto elegido; en «Faro y lancha» la escena queda muy chica
- **razonamiento-matematico.ruedas-poleas-engranajes** · `tren-de-engranajes` (2D, media): la lectura dice «nC = 4, igual que A» y A da 6: quiere decir «mismo sentido», pero se lee «mismas vueltas»; además, la manija tapa la letra B
- **razonamiento-matematico.ruedas-poleas-engranajes** · `faja-libre` (2D, media): la lectura dice «B: 6 vueltas, igual que A» con A = 2, justo cuando el reto pide «que A y B den las mismas vueltas»; la manija pisa la B
- **razonamiento-matematico.rutas-y-visualizacion-espacial** · `caja-que-crece` (2D, media): en cajas grandes la malla no se lee y la manija del fondo cae en medio; solo queda la fórmula (210 ✓)
- **razonamiento-matematico.traslados-y-puntos-cardinales** · `paseo-de-cuatro-tramos` (2D, media): el rótulo «1 O» queda pisado por dos manijas y las puntas de flecha se esconden debajo
- **razonamiento-verbal.texto-y-contexto** · `calendario` (2D, media): la manija naranja va debajo de «mañana» y pisa «pasado» en el renglón siguiente
- **razonamiento-verbal.texto-y-contexto** · `emisor-destinatario` (2D, media): la manija pisa «favor» en el segundo renglón y el cuadro «Trato» sale vacío (solo la etiqueta «Formal»)
- **razonamiento-verbal.lectura-en-ingles** · `palabras` (2D, media): la manija tapa letras de «Actually» y de «open», en el renglón de abajo

## 7. Orden propuesto para pasar mesas a 2D

La muestra de MRU es el molde. No se convirtió ninguna otra. Orden sugerido, por cuánto pierde hoy la mesa en 3D y por cuánto del molde se aprovecha:

1. **fisica.mruv-y-caida-libre.** Es el mismo molde de MRU (pista y gráfica), ahora con la gráfica v–t. De paso puede fundir «pista-libre» y «recta-vt», que hoy son dos mesas pobres.
2. **trigonometria.recta-en-el-plano.** Plano cartesiano puro: Δx, Δy y θ que se arrastran. Es la base del molde «plano cartesiano».
3. **trigonometria.angulos-en-posicion-normal.** El mismo molde de plano cartesiano, con el lado terminal que se arrastra.
4. **geometria.geometria-analitica.** El mismo molde. La mesa ya trae la vista «De frente, como en tu cuaderno».
5. **geometria.circunferencia.** Geometría plana: en perspectiva se deforman los ángulos que hay que comparar.
6. **geometria.longitud-y-areas-circulares.** Perfil y planta: los círculos tienen que verse como círculos.
7. **geometria.proporcionalidad-y-semejanza.** Dos triángulos en un plano; al girar se ven de canto.
8. **fisica.termodinamica.** Barras de energía con la máquina dibujada al lado.
9. **fisica.fisica-moderna.** Dos alturas que se comparan (hf contra φ) y electrones que se cuentan.
10. **aritmetica.estadistica.** Alturas y posiciones contra una línea.
11. **aritmetica.mezclas-y-aleaciones.** Una palanca en un plano.
12. **quimica.reacciones-y-balance.** Contar átomos a cada lado, en fila.
13. **quimica.nomenclatura-inorganica.** Pernos y huecos vistos desde arriba: el respaldo plano de la pieza ya es esa vista.
14. **quimica.materia-y-energia.** Cortes laterales de cada montaje. De paso se corrige la sal del destilador.
15. **razonamiento-matematico.certezas.** Una cuenta en fila con objetos que se voltean.

Después, las 20 de veredicto «las dos», caso por caso: se deja en 3D el caso que usa la profundidad y los casos planos pasan a una mesa 2D. Y las 3D de tandas anteriores que el barrido marcó (lista de la sección 6).

**También hay cambios en el otro sentido.** El barrido encontró diez mesas 2D de geometría que piden 3D: cinco de `geometria-del-espacio` (rectas y planos en dibujo oblicuo fijo, donde los ángulos rectos no se ven rectos y las rectas cruzadas parecen cortarse), dos alambres de `poliedros` con un deslizador «girar el sólido», dos de `prisma-y-piramide` y `reflejo-plano` de `simetria`. Varias repiten una escena que la mesa 3D de su misma unidad ya tiene: lo más barato es fundirlas ahí.

## 8. Lo que se corrigió en esta rama

- **fisica.fisica-moderna:** El rótulo de la figura decía «Kmáx = 1,01 eV» y la lectura «Kmáx = 1,02 eV» (casos Reflector rojo, Pila que frena y Tres metales): dos redondeos distintos de 1,015… · En Tres metales el rótulo «φ = 5,6» del platino salía atenuado, como tapado, en la vista inicial: su punto quedaba dentro de la columna (`nucleo/fotoelectrico3d.js:96`) · El «bien» del reto 4 llamaba «potencial de frenado de 1,5 V» al voltaje de la pila; el examen reserva ese nombre para el voltaje que detiene justo a los más rápidos…
- **fisica.ondas-electromagneticas:** Microondas, girado hacia atrás: la pared del fondo era opaca y tapaba toda la onda; se veía solo una pared con «E», «B» y «c» atenuados…
- **quimica.biomoleculas-y-productos-naturales:** El ADN y la hélice α salían enrollados hacia la izquierda (imagen en espejo): las dos son dextrógiras y el sentido del ADN se pregunta. Venía de…
- **quimica.hidrocarburos:** El texto alternativo decía el giro sin redondear mientras la animación corre («girada 39.99599999999998°», con punto decimal) (`nucleo/hidrocarburos3d.js:156`)
- **quimica.mol-y-composicion:** En «Igual masa» con m ≥ 110 g la columna de agua se salía del cuadro por arriba (con 100 g quedaba al borde), y en «Junto a un gas» con n = 2 la caja de 44,8 L y su… · Texto alternativo en singular con más de un mol («2 mol de azúcar ocupa», «2 mol de oxígeno… llena»)
- **quimica.nomenclatura-inorganica:** Con la vista inicial los pernos quedaban detrás del bloque del catión: no se veía qué «sobra» sin girar hasta casi mirar desde arriba (`x-cal-t0.png`, comparar con… · Texto alternativo «1 Ca²⁺ suman +2 y 1 OH⁻ suman −1»
- **quimica.reacciones-y-balance:** Reto 3 ya cumplido al entrar: «En el cohete, deja que sobre solo oxígeno a la izquierda» se cumplía con solo elegir Cohete, porque 1-1-1 ya deja 1 O de más… · Texto alternativo «junto a el cohete», «junto a el clavo», «junto a el vaso»
- **quimica.recursos-naturales:** Lectura mal construida en los extremos: «Plato a 0 °C: hierve gases» y, sin artículo, «hierve residuo» (`contenido/teoria/quimica/recursos-naturales.js`, lectura de… · De 325 °C para arriba el rótulo de la temperatura caía sobre «residuo» y lo tapaba, justo cuando «residuo» es la respuesta (`x-c-torre350.png`)
- **algebra.ecuaciones-lineales-y-cuadraticas:** La balanza en equilibrio se veía inclinada: con la vista de partida girada 22°, el platillo izquierdo quedaba más arriba en la pantalla por la perspectiva y parecía que…
- **algebra.exponenciales-y-logaritmos:** Con n = 0 la lectura decía «2⁰ = 1 capas» y «1 granos», y la descripción, «doblada 1 veces», «1 capas» (`contenido/teoria/algebra/exponenciales-y-logaritmos.js`, lectura… · El rótulo del café redondeaba a un decimal («+1,9 °C») y la lectura a dos («1,88 °C»): dos números para lo mismo (`nucleo/kit/piezas/alg-exponencial-3d.js:26`) · La lectura ponía «=» delante de valores redondeados (2 · 0,5⁴ = 0,13 m, cuando es 0,125)
- **algebra.funciones:** Mientras el agua entra sola, la lectura y el rótulo redondeaban V a un decimal pero calculaban h con el V sin redondear: se leía «1,6 L → 8,2 cm» en el vaso (5 · 1,6 =…
- **algebra.matrices-y-determinantes:** La lectura separaba sus partes con «·», que en esta unidad es el signo de multiplicar: «w = (0; 0; 1) · 1 piso de 6 cubos · det A = 6» se lee como un producto…
- **algebra.numeros-complejos:** Con /z/ grande (z = 3 + 3i) los peldaños se alargaban y el caracol se salía del cuadro por arriba y por los lados (`nucleo/complejos3d.js`, caso `escalera`)
- **algebra.programacion-lineal:** La mesa no mostraba la función objetivo: Z = 40x + 50y solo estaba en la descripción para lectores de pantalla, y el alumno no podía saber de dónde salía «S/ 220»… · La descripción decía «de el gallinero» y «de el puesto de la feria» (`nucleo/planes3d.js`)
- **algebra.sistemas-de-ecuaciones:** La lectura decía «sin solución, se cortan de a dos» (regional) y «sin solución (paralelos)», distinto de la descripción, que dice «de dos en dos»…
- **aritmetica.analisis-combinatorio:** Con los valores de partida (n = 5, r = 3), un toque en «Mesa redonda» dejaba ver la respuesta de la Predice 3, `contenido/teoria/aritmetica/analisis-combinatorio.js:709` · El reto 5 («justo 10 equipos») se cumplía solo al entrar a «Equipo» con los valores de partida (C(5, 3) = 10), y su «bien» hablaba de «elegir 2 de 5» aunque en pantalla…
- **aritmetica.estadistica:** El reto 1 («que el agua se empareje justo en 5 cm») se cumplía solo: con el dato de partida 6 la media ya era 5 y bastaba esperar a que la escena avanzara,… · Reto 2 del balancín: la tabla queda horizontal solo en un paso de «Avance» (0,02; menos de una décima de segundo con la escena corriendo), y la pista mandaba a «llevar…
- **aritmetica.magnitudes-proporcionales:** El reto 3 («que la rueda dorada dé justo 3 vueltas») se cumplía al entrar a «Engranajes»: con n = 2, el valor de partida, la rueda ya tiene 16 dientes y da 3 vueltas,… · Plural con 1 en la lectura: «6² × 1 rayos = 36» y «48 dientes × 1 vueltas = 48» · El rótulo del tanque decía «minuto 9» con 173 L (20 L/min × 9 = 180): redondeaba el minuto al entero
- **aritmetica.mcd-y-mcm:** En el cubo de ladrillos los rótulos decían «2 de 12», «3 de 8» y «4 de 6», sin unidad y fáciles de leer como «2 de cada 12», `nucleo/mcdmcm3d.js:115`
- **aritmetica.mezclas-y-aleaciones:** El texto alternativo decía «Una regla en equilibrio» también cuando seguía cayendo, y «oro de 12 quilates (12 quilates)»
- **aritmetica.numeracion:** La palabra «base» de la consigna y del control «Lugar y base» se puede tocar y abre la definición de **«base del porcentaje»** («Se explica en Tanto por ciento…»), no la…
- **aritmetica.numeros-racionales:** Texto alternativo: «1/2 de 1/2 son 1 trozos», `nucleo/fracciones3d.js:80`
- **aritmetica.potenciacion-y-radicacion:** El «bien» del reto 2 daba la regla de la Predice 3 («El patio siguiente pide 2k + 1 losetas: pueden sobrar hasta 2k»),… · Plural con 1: la lectura decía «faltan 1» (N = 80, 63, 48…) y el texto alternativo «Sobran 1 y faltan 1»
- **geometria.circunferencia:** Faja con «Medida» en 1 (dos poleas de 20 cm, el destino del reto 6): el rótulo «r₁ = 20 cm» tapaba la polea izquierda, su radio y la escuadra en T₁
- **geometria.geometria-analitica:** Reto 1, texto de acierto: preguntaba «¿Hay otro lugar para Q?» y en la mesa no lo hay (con x de 2 a 6 e y de 1 a 4, la única distancia 5 es Q(2; 2)): mandaba a buscar…
- **geometria.longitud-y-areas-circulares:** Reto 1, texto de acierto: decía «con 5 cm de radio, unos 31,4 cm» también cuando el alumno lo lograba con r = 6 (37,7 cm)
- **geometria.poligonos-regulares:** Los rótulos de R, a y ℓ iban sin unidad («R = 2») y la unidad cambia con el objeto (cm, m, dm): no se sabía qué medía cada número · Reto 1 (lápiz parado en una arista): con «avance» en 0,48 la lectura ya decía «Centro a 2 cm» y el reto no se cumplía (pedía más de 0,9995 · R); pausando a mano, la…
- **geometria.proporcionalidad-y-semejanza:** El «bien» del reto 4 decía «pantalla» y la escena y el texto alternativo dicen «papel»
- **geometria.relaciones-metricas:** En la Bola de vidrio la lectura decía «PC · PD = 3 · 4 = 12» con los números de PA y PB, mientras los rótulos marcan PC ≈ 3,34 y PD ≈ 3,59: se leía como si PC fuera 3 y… · El texto alternativo del Techo decía «El pendolón parte la viga», y en la unidad AC es el «tirante» (34 veces) y «vigas» son las inclinadas
- **geometria.simetria:** El cántaro se veía de entrada con una sola asa (la otra quedaba detrás del cuerpo), y el reto 6 habla de «las dos asas» y de qué pasaría «con una sola asa» · El texto alternativo de los giros decía «alrededor de el eje vertical» · Con giro de 0° la lectura dice «Giro de 0°: la copia no se movió» y el texto alternativo decía «La copia calza justo encima: es una simetría»
- **trigonometria.coordenadas-polares-y-complejos:** La consigna decía «En el barco y la grúa» y el control se llama «Radar».
- **trigonometria.funciones-trigonometricas:** El reto 4 («pausa cuando el foco pase por la altura del eje») es imposible con 10 de las 32 combinaciones de B y C (B = 2 con C = 45°, 135°, 225° o 315°; B = 4 con C =…
- **trigonometria.recta-en-el-plano:** En la escalera eléctrica la figura rotula m₁ y m₂ y la lectura decía «m».
- **razonamiento-matematico.certezas:** El reto 4 de los guantes decía lo contrario de lo que se ve: en el peor caso el motor saca primero **todos los derechos** y deja los izquierdos (lo confirma el orden del…
- **razonamiento-matematico.maximos-y-minimos:** La lectura decía «L ≈ 10 m» y «L ≈ 15 cm» en los óptimos, donde el valor es exacto (`maximos-y-minimos.js`, lectura de la mesa)
- **razonamiento-matematico.razonamiento-inductivo:** La torre rotulaba la columna y solo tres de sus cuatro brazos, mientras la lectura dice «3 + 4 × 3»: quien suma los rótulos obtiene 12, no 15 (`nucleo/patrones3d.js`,…
- **razonamiento-matematico.traslados-y-puntos-cardinales:** El rumbo de la sombra salía como «suroeste» o «sureste» todo el día salvo al mediodía: a las 8:00 y a las 16:00 la sombra se aparta 81° del sur (apunta casi al oeste y… · El «bien» del reto de la sombra decía, sin condición, «Es mediodía. El lado contrario de la sombra señala el norte»: a 15,5° sur eso falla de noviembre a enero, cuando… · El texto alternativo decía «a las 15 horas» cuando la lectura marcaba 15:16 (truncaba la hora y daba el largo de las 15:16)

## 9. Lo que depende de la pantalla común o del kit (no se tocó)

Para la conversación «Laboratorio · auditoría y rediseño de la pantalla». No se tocó `app/teoria.js` ni `app/estilos.css`.

- Controles que no hacen nada en el caso elegido (unas 15 mesas de las 52): esconder o apagar un control según el caso depende de app/teoria.js.
- Los retos de «pausa cuando…» se dan por logrados sin pausar en algunas mesas (balanza, recursos, calor en marcha): lo decide cómo la pantalla comprueba los retos.
- El reto visible no cambia al cambiar de situación: un reto de «Alcance» se queda puesto mientras se mira «Tren y túnel».
- Los rótulos de atrás, al girar unos 130°, se atenúan encima de otros o quedan detrás de la figura. Pasa en casi todas las mesas 3D y se arregla en las piezas o en nucleo/kit/vivo3d.js.
- El deslizador muestra «100°C» sin espacio (sepUnidad en app/teoria.js trata «°C» como símbolo de ángulo).
- El contador «0 de 6» de retos no se movió en una prueba en puntos-notables aunque la condición se cumplía a la vista; no se investigó.
- Los logros de los retos se guardan por número dentro del id de la mesa: reordenar retos cambia qué reto aparece como logrado.
- La manija de arrastre es un círculo relleno que tapa lo que agarra (un vehículo, un símbolo): impide arrastrar el objeto mismo.
- El glosario de aritmética marca «base» como «base del porcentaje» en nueve unidades (la forma suelta «base» está declarada en porcentajes.js); solo se tapó en numeración.
- Subir VERSION en app/sw.js: no se tocó. Cambiaron motores y piezas de nucleo/.

## 10. Pruebas y lo que no se miró

Pruebas corridas al cerrar, todas en verde:

- `node --test` sobre los 123 archivos de prueba que la Mesa 7 y esta auditoría agregaron o cambiaron (motores `nucleo/*3d.test.js`, piezas y pruebas de unidad): 885 de 885.
- Las otras 22 pruebas de unidad de las unidades de la Mesa 7 (`contenido/teoria/<curso>/<unidad>.test.js`): 472 de 472.
- `contenido/teoria/teoria.test.js` (el validador común de las 158 unidades): la primera corrida marcó dos textos cambiados en la auditoría (un acierto de reto de 21 palabras en traslados y un término del glosario que quedó sin uso en física moderna); se corrigieron y esas dos unidades se volvieron a validar en verde. Las otras 162 pruebas de esa corrida pasaron; **no se repitió la corrida entera** después del arreglo.
- `npm run catalogo` después de los cambios de glosario y de `requiere`.
- La mesa 2D de MRU: sus pruebas de motor y de pieza, los arrastres con el ratón real de Playwright (reloj, distancia y recta cambian sus controles) y las capturas de los cinco casos en claro y en oscuro.

Lo que no se comprobó, en general (cada informe lo dice literal por unidad):

- Los retos que piden guardar casos se revisaron en el código, no jugándolos en el navegador (salvo unos pocos).
- El tema oscuro se abrió en una o dos capturas por unidad, no en todos los casos.
- No se probó en un celular real, ni la lupa, ni el respaldo plano sin WebGL, ni con lector de pantalla.
- Las densidades, los intervalos de ebullición de las fracciones del petróleo y el rango de ley del cobre de la mesa de recursos naturales no se verificaron contra una fuente.
- En el barrido ligero las mesas 2D se vieron solo en el estado en que abren.
- La suite entera (`npm test`) no se corrió: va al integrar.

## 11. Segunda parte: las 24 corregidas (22 dic, tras la aprobación de Gerson)

Criterio aprobado para la Regla 3: ninguna mesa abre con el caso de una Predice de su unidad ni escribe la regla en la lectura; si el caso es el corazón de la mesa, se cambia la Predice. Cada unidad tiene su commit. Cada mesa corregida se miró en la app con la pantalla nueva del laboratorio, en computadora (1333 × 790) y en celular (360 × 780), con clics reales y girándola. El detalle de cada cambio, con el texto de antes y el de ahora, está en `herramientas/auditoria-lab/informes/correccion-*.md`.

| Unidad | Era | Qué se corrigió | Qué queda |
|---|---|---|---|
| quimica.materia-y-energia | Por corregir | Al destilar, la mezcla es de 200 g y la sal que se dibuja disuelta siempre cabe en el agua (36 g por cada 100 g a 20 °C); la que ya no cabe se va al fondo. El reto 3 conserva su texto y su número. El agua va en turquesa y el CO₂ en violeta en la lectura. | Los rótulos tenues detrás del vidrio al girar. La solubilidad sale de la página de datos de Wikipedia, que cita el CRC Handbook; no se abrió el CRC. |
| quimica.recursos-naturales | Por corregir | En la torre las fracciones «se recogen» y el residuo «sigue líquido y sale por el fondo»; el tanque del queroseno ya se ve; la ley del cobre de la mesa pasó de 1–8 % a 0,5–3 %, con los retos 2 y 3 ajustados en su número. | Decisión tuya: las fuentes dan diésel de 200 a 350 °C y residuo sobre 370 °C, y la unidad usa 250–350 y «sobre 350»; cambiarlo mueve la idea 1 y la mesa «dos-platos». No se pudo verificar el corte de «gases hasta 30 °C» ni leyes de minas peruanas. El juego de la idea 4 y «mena-barras» siguen con topes altos para cobre. «100°C» sin espacio es de la pantalla. |
| algebra.funciones | Por corregir | La pizarra con la gráfica h(V) mira siempre a la cámara: ya no sale de canto ni al revés. Los ejes dicen «V» y «h». | De costado (entre 60° y 120°), la pizarra y el recipiente quedan en fila y uno tapa parte del otro; quitarlo pide sacar la gráfica a un panel fijo, que es rediseño. |
| algebra.matrices-y-determinantes | Por corregir | Cada flecha lleva sus números («u = (3; 0; 0)», «v = (0; 2; 0)», «w = …») y no se apaga detrás de los objetos. El acierto del reto 1 ya no escribe la regla. | En celular, al girar, dos rótulos pueden encimarse un momento. |
| algebra.numeros-complejos | Por corregir | El puente dice su cuenta: «altura = (x − 1)² + 4» sobre el cable y la lectura dice dónde vale 0. La Predice de la idea 2 cambió (ahora multiplica 2i por −i) y el caracol se quedó. | El rótulo «Im» queda tapado por los peldaños del caracol; en celular, con b = 3, las torres del puente se salen por arriba. |
| algebra.programacion-lineal | Por corregir | Cada restricción va rotulada junto a su borde («harina: 2x + 3y ≤ 24») y los rótulos dicen qué cuentan x e y. Salió «El techo de Z»; los casos guardados en ella pasan a «Z que gira y se desliza». | Decisión tuya: «Z que gira y se desliza» (2D) también deja ver la clave de la Predice de la idea 4 (el óptimo salta de vértice); ese gesto es su corazón, así que tocaría cambiar la Predice. En celular algunos rótulos quedan lejos de su borde. |
| trigonometria.angulos-en-posicion-normal | Por corregir | Los ejes terminan en punta y llevan su nombre, los cuadrantes van numerados y la lectura da siempre las coordenadas de P. Los retos hablan de cuadrantes y signos, no de «izquierda» o «fondo». | El giro del lado final sigue en bucle (la pantalla no tiene un modo de una sola pasada). |
| trigonometria.coordenadas-polares-y-complejos | Por corregir | La consigna y la lectura dicen que el primer escalón es z y el escalón k es zᵏ. Los aciertos de tres retos ya no escriben la regla. Los controles que no actúan los apaga la pantalla nueva. | x e y sin rótulo en Radar y Grúa (la figura se tapaba). |
| trigonometria.funciones-trigonometricas | Por corregir | El papel se ve por las dos caras: por detrás queda un velo que deja ver la onda. El reto 4 se puede cumplir desde cualquier B (dice «Puedes cambiar C»). La lectura es una oración. | Vista por detrás, la onda se ve al revés (es lo que corresponde); limitar el giro es del kit. |
| razonamiento-matematico.juegos-recreativos | Por corregir | Las cerillas salieron de la idea 6 (que ahora muestra su propio juego de la cuadrícula) y la consigna dice que son otro acertijo. Los rótulos de la torre se quedan al lado del dado con cualquier giro. | El vaso de utilería tapa el dado de abajo en algunos giros. |
| fisica.fisica-moderna | Regla 3 | El «Reflector rojo» pasó a «Reflector verde» (6 × 10¹⁴ Hz, hf = 2,49 eV): arranca muchos electrones lentos y ya no es la situación de la Predice de la idea 1. El reto 1 conserva su número. | En cualquier montaje el alumno puede bajar la frecuencia bajo el umbral y subir el brillo: no se puede quitar sin vaciar la mesa. En celular, en «Tres metales», los rótulos de φ se pisan un poco. |
| fisica.mruv-y-caida-libre | Regla 3 | La Pista ya no dibuja ni rotula la aceleración del auto. El Pozo entra completo, el riel del tiempo lleva una marca por foto y la lectura dice hacia dónde va el cuerpo. | El reto 5 se sigue cumpliendo al entrar a Pista con «Media» (no se reordenan retos). La barra de posición no lleva números. |
| fisica.ondas-electromagneticas | Regla 3 | La antena es ahora una radio AM de 1,5 MHz (λ = 200 m). El par «100 MHz → 3 m» salió de los cuatro lugares donde estaba: esta mesa, el glosario, un reto de «onda-larga» y la mesa «onda-3d». | Que los radios de mano usan unos 150 MHz se afirma de memoria (VHF, 136 a 174 MHz), sin fuente en el repo. |
| fisica.termodinamica | Regla 3 | W va macizo y ΔU rayado, sin color nuevo, en la mesa 3D y en las barras 2D; se distinguen también en tema oscuro. La mesa ya no trae el «Baño de agua» (el caso de la Predice de la idea 4) y se llama «La misma energía, cuatro destinos». | Decisión del agente que puedes revertir: quitar el Baño de agua (el caso sigue en el motor y la pieza). El reto 4 se cumple al entrar al caso con aire y 50 J. El Motor deja restar el calor neto que pregunta la Predice de la idea 5. |
| quimica.funciones-organicas | Regla 3 | Cambió la Predice de la idea 2: ahora pregunta por un C=O en un anillo de seis carbonos, que ninguna mesa muestra. Los aciertos de los retos 1 y 5 ya no escriben la regla. | El reto de la pirámide no puede exigir girar (la mesa no recibe el giro de la vista): ahora pide encontrar la molécula con un átomo fuera del plano. |
| quimica.hidrocarburos | Regla 3 | Cambió la Predice de la idea 5: el 1,2-dicloroeteno tiene cis y trans; ¿los tiene también el 1,2-dicloroetano? Se cambió la Predice y no la mesa porque la otra mesa 3D de la unidad, «enlace-que-gira», muestra lo mismo. | «enlace-que-gira» no pasó por la auditoría y sigue dejando ver el principio (el enlace simple gira). Las barreras de giro del cálculo de comprobación se pusieron de memoria. |
| quimica.mol-y-composicion | Regla 3 | «Igual masa» muestra agua, sal, hierro y cobre, sin el azúcar: el caso «18 g de agua y de azúcar» queda para la Predice de la idea 2. | Con «Azúcar» elegida en «Igual masa», la lectura dice que el azúcar no entra en esa escena. El principio (misma masa, distintos moles) sigue a la vista con agua y sal. |
| trigonometria.razones-trigonometricas-agudas | Regla 3 | El reto 2 pasó a la cometa y ya no repite la Predice de la idea 1; los aciertos de los retos 1 y 5 piden comparar en vez de escribir la regla. «α = 60°» ya no pisa «H = 50 cm» y los rótulos no se apagan al girar. | Con Escalera y α, quien lo busque todavía ve «CO» sobre el piso, con otros datos que la Predice: es el corazón de la mesa. |
| trigonometria.recta-en-el-plano | Regla 3 | Con Δx = 0 la mesa dice «la recta es vertical y θ = 90°», sin «m: no hay». La consigna avisa la escala del teleférico y la carretera, y la figura avisa cuando se mira desde atrás. También se corrigió la mesa «dos-puntos», que adelantaba la misma Predice. | El giro no se puede limitar desde la pieza. θ y m llevan el mismo color (viene de la unidad). |
| geometria.areas-poligonales | Regla 3 | La cometa de la mesa es un rombo (varillas que se cruzan por el medio), con d₁ y d₂ en rótulos, lectura y dos deslizadores propios. La Predice de la idea 4 conserva su pregunta. | El botón del caso sigue diciendo «Cometa». El rótulo «b» del mural sigue abajo del lado vertical. |
| algebra.sistemas-de-ecuaciones | Recomendación | Las tres ecuaciones van en carmín, verde y tinta con el plano rayado, igual en las dos mesas; el azul fijo salió. No alcanzan los cinco colores del sistema para un trío que no pise x, y, z, así que la tercera va por forma. | En tema oscuro, la recta y el punto comunes resaltan menos sobre el plano rayado. Si prefieres un sexto color del sistema, es una línea en cada pieza. |
| aritmetica.mcd-y-mcm | Recomendación | Salió la mesa repetida de ladrillos. Los casos guardados en ella se mudan solos a la escena «Ladrillos» de la mesa nueva. Ningún reto de la mesa nueva cambió de número respecto de main. | Sus retos no pasaron a la mesa nueva: una mesa admite 6 retos y ya los tiene. Los logros de la mesa vieja quedan guardados pero no se muestran. Están escritos y probados por si se sube el tope a 8. |
| aritmetica.mezclas-y-aleaciones | Recomendación | «Pintura» mezcla pintura celeste al 20 % de azul con pintura azul al 50 %. El reto 4 conserva su número y su sentido («una pintura al 30 % de azul»). Sin «grados» ni «alcohol». | Los retos se dan por logrados antes de que el apoyo llegue a nivel (ya pasaba). |
| razonamiento-matematico.razonamiento-inductivo | Recomendación | Los retos 1 a 5 vuelven a ser los de «El cubo que crece», en su número (una prueba confirma que quien logró el viejo logra el de hoy). El sexto es nuevo. La mesa abre con el cubo. | Salieron tres retos que solo existían en la rama. Un caso guardado antes de los patrones se abre como cubo si la mesa está en «Cubo pintado», que es como abre; si el alumno cambió antes de patrón, queda el que esté puesto (es de la pantalla). |
| razonamiento-verbal.textos-discontinuos | Recomendación | «El eje libre» recibió al final el reto de exagerar menos (eje desde 60 t), con su acierto rehecho para que sea cierto con cualquier venta. | Nada. |

Además, fuera de las 52: en `fisica.dinamica`, mesa `ascensor-libre`, el reloj no cambiaba nada (lo avisó la conversación de la pantalla). Ahora el ascensor parte del reposo y la flecha de la velocidad crece con v = a · t; la balanza no cambia. Id y retos, iguales.

### Predice cambiadas y lector en frío

Se cambiaron tres Predice, cada una con opciones que salen de errores ya documentados en su unidad y con la respuesta comprobada con un cálculo aparte:

- **quimica.funciones-organicas, idea 2:** un C=O en un anillo de seis carbonos, donde no hay extremos (respuesta: una cetona; comprobado con el motor de la plantilla, ciclohexanona).
- **quimica.hidrocarburos, idea 5:** el 1,2-dicloroeteno tiene cis y trans; ¿los tiene el 1,2-dicloroetano? (respuesta: no, el enlace simple gira).
- **algebra.numeros-complejos, idea 2:** 2i multiplicado por −i (respuesta: 2; (2i)(−i) = −2i² = 2).

Un lector en frío las leyó como alumno, sin ver el código (`informes/lector-frio-predice.md`). La de complejos pasó. Las dos de química pasaron con cambios, que ya se aplicaron: en funciones orgánicas, la pregunta y un `siFuera` más claros; en hidrocarburos, uno necesario: el giro del enlace no se enseñaba ni antes ni después de la Predice, así que la regla, un paso nuevo del «Mira» y una tarjeta del «Lee» dicen ahora que el enlace doble no deja girar un carbono respecto del otro. **El lector no vio las figuras** (la herramienta de texto no las arma) y no se hizo una segunda lectura en frío después de aplicar sus cambios.

### Logros y casos guardados

- **razonamiento-inductivo:** los retos 1 a 5 son otra vez los de main, en su número; una prueba recorre los estados de la mesa vieja y confirma que quien logró el reto viejo logra el de hoy. Ningún alumno ve marcado un reto que no hizo.
- **mcd-y-mcm y programacion-lineal:** al retirar una mesa, sus casos guardados quedaban abriéndose mal desde Perfil. `nucleo/avance.js` tiene ahora `mesaRetirada`, que los muda una sola vez a la mesa que conserva la escena (con prueba en `nucleo/avance.test.js`). Los **logros** de las dos mesas retiradas quedan guardados pero ya no se muestran, porque sus retos no existen en la mesa destino: en MCD y MCM no entraron por el tope de 6 retos por mesa. Si quieres que no se pierdan de vista, hay que subir ese tope (es de `nucleo/teoria.js`) y pegar los dos retos que ya están escritos en el informe.
- **termodinamica:** un caso guardado con el «Baño de agua» abre en el primer caso de la mesa; no se escribió una migración para eso.

### Fuentes de recursos naturales (consulta del 22 dic 2026)

- **Coinciden:** queroseno 150–275 °C y gasolina 30–200 °C (Wikipedia, «Kerosene» y «Naphtha»); cobre refinado de 99,99 % (Wikipedia, «Copper extraction»).
- **No coincidía y se corrigió:** la ley del cobre de la mesa, de 1–8 % a 0,5–3 % (las fuentes dan un promedio bajo 0,6 %, cerca de 1 % hoy y 1–2 % antes: Wikipedia y Kupferverband). El tope de 3 % lo eligió el agente.
- **No coinciden y no se cambiaron (decisión de Gerson):** diésel 200–350 °C en la fuente contra 250–350 en la unidad; residuo «sobre 370–380 °C» contra «sobre 350».
- **No se pudo verificar:** el corte «gases hasta 30 °C», los cortes de 250 y 350 °C en una fuente primaria (las páginas no abrieron), leyes de minas peruanas y de zinc y plomo.
- **Densidades:** la mesa y la unidad no usan ninguna; no había nada que contrastar. Las URL están en `informes/correccion-quimica-1.md`.

### Decisiones que quedan para Gerson

1. **programacion-lineal:** «Z que gira y se desliza» (2D) deja ver la clave de la Predice de la idea 4. Tocaría cambiar esa Predice.
2. **termodinamica:** se quitó el «Baño de agua» de la mesa en vez de cambiar la Predice de la idea 4 (la idea guarda el isotérmico a propósito). Se puede reponer: el caso sigue en el motor.
3. **recursos-naturales:** los intervalos del diésel y del residuo (arriba).
4. **sistemas-de-ecuaciones:** la tercera ecuación va en tinta rayada porque no hay un tercer color libre; la alternativa es un sexto color del sistema.
5. **hidrocarburos:** la mesa «enlace-que-gira», que no era de las 52, sigue dejando ver que el enlace simple gira.
6. **mcd-y-mcm:** subir o no el tope de retos para recuperar los dos de la mesa retirada.
7. **funciones:** de costado, la pizarra y el recipiente se tapan; quitarlo del todo pide un panel fijo para la gráfica.

### Pruebas de esta segunda parte

- La suite entera (`node --test` sobre los 825 archivos de prueba del repo), partida en cuatro trozos paralelos: **16 994 pruebas, 0 fallas** (5 515 + 6 195 + 5 120, y las 164 del validador común de teoría).
- Durante esa corrida se aplicaron los cambios del lector en frío a `funciones-organicas.js` e `hidrocarburos.js`; esas dos unidades se validaron después por separado con el validador común (pass 1, fail 0 cada una). La suite entera no se repitió después de ese último commit.
- `npm run catalogo` al final.

### Lo que no se miró en esta segunda parte

- El tema oscuro, salvo en termodinámica y sistemas de ecuaciones.
- Un celular real, la lupa y el respaldo plano sin WebGL.
- Los retos que piden guardar casos: casi todos se comprobaron con el motor, no jugándolos.
- Las figuras de las tres Predice nuevas no pasaron por el lector en frío; los agentes que las hicieron sí las vieron en la app.
- No se subió `VERSION` en `app/sw.js`.
