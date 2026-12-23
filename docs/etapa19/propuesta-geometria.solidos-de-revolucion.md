# Propuesta de ideas: «Cilindro, cono y esfera»

`geometria.solidos-de-revolucion` · Etapa 19, parte 2 (23 dic 2026) · criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`). Archivo: `contenido/teoria/geometria/solidos-de-revolucion.js`. Investigación
previa (ChatGPT, por verificar): `docs/investigacion/etapa19/geometria.solidos-de-revolucion.md`. No hay CONFLICTO
CRÍTICO.

## Lo que pregunta la admisión

- San Marcos (`docs/datos/admision-unmsm.csv`): 25 preguntas de 2019-II a 2027-I. Lo que más vuelve: tronco de cono
  (volumen, área de un embudo, maceta llena hasta una parte, silo), cono armado con un sector (2020-I, 2024-II, 2026-II),
  tronco de cilindro desde su área lateral (2022), agua que sube al hundir un sólido (2024-I, 2025-I), esferas fundidas
  (2025-I), segmento esférico (2026-I, 2026-II), región que gira (2019-II, 2025-II) y esfera inscrita en un cono.
- UNI: el sílabo del CEPRE-UNI trae cilindro y cono con troncos, desarrollos, superficie esférica, zona, casquete, huso,
  cuña y Pappus-Guldin (semanas 18 a 20 del catálogo). En el examen 2017-2: cono equilátero con esfera inscrita.
- UNA Puno, UNSA, UNSAAC: sin muestra propia.

## 0. Qué tiene hoy la unidad y qué se queda o sale

Versión 0.2.0, sin `calidad`: seis ideas sin Lee, misión, leyenda, ejemplos, «En el mundo» ni «Así se resuelve». Tres
juegos mostraban lo que su Predice preguntaba (Pappus: el juego daba «V = 4 · 2π · 3 = 24π»; zona: la franja se movía
hacia el polo; cono: el área lateral 15π salía en la lectura). Colores: la generatriz iba en verde junto al radio
naranja. La historia escribía las dos respuestas de Arquímedes (dos tercios y cuatro círculos máximos).

- **Se quedan:** los seis ids, las piezas `geo-figura` en 3D (siluetas tangentes exactas del cono) y las cinco mesas del
  laboratorio, con sus ids y en su orden (torno, región que gira, cono libre, Pappus libre, zona libre).
- **Cambian:** las seis Predice y sus juegos; el orden de las ideas 4 y 5 (primero la superficie, después el volumen);
  los colores (sin verde); la historia (cuenta la tumba sin dar el número).
- **Entran:** el huso (idea 4), la cuña y el segmento esférico (idea 5), el tronco de cono abierto (idea 3).
- **Fuera del alcance:** esferas inscritas en conos como idea propia (quedan en nivel examen y en la práctica
  `geo-revolucion`), el cilindro oblicuo (queda en la práctica), la semejanza de sólidos (es de «Prisma y pirámide»).

## 1. Las ideas, en orden

| # | id | Título | Aprendizaje |
| --- | --- | --- | --- |
| 1 | `cilindro` | Cilindro y tronco de cilindro | La etiqueta abierta es un rectángulo de 2πr por h; lo que cabe es base por altura, y con un corte inclinado la altura que vale es el promedio de las generatrices. |
| 2 | `cono` | Cono y tronco de cono | En el cono la altura baja por dentro y la generatriz va por el borde (g² = r² + h²); llena un tercio del cilindro de igual base y altura, y el tronco es un cono menos otro. |
| 3 | `desarrollo` | Desarrollo del cono | Abierto, el cono es un sector de radio g cuyo arco mide 2πr: su ángulo es 360° · r/g y su área πrg; el tronco abre en un pedazo de corona. |
| 4 | `zona-y-casquete` | Superficie esférica, zona y casquete | Una zona entre dos planos paralelos mide 2πRh, igual que la banda del cilindro que envuelve a la esfera, esté donde esté; toda la esfera mide 4πR². |
| 5 | `esfera` | Volumen de la esfera | Cada corte de la semiesfera tiene el área del cilindro menos la del cono: la esfera ocupa dos tercios de su cilindro, 4πR³/3, y de ahí salen semiesfera, cuña y segmento. |
| 6 | `pappus` | Teorema de Pappus-Guldin | Una región que gira alrededor de un eje que no la cruza engendra su área por el camino de su centroide; una curva, su longitud por ese camino. |

Ninguna usa algo posterior: la 2 compara con el cilindro de la 1 y con la pirámide de «Prisma y pirámide» (requisito);
la 3 abre el cono de la 2; la 4 usa la banda del cilindro de la 1; la 5 usa el corte de la esfera y el cono de la 2; la 6
comprueba con el tubo (cilindros de la 1).

## 2. Objeto de la primera pantalla (dibujos de prueba con `geo-figura`)

1. Una lata de leche con su etiqueta de papel.
2. Un cucurucho de barquillo, sin helado.
3. Un gorro de fiesta de cartulina, con su sector abierto al lado.
4. Una naranja cortada en rodajas del mismo grosor.
5. Una pelota de tecnopor dentro de un tarro que le queda justo.
6. Un tubo grueso (como un trozo de tubería) que sale de girar un rectángulo; en la Predice, un flotador.

## 3. Misión de «Juega» (meta que el motor comprueba)

1. Lata de radio 4 cm: «Haz que la etiqueta mida 64π cm²» (h = 8 cm).
2. Cucurucho de radio 3 cm: «Haz que la generatriz mida 5 cm» (h = 4 cm).
3. Gorro con un sector de radio 12 cm: «Arma un gorro cuya base tenga 8 cm de radio» (θ = 240°).
4. Naranja de radio 5 cm, rodaja del medio: «Corta una rodaja con 40π cm² de cáscara» (h = 4 cm).
5. Pelota de radio 5 cm: «Haz un corte de 4 cm de radio» (d = 3 cm).
6. Rectángulo de 2 cm por 4 cm: «Haz un tubo de 96π cm³» (d = 6 cm).

## 4. La predicción de cada idea (con sus errores)

1. Otra lata de la misma altura y el doble de radio: ¿cuántas veces cabe más leche? Correcta: 4. Errores: 2, como el
   radio (G-LIN); 8, como si todo creciera (G-TOD); igual, por la misma altura (G-CONST). El juego no cambia el radio.
2. Un cucurucho y un vaso con la misma base y la misma altura: ¿cuántos cucuruchos llenos llenan el vaso? Correcta: 3.
   Errores: 2, por el perfil triangular (G-MED); 1, por la misma base y altura (G-BASE); 4 (GE-REV-CONO, hipótesis). El
   juego no muestra volúmenes.
3. Con el sector de 12 cm y 120° del juego sale un gorro de 4 cm de radio: ¿cuánta cartulina tiene su superficie?
   Correcta: 48π cm². Errores: 16π (el círculo de la base, G-CIR2), 96π (2πrg, GE19), 144π (el círculo entero de
   cartulina, GE-REV-SECTOR). El juego no da áreas.
4. (Cambiada al escribir, ver decisión chica 1.) Se pela entera una naranja de 5 cm de radio: ¿cuántos círculos de su
   mismo radio cubre la cáscara? Correcta: cuatro. Errores: dos, adelante y atrás (GE-REV-ESF1); tres; seis, como las
   caras de la caja (GE-REV-ESF1). El juego corta rodajas de hasta 8 cm: nunca la naranja entera.
5. (Cambiada al escribir, ver decisión chica 2.) Un plano a 3 cm de altura corta una media pelota de 5 cm de radio y,
   al lado, un tarro de 5 cm de radio y 5 cm de alto con un cono adentro de punta abajo: ¿qué tiene más área, el
   círculo de la pelota o el anillo entre tarro y cono? Correcta: los dos igual (16π cm²). Errores: el círculo, por
   lleno; el anillo, por llegar al borde; el anillo, casi el doble (GE-REV5). Los dos tercios los muestra «Mira».
6. (Cambiada al escribir, ver decisión chica 3.) Un flotador: círculo de 2 dm de radio con el centro a 5 dm del eje:
   ¿qué volumen tiene? Correcta: 40π² dm³. Errores: 24π² y 56π² (el borde cercano o lejano, GE-REV3), 20π² (πd,
   GE-REV3). El juego solo gira rectángulos.

## 5. Tabla de letras y símbolos (campo `letras`)

| Letra | Significado |
| --- | --- |
| r | el radio de una base (cilindro, cono), el menor de un tronco de cono, el del círculo que gira o el de un corte de esfera |
| R | el radio de la esfera, o el mayor de un tronco de cono |
| h | la altura: distancia entre las bases, o del vértice a la base; en la zona y el casquete, entre sus planos |
| g | la generatriz; en el tronco de cilindro, g₁ la menor y g₂ la mayor |
| θ | el ángulo del sector de un desarrollo, o el de un huso o una cuña |
| d | una distancia: del centro de la esfera al plano de un corte, o del centroide al eje |
| A | un área; A_L la lateral, A_B la de una base, A_T la total |
| V | un volumen |
| L | la longitud de la curva que gira (Pappus) |

Avisos: g no es la gravedad; d no es el diámetro (en «Longitud y áreas circulares» sí lo era: aquí el diámetro se dice
con palabras o como 2r). Puntos con letras: solo V (vértice), O (centro) y G (centroide), que no son nombres de
alternativas; aun así, los resueltos nombran las alternativas por su valor.

## 6. Mapa de colores (§5b y las reglas del curso)

| Color | Magnitud |
| --- | --- |
| naranja `c-o` | los radios r y R |
| turquesa `c-i` | la altura h (también la de la zona y el casquete) |
| violeta `c-f` | los volúmenes V |
| carmín `c-h` | las áreas: A, A_L, A_B, A_T, la zona, el casquete, el huso y el área A de la región que gira |
| tinta | el ángulo θ, la generatriz g, la distancia d y la longitud L |

Cambio de la sesión (23 dic, al revisar el juego de la idea 1): A_L y V iban los dos en violeta. Quedó áreas en carmín,
volúmenes en violeta y θ en tinta, con una condición: si en un mismo momento o ejercicio aparecen dos áreas distintas
(A_L y A_T, la zona y el casquete), solo una va en carmín y la otra en tinta. Lo revisa la prueba propia de la unidad.

Sin verde: iba junto al naranja de los radios (0,010 en protanopía). La generatriz en tinta es la decisión más
discutible: se distingue de la altura por el trazo (borde lleno contra eje discontinuo) y por su letra.

## 7. Práctica y datos del mundo

### 7a. Qué existe y qué falta

`geo-revolucion` (predicciones) tiene diez tipos de examen sin `TIPOS_POR_IDEA` ni datos; `solidos` y `ampliadora` son
escenas viejas compartidas. Se crea `plantillas/geo-cilindro-cono-esfera/` con tres tipos por idea, `TIPOS_POR_IDEA`,
datos por línea, casos verificados aparte y papel. `geo-revolucion` se queda para practicar el nivel examen; las dos
escenas viejas van a «Más mesas del tema» (`rehacer`).

### 7b. Datos del mundo (uno por idea, cotejados con el buscador el 23 dic 2026)

1. Un cilindro de 200 litros mide por fuera unos 58 cm de diámetro y 88 cm de alto, y se llena hasta unos 200 L aunque
   le caben unos 218 L (Wikipedia, «Drum (container)», que cita la norma ISO 15750).
2. La arena seca forma montones con lados de unos 34° de inclinación, el ángulo de reposo (Wikipedia, «Angle of repose»;
   Engineering ToolBox da 35°): por eso un montón es un cono cuya altura es unos 2/3 de su radio.
3. El cono y el cilindro se pueden aplanar sin estirarse; la esfera no: por eso los mapas se hacen proyectando sobre un
   cono o un cilindro (Snyder, «Map Projections: A Working Manual», USGS 1987).
4. Arquímedes: la zona entre dos planos mide como la banda de su cilindro; con eso la mitad de la superficie de la Tierra
   queda entre los 30° de latitud norte y sur (proyección equivalente de Lambert, Snyder, USGS 1987).
5. Caben unas 50 lunas en el volumen de la Tierra (Chandra, NASA; radios de 6371 km y 1737 km, NASA Fact Sheet).
6. El plasma del reactor de fusión ITER tiene forma de rosquilla: 6,2 m de radio mayor, 2 m de radio menor y 830 m³
   (ITER, «Facts & Figures»).

## 8. Riesgos de orden con otras unidades (`requiere`)

- Pide «Prisma y pirámide» (que otro agente rehace a la vez) y «Longitud y áreas circulares». De la primera se toma la
  pirámide como un tercio del prisma y el tronco de prisma con el promedio de las aristas; aquí no se enseña la
  semejanza de sólidos (k³), que es suya. El sector y la corona vienen de «Longitud y áreas circulares»: no se repiten en
  el glosario.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas con los seis ids de antes**, una por tema del catálogo. Descartado: las seis del informe previo (una
   idea de «del objeto al modelo» y otra de semejanza), que repetían «Prisma y pirámide» y dejaban fuera Pappus.
2. **Superficie antes que volumen de la esfera** (zona en la idea 4, volumen en la 5): el área de la esfera sale de la
   banda del cilindro y el volumen usa el cono de la idea 2. Descartado: el orden del catálogo.
3. **La generatriz en tinta**, sin color propio (no queda un color seguro junto a naranja y turquesa). Descartado: verde.
4. **Los radios R y r del tronco van los dos en naranja** (misma magnitud, la letra los distingue, como los dos móviles
   de física). Descartado: R turquesa como en la corona, porque la altura del tronco es turquesa.
5. **La historia** cuenta la tumba de Arquímedes sin escribir los dos tercios: los descubre el «Mira» de la idea 5,
   después de su Predice. Las mesas del laboratorio no se tocan; la del torno dice «dos tercios» en un reto
   (exploración libre), y por eso la Predice de la idea 5 ya no pregunta eso (decisión chica 2).
6. **Práctica nueva por idea** (`geo-cilindro-cono-esfera`) y `geo-revolucion` sin cambios, como banco de nivel examen.

### Decisiones chicas al escribir (fases 2 a 5)

1. **Predice de la idea 4, otra.** La de las dos rodajas (medio y punta, la misma cáscara) la responde la mesa
   «Franja de espesor libre» en su cuarto reto y en su lectura. Ahora pregunta cuántos círculos máximos cubre la
   cáscara entera (cuatro); el juego no llega a pelar la naranja entera (grosor hasta 8 cm). Las dos rodajas pasan a
   «Mira».
2. **Predice de la idea 5, otra** (la sesión avisó que el torno la adelantaba): en lugar de «qué parte del tarro ocupa
   la pelota», compara el corte de la media pelota con el anillo entre tarro y cono a la misma altura (Cavalieri). Los
   dos tercios salen en «Mira».
3. **Predice de la idea 6 con un círculo de 2 dm a 5 dm** (no 1 dm a 3 dm): la mesa «Pappus con cualquier región»
   arma círculos de hasta 2,5 de diámetro y daba el 6π² en su lectura.
4. **El cono de la mesa del laboratorio sin verde** (`conoFig`): la distancia d va en tinta, como en las ideas. Las
   mesas 3D no se tocan.
5. **Avance:** los seis ids siguen y las seis Predices cambian: bloque propio en `REHECHAS_E6` (marca `prediccionSR`,
   `estudiadaSR`) con su prueba.
6. **Fórmulas que no se parten:** entre un trozo de texto y una ficha de color va un unidor de palabras (U+2060), para
   que «R = ⏎ 5 cm» no se corte a 390 px (`herramientas/ecuaciones-ancho.js`: todo cabe).
7. **Papel de `geo-revolucion` con «datos»** (nueve problemas, una línea por fórmula); `solidos` y `ampliadora` pasan a
   «Más mesas del tema» con `rehacer`.
8. **Ítems de la prueba del curso:** no se agregaron (sol-02, área de la esfera, ya es de la unidad); queda uno de
   reserva en el informe final.
