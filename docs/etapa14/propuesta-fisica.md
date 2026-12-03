# Propuesta de ideas: Termodinámica

Unidad: `fisica.termodinamica`. Curso: Física. Etapa 14. Fecha: 3 de diciembre de 2026. Método delegado
(`docs/metodo/unidad/etapa-delegada.md` y `lecciones-e10-e11.md`): Gerson delegó el criterio y revisa después.

No hay CONFLICTO CRÍTICO con lo publicado ni con una decisión escrita de Gerson.

## 0. Diagnóstico y alcance

La unidad publicada (versión 0.1.0, sin `calidad: 2`) tiene seis ideas: `gas-ideal`, `primera-ley`, `trabajo-area`,
`cuatro-procesos`, `cp-cv` y `maquina-termica`. Sus figuras son ejes y barras (`ejes`, `fis-cuentas`): ninguna primera
pantalla tiene un objeto. Le falta casi todo el contrato: sin «Lee», misión, leyenda, ejemplos, «Así se resuelve», «En el
mundo», `datos`, `letras` ni glosario con `simple`. Cosas que se arrastran: Q, W y η en tinta «porque el kit tiene cuatro
tokens» (ya tiene cinco); ΔU verde junto a T carmín (el par que el molde §5b prohíbe); el término «rendimiento», que choca
con la forma «rendimiento» de «eficiencia» (Trabajo y energía); el juego de la máquina mostraba el 25 % de 400 K y 300 K,
que era la respuesta de su Predice; y «primera ley» y «segunda ley» se marcaban con las de Newton en el glosario del curso.
La auditoría conceptual (`docs/investigacion/encargo-3/A-fisica.md`) dejó tres arreglos que se conservan: F13 (leer la
temperatura en ΔU pide un gas ideal con cantidad fija), F37 (guardar decimales y redondear al final con «≈») y F38 (η máx
solo para Carnot; η ≤ techo en la regla).

**Qué preguntan.** San Marcos no preguntó termodinámica en las 22 preguntas de calor de 2019-II a 2027-I
(`docs/datos/admision-unmsm.csv`): la unidad es de la UNI (semanas 12 y 13), que pide ecuación de estado, primera ley,
procesos en el diagrama P–V, calores molares, ciclos con su eficiencia (UNI 2011-2, pregunta 9) y Carnot. El ítem fis-22 de
la reserva (gasómetro isobárico) mide la primera ley con presión fija.

**Investigación de ChatGPT** (`docs/investigacion/etapa14/fisica.termodinamica.md`, por verificar). Se toma: el orden
«estado → trabajo → balance → procesos → ciclo → límites», el trabajo antes de la primera ley, el ciclo con su
eficiencia como idea propia (UNI 2011-2), la refrigeradora como segunda forma de la segunda ley, la convención de signos
dicha en cada pantalla y la tabla de riesgos (partículas que no son tamaños reales; W que en otros libros es el recibido).
Se descarta: la idea 1 «Elegir el sistema» (el equilibrio térmico y la frontera ya están en «Temperatura y calor», idea 1),
p minúscula para la presión (Gases, Fluidos y los exámenes usan P), θ para Celsius (decisión de la etapa 13), Q_H y Q_C con
T_H y T_C (C ya es «Celsius» en T_C de la unidad anterior), entropía, bomba de calor y COP (ni la UNI ni San Marcos los piden
en la muestra; la refrigeradora queda como balance Q_cal = Q_frío + W), el logaritmo del isotérmico (W = nRT ln 2 no se
calcula: el isotérmico se resuelve con ΔU = 0) y el dato de CORPAC (Juliaca va como 0,62 atm, la convención de la rama).
Sus códigos T01–T21 son de segunda mano; se usan los T1–T15 documentados del informe del repo
(`docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md`: Wattanakasiwich y otros 2013, Meltzer 2001, Loverude
1999, Smith y otros 2015) y los demás (TD-*) son hipótesis de diseño.

**Alcance.** Seis ideas. Se conservan cinco ids; `cp-cv` se va (los calores molares entran en la idea 4, junto al proceso
que los usa) y entra `ciclo`. El trabajo pasa antes de la primera ley.

## 1. Ideas en orden

| # | id | Título | Aprendizaje |
| --- | --- | --- | --- |
| 1 | `gas-ideal` | Estado del gas ideal | P · V = n · R · T con T en kelvin; la energía interna de un gas ideal monoatómico es (3/2) · n · R · T: depende solo de T. |
| 2 | `trabajo-area` | El trabajo de un gas | El gas que se expande hace trabajo: es el área bajo su camino en el diagrama P–V (P · ΔV a presión fija), negativo al comprimirse. |
| 3 | `primera-ley` | La primera ley | El calor que recibe el gas se reparte en subir su energía interna y en el trabajo que hace: Q = ΔU + W, con signos. |
| 4 | `cuatro-procesos` | Cuatro procesos del gas | Cada proceso fija algo: V (W = 0), P (W = P · ΔV), T (ΔU = 0) o el calor (Q = 0); ΔU = n · c_v · ΔT siempre. |
| 5 | `ciclo` | Ciclos y eficiencia | En un ciclo ΔU = 0: el trabajo neto es el área encerrada y es igual al calor neto; η = W / Q_cal. |
| 6 | `maquina-termica` | Carnot y la segunda ley | Ningún motor entre dos focos pasa de 1 − T_frío / T_cal (en kelvin); el calor no pasa solo del frío al caliente. |

`requiere` sigue en `fisica.temperatura-y-calor` y `fisica.trabajo-y-energia`: la unidad usa el calor Q, el kelvin y el
cero absoluto de la primera, y el trabajo y la eficiencia de la segunda; la presión llega por Fluidos (que pide Trabajo y
energía y es requisito de Temperatura y calor). Ninguna idea usa algo posterior: la 2 usa P y V de la 1; la 3 usa W de la
2 y U de la 1; la 4 usa la primera ley; la 5 usa el área de la 2 y la primera ley; la 6 usa la eficiencia de la 5.

## 2. Primera pantalla y objeto

Pieza nueva `fis-termo` (dibujos de prueba, `data-prueba`), con su prueba de encuadre, rótulos y escalas.

| Idea | Objeto |
| --- | --- |
| 1 | Un cilindro de vidrio con helio y su pistón, con manómetro (kPa) y termómetro (K); al lado, el punto del gas en el diagrama P–V. |
| 2 | El mismo cilindro con una pesa sobre el pistón: el gas, calentado, la levanta; al lado, el área bajo el camino. |
| 3 | El cilindro sobre una hornilla: entra calor por abajo, el pistón sube con su pesa; al lado, las barras Q, W y ΔU. |
| 4 | El cilindro trabado (V fijo), con pesa libre (P fija) o con funda aislante (sin calor), y sus barras. |
| 5 | El cilindro de un motor que va y vuelve, con su ciclo rectangular en el diagrama P–V. |
| 6 | Un motor entre una caldera (foco caliente) y el aire (foco frío), con las flechas de Q_cal, W y Q_frío a escala. |

## 3. Misiones

| Idea | Misión | Testigo |
| --- | --- | --- |
| 1 | Haz que el manómetro marque 100 kPa con el gas a 400 K. | V = 4 L (n · R = 1 J/K: P · V = T). |
| 2 | Haz que el gas haga 600 J de trabajo al subir la pesa. | 200 kPa de 3 L a 6 L (también 300 kPa hasta 5 L). |
| 3 | Haz que la energía interna del gas suba 200 J. | Q = 400 J y W = 200 J (o 300 y 100, 500 y 300). |
| 4 | Busca el proceso en que el gas se enfría sin perder calor. | Adiabático: Q = 0, W = 300 J, ΔU = −300 J. |
| 5 | Haz que el ciclo dé 400 J de trabajo neto en cada vuelta. | 200 kPa y 6 L, o 300 kPa y 4 L (con 100 kPa y 2 L). |
| 6 | Haz que el motor ideal dé 400 J de trabajo por cada 1000 J. | T_cal = 500 K con T_frío = 300 K. |

## 4. Predicciones y errores

| Idea | Predice | Correcta | Distractores (código) |
| --- | --- | --- | --- |
| 1 | Dos cilindros con la misma cantidad de helio, los dos a 27 °C: uno de 2 L y otro de 6 L. ¿Cuál tiene más energía interna? | los dos igual | el de 6 L (TD-TAMANO, pariente de T05 de ChatGPT); el de 2 L, que tiene más presión (T7, documentado: «más presión, más calor»); no se sabe sin la presión (TD-FALTA), hipótesis |
| 2 | Del estado 1 (2 L, 100 kPa) al 2 (6 L, 300 kPa) por dos caminos: primero sube P o primero crece V. ¿Cuál hace más trabajo? | el que sube P primero | igual, mismos extremos (T5, documentado, 25–45 %); el que crece V primero (TD-ORDEN); ninguno, porque cambia la temperatura (TD-T), hipótesis |
| 3 | Un gas ideal recibe 200 J de calor y hace 500 J de trabajo. ¿Cuánto cambia su energía interna? (la misma de antes) | −300 J: se enfría | +700 J (T9, documentado); +200 J (T8, documentado); +300 J (TD-SIGNO, hipótesis) |
| 4 | Un gas ideal se expande lento a temperatura fija y hace 400 J de trabajo. ¿Cuánto calor recibe? (la misma de antes) | 400 J | 0 J (T11, documentado, 51 %); −400 J (T9); falta la temperatura (TD-FALTA) |
| 5 | Un gas recorre un ciclo, vuelve a su estado y da 300 J de trabajo neto. ¿Cuánto calor neto recibió? | 300 J | 0 J, volvió al inicio (T10, documentado, 49 %); −300 J (T9); falta saber las temperaturas (TD-FALTA) |
| 6 | Un motor ideal entre 600 K y 300 K: ¿qué sube más su eficiencia, calentar el foco caliente 100 K o enfriar el frío 100 K? | enfriar el frío | igual, los dos cambian 100 K (TD-DIFERENCIA); calentar el caliente (TD-CALIENTE), hipótesis |

El juego de cada idea no muestra lo que su Predice pregunta: en la 1 no se ve U; en la 2 solo hay caminos a presión fija;
en la 3 el calor no baja de 300 J ni el trabajo pasa de 300 J (ΔU nunca es negativo); en la 4 no está el isotérmico; en la
5 no se ve el calor; en la 6 la temperatura fría no se mueve.

## 5. Letras, signos y colores

| Letra | Significado | Color |
| --- | --- | --- |
| P | presión absoluta del gas (aviso: en Trabajo y energía y en Temperatura y calor, P era la potencia; aquí la potencia va en palabras) | naranja `c-o`, como en Gases y Fluidos |
| V | volumen | turquesa `c-i`, como en Gases y Fluidos |
| T | temperatura absoluta, en kelvin; T_cal y T_frío las de los focos | carmín `c-h`, como en Gases y Temperatura y calor |
| Q | calor que recibe el gas, con signo; Q_cal y Q_frío, las cantidades que entran y salen de un motor | violeta `c-f`, como en Temperatura y calor |
| W | trabajo que hace el gas, con signo | tinta |
| U, ΔU | energía interna y su cambio | tinta |
| n, R | moles y constante de los gases (8,31 J/(mol·K)) | tinta |
| c_v, c_p | calores molares a volumen y a presión fijos (aviso: el c de la unidad anterior era por gramo) | tinta |
| η | eficiencia (la de Trabajo y energía) | tinta |

**Convención de signos (una sola en toda la unidad, dicha en cada pantalla donde importa):** Q > 0 cuando el gas recibe
calor y W > 0 cuando el gas se expande y empuja; así ΔU = Q − W. Es la de la UNI y la de los libros de física. La regla 3
avisa que hay libros que usan el trabajo recibido (ΔU = Q + W) y que con ellos solo cambia el signo de W.

Pares del molde §5b: P–V 0,114; P–Q 0,189; V–Q 0,101; Q–T 0,167; V–T 0,077; P–T 0,062 (el más flojo, siempre con su letra).
El verde no se usa: W va junto a P (W = P · ΔV) y ΔU junto a T (ΔU = n · c_v · ΔT), y el verde no puede ir junto al naranja
ni al carmín. W, U, ΔU y η en tinta; la respuesta en tinta va en negrita.

Unidades: P en kPa y V en L, porque 1 kPa · 1 L = 1 J y el área del diagrama sale en joules sin convertir; R = 8,31
J/(mol·K). Juliaca a 0,62 atm, unos 63 kPa, donde el agua hierve a unos 87 °C (Gases, Fluidos y Temperatura y calor).

## 6. Ejemplos y práctica

Quince ejemplos por idea (5, 5 y 5); los de nivel 3 siguen el tipo de la UNI (rehechos, nunca copiados), con la letra
correcta repartida y las alternativas nombradas por su valor. «Así se resuelve» y «Ahora tú» con tres tipos por idea,
desfasados. Práctica nueva `fis-termo` con `TIPOS_POR_IDEA` (tres por idea), casos verificados aparte y papel con Datos.
La escena vieja `termodinamica` pasa a «Más mesas del tema» con `rehacer` (el ítem fis-22 de la reserva la sigue usando).
Dos ítems a la reserva de la prueba del curso (los pares ya tienen 10): td-01 y td-02.

## 7. Datos del mundo («En el mundo», teoría 4k)

| Idea | Hecho | Fuente |
| --- | --- | --- |
| 1 | El globo de una radiosonda sale con un par de metros de ancho y revienta, ya muy hinchado, a unos 30 km de altura. | NOAA National Weather Service, «Radiosonde Observations». |
| 2 | El vapor de cada gramo de agua que hierve ocupa unos 1,7 L y empuja el aire de afuera: unos 170 J de los 2260 J que pide. | Tablas de vapor (NIST Chemistry WebBook, agua saturada a 100 °C). |
| 3 | El motor diésel no tiene bujía: el aire, comprimido rápido, pasa de 500 °C y enciende el combustible. | Encyclopaedia Britannica, «Diesel engine». |
| 4 | El aire que sube por una ladera se expande, se enfría unos 10 °C por kilómetro sin perder calor y forma nubes. | NOAA National Weather Service, glosario: «dry adiabatic lapse rate». |
| 5 | Un auto a gasolina convierte en movimiento solo una parte chica de la energía del combustible; el resto sale como calor. | U.S. Department of Energy, fueleconomy.gov, «Where the energy goes». |
| 6 | Una refrigeradora abierta no enfría la cocina: echa atrás el calor que saca más la energía eléctrica que usa. | OpenStax, University Physics 2, §4.3. |

Ninguno trae la respuesta de una Predice ni repite un hecho de `contenido/` (búsqueda de «diésel», «radiosonda», «nube»,
«refrigeradora», «auto a gasolina»; el nivel de congelación de Álgebra es otro hecho: la atmósfera tipo de la aviación).

## 8. Orden con otras unidades

Gases (Química) ya hace P · V = n · R · T con R = 0,082 y Juliaca a 0,62 atm: aquí la ecuación se usa con kPa, L y
R = 8,31 J/(mol·K), y lo nuevo es la energía interna. Temperatura y calor dio Q, el kelvin y el cero absoluto; Trabajo y
energía, el trabajo y la eficiencia (η = útil / consumida), que aquí es W / Q_cal; Fluidos, la presión y el kPa.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas: se va `cp-cv` y entra `ciclo`.** Los calores molares van en la idea 4 (el calor de un isocórico y de un
   isobárico); el ciclo con su eficiencia es una pregunta propia de la UNI y no cabía en la de Carnot. Descartado: siete
   ideas (`septimaIdea`) y dejar el ciclo dentro de la máquina térmica.
2. **Convención de signos: W es el trabajo que hace el gas, ΔU = Q − W.** La de la UNI y la de los libros de física; la
   regla 3 avisa de la otra (ΔU = Q + W con el trabajo recibido). Descartado: el trabajo recibido.
3. **kPa y L, con 1 kPa · L = 1 J.** El área del diagrama sale en joules sin pasar a m³; Pa y m³ aparecen en los ejemplos de
   examen. Descartado: atm · L con R = 0,082 (es la de Química y no da joules).
4. **T_cal y T_frío, Q_cal y Q_frío** (no T_c y T_f, ni T_H y T_C): T_C y T_F ya son las lecturas Celsius y Fahrenheit de
   la unidad anterior. Descartado: los subíndices del inglés.
5. **«Primera ley» y «segunda ley» como términos locales** del glosario (`local: true`), y `glosarioSin` para las de Newton:
   si no, el texto marcaba «primera ley» con la definición de Newton. «Eficiencia» viene de Trabajo y energía y no se
   redefine; «rendimiento» sale del glosario.
6. **Avance**: cambian las Predice de `gas-ideal`, `trabajo-area` y `maquina-termica`; `primera-ley` y `cuatro-procesos`
   conservan la suya (misma pregunta, mismos ids de opciones). Se va `cp-cv` y entra `ciclo`: bloque en `REHECHAS_E6` con
   las marcas `prediccionTD` y `estudiadaTD` (quien terminó las seis de antes conserva «Ya la estudié»).
