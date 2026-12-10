# Propuesta de ideas: Electrostática

Unidad: `fisica.electrostatica`. Curso: Física. Etapa 15. Fecha: 10 de diciembre de 2026. Método delegado
(`docs/metodo/unidad/etapa-delegada.md` y `lecciones-e10-e11.md`): Gerson delegó el criterio y revisa después.

No hay CONFLICTO CRÍTICO con lo publicado ni con una decisión escrita de Gerson.

## 0. Diagnóstico y alcance

La unidad publicada (versión 0.1.0, sin `calidad: 2`) tiene seis ideas: `electrizacion`, `coulomb`, `campo-potencial`,
`campo-uniforme`, `serie-paralelo` y `energia-condensador`. Sus figuras son esquemas de `fis-lienzo`, `fis-circuito` y
`fis-cuentas`: discos con un «+», sin mesa, soporte ni objeto. Le falta casi todo el contrato: no tiene «Lee», misión,
leyenda, ejemplos, «Así se resuelve», «En el mundo», `datos`, `letras` ni glosario con `simple`. Cosas que se arrastran:
el campo E en verde junto a q naranja y F carmín (el par que el molde §5b prohíbe); cargas de microcoulombs en esferitas
a 3 cm (40 N entre dos bolitas, y un campo en su superficie mayor que el que aguanta el aire); la idea 1 solo reparte
carga por contacto y no dice qué es cargar un cuerpo ni cuenta electrones (San Marcos 2025-I lo pidió); el campo y el
potencial llegan juntos en una sola idea, que es justo la confusión que la unidad quiere deshacer.

**Qué preguntan.** San Marcos, 16 preguntas de 2019-I a 2027-I (`docs/datos/admision-unmsm.csv`): condensadores en serie
y en paralelo o mixtos (5), capacidad de un condensador plano (1), energía de un condensador (2, una de un flash),
Coulomb con equilibrio o con signos (3), electrización por contacto con conteo de electrones (1), campo y potencial de
cargas puntuales (3) y trabajo del campo con diferencia de potencial (1). La UNI (semanas 13 a 15 del CEPRE 2026-2) pide
además el punto de campo nulo (UNI 2009-2), el movimiento en un campo uniforme y la comparación de energías entre un
condensador y una serie (UNI 2017-1). El ítem fis-11 de la reserva reparte carga entre esferas de distinto radio.

**Investigación de ChatGPT** (`docs/investigacion/etapa15/fisica.electrostatica.md`, por verificar). Se toma: el orden
«carga → fuerza → campo → potencial → condensadores»; el globo y la chompa como primer objeto; separar la fuente de la
carga de prueba; el campo y el potencial en ideas distintas; decir siempre si el condensador sigue conectado; los
códigos de error ACT (Maloney y otros 2001, documentado; es el EL1 del informe del repo), y NEU, CRE, INV, DIR, PRU, ESC,
CERO, FIJ y AIS como hipótesis de diseño. Se descarta: su idea 5 «Un conductor se reorganiza hasta el equilibrio» como
idea propia (cavidades, Gauss y blindaje no salen en la muestra de San Marcos y la UNI los pide poco; del conductor queda
lo que sí se pregunta: todo él está a un mismo potencial, en ejemplos de la idea 4 con su dato), la densidad de energía
u = ε E²/2, la reconexión de condensadores cargados y el dato de CENEPRED sobre descargas en Puno (trata de un riesgo con
víctimas). Sus guiones resuelven con símbolos: todos los números de esta unidad se calcularon aparte.

**Alcance.** Seis ideas. Se conservan cinco ids; `campo-uniforme` se va (el campo entre placas pasa a `campo`, como
ejemplo, y a `campo-potencial`, con E = ΔV / d) y entra `campo`, para que el campo tenga su idea antes del potencial. La
capacidad y las asociaciones ocupan dos ideas porque son la mitad de lo que pregunta San Marcos.

## 1. Ideas en orden

| # | id | Título | Aprendizaje |
| --- | --- | --- | --- |
| 1 | `electrizacion` | Carga y electrización | Cargar un cuerpo es pasarle o quitarle electrones: la carga total se conserva, vale n · e, y dos esferas metálicas iguales que se tocan se la reparten por mitades. |
| 2 | `coulomb` | La ley de Coulomb | Dos cargas puntuales se ejercen fuerzas de igual magnitud y sentido opuesto: F = k · q₁ · q₂ / r². |
| 3 | `campo` | El campo eléctrico | El campo de un punto es la fuerza por cada coulomb, E = F / q; lo ponen las fuentes (k · Q / r²), no la sonda, y los de varias fuentes se suman como flechas. |
| 4 | `campo-potencial` | Potencial eléctrico | El potencial es energía por cada coulomb: un número con signo (k · Q / r) que se suma sin flechas; W = q · (V_A − V_B) y, entre placas, E = ΔV / d. |
| 5 | `serie-paralelo` | Condensadores en serie y paralelo | C = Q / ΔV; en serie, la misma carga y los voltajes se suman; en paralelo, el mismo voltaje y las cargas se suman. |
| 6 | `energia-condensador` | Energía de un condensador | C = ε₀ · A / d y U = ½ · Q · ΔV; conectado se mantiene el voltaje y aislado se mantiene la carga. |

`requiere` sigue en `fisica.dinamica` (fuerza, tercera ley, F = m · a) y `fisica.trabajo-y-energia` (trabajo y energía
potencial). Ninguna idea usa algo posterior: la 2 usa la carga de la 1; la 3 divide la fuerza de la 2; la 4 usa el campo
de la 3 para compararlo con el potencial; la 5 usa la diferencia de potencial de la 4; la 6 usa la capacidad de la 5.

## 2. Primera pantalla y objeto

Pieza nueva `fis-electro` (`nucleo/kit/piezas/fis-electro.js`), con dibujos de prueba (`data-prueba`):

| Idea | Objeto |
| --- | --- |
| 1 | un globo y una chompa de lana; después, unos papelitos y dos esferas metálicas con mango |
| 2 | dos esferitas metálicas sobre soportes de plástico, con una regla debajo y la flecha de la fuerza en cada una |
| 3 | una esfera cargada (la fuente) y una bolita de prueba con mango (la sonda), sobre la regla |
| 4 | la misma esfera con una sonda que marca voltios; después, dos esferas y dos placas con su pila |
| 5 | un condensador de los que traen los aparatos, con sus dos láminas, y el circuito con la pila (`fis-circuito`) |
| 6 | dos placas paralelas con su fuente y su interruptor, a separación variable |

## 3. Misiones

| Idea | Misión | Se cumple con |
| --- | --- | --- |
| 1 | Frota hasta dejar la chompa con +16 nC. | 8 frotadas (2 nC cada una) |
| 2 | Con 4 nC en cada esfera, haz que la fuerza sea de 40 μN. | r = 6 cm |
| 3 | Haz que la sonda de 2 nC sienta una fuerza de 20 μN. | q = 2 nC y r = 6 cm |
| 4 | Lleva la sonda a la izquierda de la esfera, donde marque 300 V. | lado izquierdo y r = 6 cm |
| 5 | En serie, haz que cada condensador guarde 24 μC. | serie y C₁ = 3 μF |
| 6 | Con la fuente en 20 V, haz que el condensador guarde 10 nJ. | 20 V y d = 2 mm |

## 4. Predicciones y errores

| Idea | Predicción (lo que el juego no mostró) | Correcta | Errores |
| --- | --- | --- | --- |
| 1 | El globo cargado se acerca, sin tocar, a unos papelitos neutros. | Los atrae y siguen neutros | NEU (neutro = sin cargas), CRE (aparece carga nueva), EL-REPELE |
| 2 | Cargas distintas, 2 nC y 8 nC a 6 cm: ¿sobre cuál actúa la fuerza mayor? | La misma sobre las dos | EL1 (la mayor recibe o hace más; Maloney 2001), EL2, EL-MASA |
| 3 | Se cambia la sonda de +2 nC por una de −2 nC en el mismo punto. | El campo sigue; la fuerza se invierte | PRU (el campo cambia con la sonda), DIR (la fuerza sigue al campo), EL-ANULA |
| 4 | En el punto medio de dos esferas de +2 nC a 12 cm, donde el campo es cero. | 600 V | EL-E0V (campo cero, potencial cero), EL-UNA (solo una), PRU |
| 5 | En serie, 2 μF y 6 μF con 18 μC cada uno: ¿cuál tiene más voltaje? | El de 2 μF | EL-CV (más capacidad, más voltaje), EL-REPARTO (mitad y mitad), EL-PARALELO |
| 6 | Cargado a 20 V, se desconecta y recién se separan las placas al doble. | Sube a 40 V | FIJ/EL-CON (el voltaje se queda), EL-INV (baja a 10 V), AIS (se descarga) |

Respaldo: EL1, EL2 y EL8 están en `docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md` (documentados); los
demás son hipótesis de diseño y así se declaran (`respaldo: 'hipotesis'` en la práctica).

## 5. Letras, unidades y colores

| Letra | Significado | Color |
| --- | --- | --- |
| q, q₁, q₂ | carga de un cuerpo o de la sonda, con signo | naranja `c-o` |
| Q | carga de la fuente; en un condensador, la carga de su placa positiva | naranja `c-o` |
| e | carga elemental, 1,6 × 10⁻¹⁹ C | tinta |
| n | número de electrones que pasan | tinta |
| r | distancia entre los centros de dos cargas, o de la fuente al punto | turquesa `c-i` |
| d | separación entre dos placas | turquesa `c-i` |
| F | fuerza eléctrica | carmín `c-h`, como las fuerzas de Gravitación |
| k | constante de Coulomb, 9 × 10⁹ N·m²/C² | tinta |
| E | campo eléctrico (aviso en «Lee» 3: en Trabajo y energía, E con subíndice era una energía) | tinta |
| V, V_A, V_B | potencial eléctrico de un punto | violeta `c-f` |
| ΔV | diferencia de potencial entre dos puntos o entre las placas (el voltaje) | violeta `c-f` |
| W | trabajo que hace el campo sobre una carga | tinta |
| U | energía potencial eléctrica (de una carga, o la que guarda un condensador) | tinta |
| C, C₁, C₂, C_eq | capacidad; la equivalente de una asociación | tinta |
| A | área de cada placa | tinta |
| ε₀ | permitividad del vacío, 8,85 × 10⁻¹² F/m | tinta |
| m, a | masa y aceleración de una partícula (Dinámica) | tinta |

Sin verde: E iría junto a q naranja y a F carmín. Pares del molde §5b: naranja–turquesa 0,114; naranja–violeta 0,189;
turquesa–violeta 0,101; violeta–carmín 0,167; turquesa–carmín 0,077; naranja–carmín 0,062 (F siempre con su flecha y su
letra). La respuesta en tinta va en negrita.

**Unidades.** Cargas en nanocoulombs y distancias en centímetros: son las de un globo frotado o una esferita de
laboratorio, y dan fuerzas de micronewtons, campos de kilonewtons por coulomb y potenciales de cientos de voltios. Con
ellas, una esfera de 1 cm con 10 nC tiene en su superficie un campo de 9 × 10⁵ N/C, menor que el que hace saltar la
chispa en el aire. Los ejemplos de examen usan también microcoulombs a decenas de centímetros, como los exámenes. En los
condensadores, microfaradios y voltios (microcoulombs y microjoules); en las placas del juego 6, picofaradios.

## 6. Ejemplos y práctica

90 ejemplos (15 por idea: 5, 5 y 5 por nivel; los de nivel 3, con cinco alternativas, la letra repartida y cada
distractor con su error y su valor). Cuentas rehechas aparte en `contenido/teoria/fisica/electrostatica.test.js`.

Práctica: plantilla nueva `fis-electro` (formato «predicciones», `TIPOS_POR_IDEA`, dos tipos por idea, 12 en total, niveles 1 y 2),
con `casos.json` verificados aparte y `papel.json` con Datos. Las tres plantillas viejas siguen en la ficha: la escena
`electrostatica` pasa a «Más mesas del tema» con `"rehacer": true`; `condensadores` y `cargas-sistema` (generadores de
antes) pasan también a «Más mesas del tema» con `"rehacer": true` (cierre del 10 dic: usan V para el voltaje, μC a
decenas de centímetros y la energía de un sistema de cargas, que la unidad no presenta, y su papel no trae Datos).

Prueba del curso: dos ítems a la reserva, `est-01` (dos esferas iguales se tocan: carga final y electrones que pasan) y
`est-02` (voltaje de un condensador en una serie), con su verificador.

## 7. Datos del mundo («En el mundo», teoría 4k)

| Idea | Hecho | Fuente | Estado |
| --- | --- | --- | --- |
| 1 | Los abejorros llegan a la flor con carga positiva y el polen salta hacia ellos. | Clarke y otros, Science 340 (2013), «Detection and Learning of Floral Electric Fields by Bumblebees» | de memoria del artículo: la carga media (unas decenas de picocoulombs) va con «unos» |
| 2 | El agua debilita unas 80 veces la atracción entre los iones de la sal. | CRC Handbook of Chemistry and Physics: constante dieléctrica del agua, 80,1 a 20 °C | valor de tabla |
| 3 | El aire deja de aislar a unos 3 millones de newtons por coulomb: ahí salta la chispa. | Valor de tabla de la rigidez dieléctrica del aire seco, unos 3 × 10⁶ V/m | valor de libro, con «unos» |
| 4 | Caminar sobre una alfombra te pone a miles de voltios, y la chispa casi no duele. | EOS/ESD Association, «Fundamentals of Electrostatic Discharge», parte 1 (tabla de voltajes típicos) | de memoria de la tabla: «varios miles de voltios» |
| 5 | La pantalla del celular siente tu dedo porque cambia una capacidad. | Notas de aplicación de pantallas capacitivas (principio de funcionamiento) | principio general, sin cifras puntuales |
| 6 | El desfibrilador guarda su descarga en un condensador. | Guías de la American Heart Association: descargas de 120 a 360 J | cifras de las guías, con «hasta» |

Ninguno repite un hecho de otra unidad (búsqueda en `contenido/`). La sesión no pudo abrir las fuentes primarias desde
aquí: los seis van redactados con cautela («unos», «hasta») y quedan para la verificación del cierre.

## 8. Orden con otras unidades

Antes: Dinámica (tercera ley; se vuelve a decir en la idea 2) y Trabajo y energía (trabajo y energía potencial; se vuelven
a decir en la idea 4). La comparación con Gravitación (misma forma 1/r²) se menciona en un ejemplo, no se exige. Después:
Corriente y circuitos pide esta unidad y usa su diferencia de potencial y sus conexiones en serie y en paralelo; aquí no
se habla de corriente ni de resistencia. «En serie» y «en paralelo» se definen aquí para condensadores.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas con el campo aparte del potencial.** Elegido: `campo` nueva y `campo-uniforme` fuera (su contenido se
   reparte entre las ideas 3 y 4). Motivo: la confusión campo–potencial es el error central y pedía dos ideas. Descartado:
   siete ideas con `septimaIdea`, o seguir con campo y potencial juntos.
2. **Los conductores no tienen idea propia.** Elegido: «todo el conductor a un mismo potencial» como dato de dos ejemplos
   de la idea 4. Motivo: seis ideas, y San Marcos pregunta condensadores cinco veces más. Descartado: la idea 5 de la
   investigación (cavidades y blindaje) en lugar de una de condensadores.
3. **Nanocoulombs y centímetros.** Elegido: cargas de nC, fuerzas de μN. Motivo: son creíbles (lección 6 y 12 de las
   etapas anteriores); los μC a 3 cm de la versión vieja daban 40 N entre dos bolitas. Descartado: seguir con μC en todo.
4. **ΔV para el voltaje.** Elegido: C = Q / ΔV y U = ½ · C · ΔV², con «voltaje» en palabras. Motivo: V queda con un solo
   significado (el potencial de un punto). Descartado: V con dos sentidos, como en muchos libros (Q = C · V).
5. **E en tinta y V en violeta.** Motivo: el verde no puede ir junto al naranja ni al carmín; el violeta queda para el
   potencial, que es lo que más se pide. Descartado: E verde, como estaba.
6. **«En el mundo» sin verificar en fuente primaria.** Los seis hechos van con cautela y marcados para el cierre.
7. **Plantillas viejas.** `electrostatica` (escena) a «Más mesas del tema» con `rehacer`; `condensadores` y
   `cargas-sistema` también, con `"rehacer": true` (decidido por la sesión al cerrar, Gerson revisa después): su
   notación (V para el voltaje, 1/Ceq), sus μC a decenas de centímetros y la energía de un sistema de cargas no son
   los de la unidad, y su papel no trae Datos. Descartado: escribir Datos a sus 18 problemas y dejarlas como práctica.
8. **Códigos de error de la prueba** (cierre del 10 dic, decidido por la sesión, Gerson revisa después): `est-01` y
   `est-02` usan `EL-SUMA`, `EL-SIGNO`, `EL-UNA`, `EL-CV`, `EL-REPARTO` y `EL-PARALELO`, agregados al diccionario de
   `catalogo/pruebas/fisica.json` como hipótesis. «Repartir una sola carga» dejó de llamarse EL8 (en la unidad, la
   práctica y la prueba): EL8 es otro error documentado (la carga se reparte por igual y no según el potencial) y la
   práctica lo marcaba como documentado sin serlo. Los dos ítems se reescribieron (bolitas de aluminio colgadas de
   hilos de seda; condensadores «uno tras otro» entre los bornes de una batería) para no repetir los enunciados del
   generador, y `est-02A` pasó a 2 μF, 6 μF y 32 V para que copiar un número del enunciado dé lo mismo en A y B.
9. **«En el mundo», verificado al cerrar.** Abejorros: la carga va «de unas decenas a unos cientos de billonésimas de
   coulomb» (la Universidad de Bristol midió unos 120 pC en 2021; antes decía solo «decenas»). Alfombra: la ESD
   Association da de 1500 V a 35 000 V según la humedad; la chispa entrega «como mucho» q · ΔV (el voltaje baja mientras
   sale la carga). Pantalla: en las de capacidad mutua el dedo **baja** la capacidad del cruce; el texto y la pregunta
   decían que subía y se corrigieron. Agua (unas 80 veces), aire (unos 3 × 10⁶ N/C) y desfibrilador (hasta 360 J):
   valores de tabla y guías, se quedan con «unos» y «hasta».
10. **«unos» solo en incorrectas.** Como en el resto del curso, un valor redondeado va con «unos», y eso hoy solo pasa en
    distractores (14 de 150 alternativas de nivel 3; en «Ahora tú», en 1 de cada 3 o 4 casos). Se deja así por
    coherencia con las unidades de física con calidad 2; queda propuesta una regla para el validador.
