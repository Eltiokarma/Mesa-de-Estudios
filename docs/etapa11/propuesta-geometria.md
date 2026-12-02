# Propuesta de ideas: «Polígonos regulares»

`geometria.poligonos-regulares` · Etapa 11 del plan de calidad, novena unidad de la rama «Geometría plana» (sigue a
«Relaciones métricas», con `calidad: 2` desde el 1 dic; la sigue «Áreas de regiones triangulares y cuadrangulares») ·
fases 1 a 5 con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`) · 1 dic 2026

Gerson delegó el criterio: esta propuesta es el guion con el que se escribe la unidad, y la sección 9 trae las decisiones
que tomé, cada una con su motivo y la alternativa descartada. **No hay ningún CONFLICTO CRÍTICO.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1-ideas,
2-ejemplos, 3-practica, reglas-validador, etapa-delegada, redaccion-delegada), `docs/teoria.md` (4e, 4f, 4h, 4i, 4j, 4k y
§5), la propuesta de Relaciones métricas (`docs/etapa10/propuesta-geometria.md`) como modelo de formato, la unidad modelo
(`relaciones-metricas.js`: su mapa, la idea 1 en código, su prueba) con su auditoría y su informe de frío, la teoría
actual de esta unidad (v0.2.0: cuatro ideas sin misión, leyenda, Datos, ejemplos ni «En el mundo», con un diagrama
abstracto en la primera pantalla y senos y cosenos que la rama no da), su ficha en `catalogo/cursos/geometria.json`, sus
dos plantillas, la investigación de ChatGPT (`docs/investigacion/etapa11/breve/geometria.poligonos-regulares.md`), los
errores de `docs/investigacion/encargo-3/B-errores-geometria.md` (ficha BG09) y la «Actualización 1 dic 2026» de
`docs/investigacion/geometria-ideas-erroneas.md` (con las mesas er-rehacer y er-nuevas), y las cinco preguntas de San Marcos
2020–2027 de `docs/datos/admision-unmsm.csv` que tocan la unidad.

---

## Lo que pregunta la admisión

San Marcos (5 preguntas): fichas pentagonales alrededor de un hueco que es otro polígono regular, cuyo número de lados se
pide (2020-I, ángulo interior); el radio de un hexágono regular inscrito a partir de un tramo entre diagonales (2021); un
ángulo en un pentágono regular con congruencia (2023-I); el área de un parque con forma de dodecágono regular a partir de
su apotema (2026-II); y el heptágono regular resuelto con Ptolomeo (2021, ya en Relaciones métricas). La UNI (CEPRE,
semanas 8 y 9) pide ángulo central y apotema, los inscritos notables (3, 4, 6, 8, 12), el lado del polígono de 2n lados
y la sección áurea con el decágono y el pentágono. Por eso las ideas 1 y 3 cargan el nivel de examen, y la idea 4 llega
hasta el dodecágono.

**Sin trigonometría.** La rama de geometría no da senos ni cosenos (Relaciones métricas tampoco). La versión de hoy
escribía ℓ = 2R sen(180°/n) y a = R cos(180°/n): sale todo. Aquí todo se hace con el triángulo central, Pitágoras y los
valores de los notables.

## 0. Qué tiene hoy la unidad y qué se queda o sale

- **Cuatro ideas** (`central-y-apotema`, `inscritos-notables`, `dos-n-lados`, `seccion-aurea`). Los cuatro ids se quedan
  con otra Predice y entra una idea nueva, `apotema-y-area`, entre la 1 y la 2 (avance: §9, decisión 3).
- **Las tres mesas** (`poligono-libre`, `inscritos-con-radio`, `corte-libre`) se quedan con sus ids; pasan a los colores y
  letras de la tabla, sin senos.
- **La práctica `geo-poligonos`** (solo de esta unidad; hoy mezclaba trapecios y cuadriláteros de otra unidad) se rehace
  por idea, con `TIPOS_POR_IDEA`, Datos en cada problema y errores de `docs/investigacion/`. El papel se regenera.
- La escena compartida `poligonos` (de Polígonos y cuadriláteros) pasa a «Más mesas del tema» también aquí
  (`"rehacer"`), y sus problemas de papel de esta unidad dicen su unidad.
- El tipo de «Ahora tú» del rombo (mesa er-nuevas, 1 dic: BG09, GE-PC-solo-lados) se queda en la idea 1.

## 1. Las ideas, en orden

| # | id | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `central-y-apotema` | Ángulo central y ángulo interior | Un polígono regular de n lados son n triángulos isósceles iguales alrededor del centro: el ángulo central mide 360°/n y el interior, 180° menos el central. |
| 2 | `apotema-y-area` | Radio, apotema y área | La apotema parte cada triángulo central en dos triángulos rectángulos: R² = a² + (ℓ/2)², y el área es n veces ℓ · a / 2. |
| 3 | `inscritos-notables` | Triángulo, cuadrado y hexágono inscritos | En la circunferencia de radio R, el lado y la apotema del triángulo, el cuadrado y el hexágono salen de R: R√3 y R/2, R√2 y R√2/2, R y R√3/2. |
| 4 | `dos-n-lados` | De n lados a 2n lados | El lado del polígono de 2n lados sale del de n con la flecha R − a: ℓ₂ₙ² = 2R(R − aₙ); así salen el octógono y el dodecágono. |
| 5 | `seccion-aurea` | La razón áurea del pentágono | Un corte es áureo si el total es a la parte mayor como esta a la menor; la diagonal del pentágono regular es φ veces su lado, y el lado del decágono es la parte mayor del radio. |

`requiere` no cambia: Polígonos y cuadriláteros (suma de ángulos, exterior, «polígono regular»), Circunferencia (ángulo
central, inscrito) y Relaciones métricas (Pitágoras, triángulo rectángulo). Las ecuaciones cuadráticas de la idea 5 son de
Álgebra (ya están en `requiere` de la rama por Segmentos y ángulos): el alumno solo reemplaza; la cuadrática resuelta va en
Mira.

## 2. Objeto de la primera pantalla (dibujos de prueba, bloque `regular` nuevo en `geo-objeto`)

1. **Una sombrilla vista desde arriba**: las varillas van del centro a las puntas y cada paño es un triángulo central.
2. **La pileta de una plaza**, de borde poligonal, con el surtidor en el centro: el surtidor está a la misma distancia de
   las esquinas (el radio) y del medio de cada borde (la apotema).
3. **Un tablero redondo de madera** (el corte de un tronco) del que un carpintero saca un triángulo, un cuadrado o un
   hexágono con las esquinas en el borde.
4. **Un reloj de pared**: las marcas de las horas pares forman un hexágono; con todas las horas, un dodecágono.
5. **Una wincha de 100 cm** con una marca P que la parte en dos tramos; la Predice usa **un parche de una pelota de
   fútbol** (pentágono regular).

## 3. Misión de «Juega» (meta que el motor comprueba)

1. Sombrilla de 3 a 12 varillas. **«Cambia el número de varillas hasta que cada paño abra 45° en el centro.»** Solo n = 8.
   Lectura: θ = 360° ÷ n con su valor y n · θ = 360°.
2. Pileta de esquinas a 5 m del surtidor, de 3 a 12 lados. **«Cambia el número de lados hasta que la apotema mida lo mismo
   que medio lado.»** Solo n = 4. Lectura: a y ℓ/2 con su valor y a² + (ℓ/2)² = 25 = R².
3. Tablero de 30 cm de radio; se elige triángulo, cuadrado o hexágono. **«Elige el corte cuyo lado mida lo mismo que el
   radio del tablero.»** Solo el hexágono. Lectura: el lado y su cociente con R (no la apotema, que es la Predice).
4. Reloj de 12 cm de radio; P corre por el borde entre las marcas de las 12 (A) y de las 2 (B), de 5° en 5°. **«Corre P
   hasta que quede a la misma distancia de A que de B.»** Solo P en la marca de la 1. Lectura: AP + PB frente a AB = 12 cm
   (el camino por P siempre es más largo).
5. Wincha de 100 cm; la marca P corre de 50 a 90 cm, de 0,5 en 0,5. **«Corre la marca hasta que total ÷ mayor y mayor ÷
   menor queden lo más parecidos.»** Solo P a 62 cm. Lectura: las dos razones, con su valor.

## 4. La predicción de cada idea (con sus errores)

1. **Una sombrilla de 10 varillas. ¿Cuánto mide el ángulo de un paño en la punta de una varilla?** (cada ángulo de la base
   del triángulo central). Correcta 72°. 36°, el central (P-ANG, hipótesis: GE-REG3); 144°, el interior entero
   (GE-REG8); 18°, la mitad del central (GE-REG3).
2. **Una pileta octogonal: lado 4 m, del surtidor a cada esquina unos 5,23 m y al medio de cada borde unos 4,83 m. ¿Cuál es
   su área?** Correcta unos 77 m². Unos 84 m², la varilla inclinada como altura (**GE7, documentado**); unos 155 m², sin
   dividir entre 2 (GE-REG4); 32 m², el perímetro (**GE4, documentado**).
3. **Un triángulo equilátero inscrito en un tablero de radio 6 dm. ¿Cuánto mide su apotema?** Correcta 3 dm. ≈ 5,2 dm, la
   del hexágono (GE-REG5); 6 dm, el radio (GE-REG1, P-RAD); 9 dm, la altura entera (GE-REG5).
4. **En un plato de 10 cm de radio, el cuadrado inscrito tiene lado ≈ 14,14 cm y apotema ≈ 7,07 cm. ¿Cuánto mide el lado
   del octógono inscrito?** Correcta ≈ 7,65 cm. ≈ 7,07 cm, la mitad del lado del cuadrado (GE-REG6); ≈ 2,93 cm, la flecha
   (GE-REG6); ≈ 7,85 cm, el arco (GE-REG7).
5. **Un parche pentagonal de una pelota mide 4,5 cm de lado. ¿Cuánto mide su diagonal?** Correcta ≈ 7,28 cm (4,5 · 1,618).
   9 cm, dos lados (GE-AUR1); ≈ 6,36 cm, la del cuadrado (GE-AUR1); ≈ 2,78 cm, la parte mayor del lado (GE-AUR2).

## 5. Tabla de letras y símbolos (campo `letras`)

| Letra | Significado único en la unidad |
| --- | --- |
| n | el número de lados (igual al de vértices) |
| O | el centro del polígono y de su circunferencia |
| R | el radio: de O a un vértice |
| a | la apotema: de O al punto medio de un lado, perpendicular a él |
| ℓ | el lado; ℓₙ, el del polígono de n lados (ℓ₃, ℓ₄, ℓ₆, ℓ₈, ℓ₁₀, ℓ₁₂); aₙ, la apotema del de n lados |
| θ | el ángulo central |
| α | el ángulo interior |
| S | el área del polígono |
| d | la diagonal del pentágono |
| φ | la razón áurea, (1 + √5)/2 |
| A, B, P, M | puntos: vértices, el punto que corre en el juego, el punto medio de un lado |
| x | lo que se pide, un número |

## 6. Mapa de colores (§5b y las reglas del curso)

Un color por magnitud en toda la unidad: **naranja** (`c-o`) el radio R; **turquesa** (`c-i`) la apotema a; **carmín**
(`c-h`) los ángulos (θ, α y los de la base); **violeta** (`c-f`) solo lo pedido y su resultado, en el texto del resuelto y
en la respuesta; en las figuras lo pedido va con «?» en tinta. Lados y diagonales en tinta, como en Relaciones métricas
(el nombre del lado lo identifica, y darle color obligaría al verde junto al naranja). **Sin verde.** En la idea 5, la
parte mayor de un corte áureo en naranja y la menor en turquesa (en la wincha no hay radio ni apotema).

## 7. Práctica y datos del mundo

### 7a. Qué existe y qué falta

`geo-poligonos` se rehace con cuatro tipos por idea (nivel 1 a 3) y Datos en todos: idea 1 (central, lados desde el
interior, ángulo de la base, anillo de fichas), idea 2 (apotema, radio, área, área desde R y ℓ), idea 3 (lado, apotema,
radio desde el lado, perímetros de dos inscritos), idea 4 (octógono, dodecágono, general con aₙ, flecha), idea 5 (parte
mayor, diagonal, lado del decágono, lado desde la diagonal). Papel de 10 problemas, generado.

### 7b. Datos del mundo («En el mundo», `docs/teoria.md` 4k; uno por idea, ninguno usado antes en la app)

1. **Solo tres polígonos regulares cubren un piso sin huecos** (triángulo, cuadrado y hexágono): en cada esquina los
   ángulos interiores tienen que sumar 360°. Por eso los pisos de octógonos llevan cuadraditos (135° + 135° + 90°).
   Grünbaum y Shephard, *Tilings and Patterns* (1987), §2.1.
2. **Un lápiz hexagonal no rueda tan fácil como uno redondo**: para pasar de una cara a la siguiente, el centro sube de la
   apotema al radio. Petroski, *The Pencil* (1990), sobre la forma hexagonal.
3. **Los espejos hexagonales del telescopio James Webb**: 18 segmentos que miden 1,32 m entre caras opuestas (el doble de
   la apotema) y encajan sin huecos. NASA, JWST, «Mirrors».
4. **Liu Hui calculó π duplicando lados** (comentario a los *Nueve capítulos*, 263): del hexágono al dodecágono y siguió
   hasta 192 lados, con la flecha y Pitágoras, que es la regla de la idea.
5. **Ptolomeo armó su tabla de cuerdas** empezando por el lado del decágono, la parte mayor del radio (*Almagesto* I.10,
   trad. de Toomer).

## 8. Riesgos de orden con otras unidades (`requiere`)

- El ángulo interior de un polígono regular y el exterior (360°/n) vienen de Polígonos y cuadriláteros: la idea 1 los usa
  como dato y muestra de dónde sale el central.
- El área: solo base · altura ÷ 2 del triángulo (escolar, la usa también Relaciones métricas). No adelanta Áreas
  poligonales.
- La longitud de la circunferencia (2πR) es de una unidad posterior: la idea 4 no la usa; el arco de la Predice va como
  dato («el arco de un cuarto de vuelta mide unos 15,7 cm»).
- Nada de senos ni cosenos (Trigonometría es otro curso y la rama no la pide).

## 9. Decisiones tomadas (Gerson revisa después)

1. **Cinco ideas, con una nueva entre la 1 y la 2** (`apotema-y-area`). Motivo: la idea 1 de hoy juntaba el ángulo
   central, la apotema y el área en una sola regla, y su «Ahora tú» mezclaba tres cosas. *Descartado:* las ideas de
   regularidad y diagonales de la investigación (ya están en Polígonos y cuadriláteros).
2. **Sin senos ni cosenos** en toda la unidad: la rama no los da. Los polígonos que no son notables van con sus medidas
   escritas en los Datos (con «≈»), nunca con «un polígono regular de lado 10 y radio 13», que no existe.
3. **Avance:** los cuatro ids de hoy conservan su nombre con otra Predice y entra `apotema-y-area`. La unidad va a
   `REHECHAS_E6` con las marcas `prediccionPRG` y `estudiadaPRG`: quien terminó las cuatro de antes conserva «Ya la
   estudié».
4. **Lados en tinta**, como en Relaciones métricas; R naranja, a turquesa y los ángulos en carmín.
5. **La Predice de la idea 2 con el error de la varilla como altura** (GE7, documentado): el radio es el lado inclinado del
   triángulo central. *Descartado:* pedir la apotema del hexágono, que es de la idea 3.
6. **Bloque nuevo `regular` en `geo-objeto`** (aditivo, una línea `ESCENAS.regular = regular`), como `metrica` en la
   etapa 10: sombrilla, pileta, reloj, wincha y pelota; el tablero reusa el tronco de `metrica`.
7. **Prueba del curso:** pr-01 y pr-02 a la reserva (las formas ya tienen sus pares), con su verificador.
8. **Códigos:** GE7 y GE4 documentados; GE-PC-solo-lados (BG09) y GE9 parciales; GE-REG1 a GE-REG8 y GE-AUR1 a GE-AUR3,
   hipótesis (la investigación confirma que no hay estudios de apotema ni sección áurea).

### Decisiones chicas al escribir (fases 2 a 5)

- **Figuras de polígonos regulares sin números cuando se pide un largo.** Un polígono regular no se puede dibujar «con
  otras medidas»: su forma fija todas las razones. Por eso, donde se pide un lado, una apotema o un radio, la figura lleva
  letras (R, a, ℓ, «?») y los números van solo en el texto; no se escribe «El dibujo no está a escala», que sería falso.
  Los ángulos sí van con su valor real (geo-figura dibuja a escala).
- **Vista de cerca del triángulo central** (`zoom`) en Mira, revelar y los ejemplos de ángulos: en el decágono entero los
  rótulos de 36° y 72° no cabían en un paño.
- **Polígonos no notables con medidas de dos decimales** («radio 10 cm y lado de 6,18 cm»), solo en los casos en que esos
  números redondeados dan por Pitágoras lo mismo que el polígono de verdad (se filtran en el código; la prueba lo
  comprueba). Así ningún enunciado describe un polígono que no existe.
- **Cada relación de los inscritos notables en su línea de Datos** («Su apotema: a₃ = R/2»): a 390 px, dos relaciones en
  una línea se partían después de «=» (`ecuaciones-ancho.js`, ahora todo cabe).
- **Juego de la idea 4 con el reloj (hexágono → dodecágono) y Predice con el cuadrado → octógono**, para que el juego no
  muestre el valor de la predicción; «En el mundo» (Liu Hui) usa otro radio.
- **Lápiz de seis caras:** la fuente primaria (Petroski) no se pudo abrir; las fuentes secundarias que lo citan dicen que
  el lápiz hexagonal rueda menos en una mesa inclinada. El texto dice «una razón que cuenta la historia del lápiz», sin
  más. **Cierre (2 dic):** se cambió por una fuente que sí se pudo comprobar, la historia de Faber-Castell (el lápiz de
  madera pasó de redondo a hexagonal porque los redondos rodaban de la mesa); Liu Hui acotó π con áreas, no con perímetros;
  Grünbaum y Shephard, §1.3 y §2.1 (`rutinas/auditoria/geometria.poligonos-regulares.md`). **Webb:** NASA da 1,32 m entre caras, y un informe de la NASA (NTRS 20160002952) da 1,52 m de punta a punta, que es
  justo lo que da la regla (2 · 0,66 ÷ √3 · 2 ≈ 1,52).
- **Práctica `geo-poligonos` 0.2.0:** 20 tipos en cinco ideas (central, lados, base, mas · apotema, area, radio, areaR ·
  lado3, apo3, radio3, dos3 · oct, doce, gen2n, per12 · mayor, diag, dec, estrella), papel de 8 generado; el papel viejo,
  hecho a mano y con trapecios de otra unidad, se reemplazó. La escena `poligonos` pasa a «Más mesas del tema» aquí y su
  problema p7 lleva Datos.
- **Prueba del curso:** pr-01 (lados desde el interior) y pr-02 (apotema del triángulo inscrito), en la reserva, con su
  verificador en `catalogo/pruebas/verificar.js` y cinco códigos nuevos en el diccionario del banco.
