# Propuesta de ideas: «Prisma y pirámide»

`geometria.prisma-y-piramide` · Etapa 19, parte 2 (23 dic 2026) · criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`). Archivo: `contenido/teoria/geometria/prisma-y-piramide.js`. Investigación
previa (ChatGPT, por verificar): `docs/investigacion/etapas-17-20/geometria.prisma-y-piramide.md`. No hay CONFLICTO
CRÍTICO. Otro agente rehace al mismo tiempo «Sólidos de revolución», que pide esta unidad: aquí no entra nada del
cilindro, el cono ni la esfera.

## Lo que pregunta la admisión

- San Marcos (`docs/datos/admision-unmsm.csv`, 16 preguntas clasificadas aquí, 2019-I a 2027-I): área total de sólidos
  compuestos (prisma con pirámide encima, 2019-I y 2027-I), caja abierta hecha de un cartón con las esquinas cortadas
  (2020-I), área lateral y volumen de pirámides regulares (2021, 2023-I, 2024-I: altura desde la arista lateral, con
  la trampa de usar el lado en vez de la semidiagonal), agua de una pirámide vertida en un cubo (2023-II), pirámide
  dentro de un cubo (2025-I), prisma oblicuo con su sección recta (2024-II, 2025-I), rampa de dos prismas (2025-II),
  troncos de pirámide (2021, 2023-II, 2024-II, 2025-II) y tronco de prisma (2027-I). Es la unidad de sólidos que más
  pregunta San Marcos.
- UNI: sílabo del CEPRE-UNI, semanas 16 y 17: prisma recto, oblicuo y regular, sección recta, pirámide y apotema,
  troncos de pirámide y de prisma, semejanza de sólidos. En admisión, 2011-2 (prisma triangular: volumen y área
  lateral) y 2012-1 (pirámide plegada) según el informe previo (F01, F02).
- UNSA, UNA Puno y UNSAAC: sin muestra.

## 0. Qué tiene hoy la unidad y qué se queda o sale

Versión 0.2.0, sin `calidad`: seis ideas (`prisma`, `paralelepipedo`, `piramide`, `tronco-de-piramide`,
`tronco-de-prisma`, `semejanza-de-solidos`) sin Lee, misión, leyenda, ejemplos, «En el mundo», «Así se resuelve» ni
datos. Varias Predice se leían en el juego (el juego del tronco de prisma mostraba la fórmula del promedio; el de la
semejanza, «volúmenes ×k³»). Los colores iban por idea (lo pedido en rojo, la base en verde junto al naranja).

- **Se quedan:** los ids `prisma`, `piramide`, `tronco-de-piramide` y `tronco-de-prisma`; el casco convexo que arma los
  sólidos con `geo-figura`; las cinco mesas del laboratorio con sus ids y su orden (`prisma-corte`,
  `tres-piramides-3d`, `piramide-en-prisma`, `tronco-libre`, `escala`). La mesa `escala` usaba el juego de la idea 6:
  queda congelada tal como estaba, en su propia constante.
- **Salen como idea:** `paralelepipedo` (la diagonal ya la enseña «Poliedros», idea `medidas`; la caja pasa a la idea 1
  como prisma recto) y `semejanza-de-solidos` (se junta con el tronco de pirámide: el corte paralelo es justo donde la
  semejanza de sólidos se usa en el examen).
- **Entran:** `prisma-oblicuo` (San Marcos lo pregunta dos veces con sección recta) y `volumen-piramide` (el tercio
  merece su propia predicción; antes iba escondido en la idea de la apotema).

## 1. Las ideas, en orden

| # | id | Título | Aprendizaje |
| --- | --- | --- | --- |
| 1 | `prisma` | Forrar y llenar un prisma | En un prisma recto las caras laterales son rectángulos de alto h: el área lateral es el perímetro de la base por h y el volumen, la base por h. |
| 2 | `prisma-oblicuo` | La altura no es la arista | El volumen de todo prisma es la base por la altura perpendicular; si las aristas se inclinan, la arista es más larga que h. |
| 3 | `piramide` | La cara sube por la apotema | En una pirámide regular, h, la apotema de la base y la apotema forman un triángulo rectángulo; el área lateral es p · Ap. |
| 4 | `volumen-piramide` | Un tercio del prisma | Toda pirámide ocupa un tercio del prisma de igual base y altura: V = B · h ÷ 3. |
| 5 | `tronco-de-piramide` | Cortar paralelo a la base | Un corte paralelo deja una pirámide semejante: con razón k, áreas k² y volúmenes k³; el tronco es la resta. |
| 6 | `tronco-de-prisma` | Corte oblicuo: el promedio | Un prisma triangular recto cortado en bisel tiene volumen B por el promedio de sus tres aristas laterales. |

Orden: la 2 usa la base y la altura de la 1; la 3 usa Pitágoras (de `relaciones-metricas`) y el área del triángulo; la
4 usa la pirámide de la 3 y Cavalieri de la 2; la 5 usa el volumen de la 4 y la razón de semejanza de
`proporcionalidad-y-semejanza` (k² en áreas ya se vio allí); la 6 usa el baricentro (`puntos-notables`).

## 2. Objeto de la primera pantalla (dibujos de prueba, con `geo-figura`)

1. Una caja de cartón con forma de prisma, que se despliega en su forro.
2. Una caja sin tapa ni fondo, de costados rígidos, que se inclina como un paralelogramo.
3. Una carpa de feria con techo de pirámide de base cuadrada.
4. Una caja de madera partida en tres pirámides que salen de una misma esquina.
5. Una pirámide cortada por un plano paralelo a la base (una maceta con forma de tronco en «Lee»).
6. Una barra de tecnopor de base triangular cortada en bisel.

## 3. Misión de «Juega» (meta que el motor comprueba)

1. «Arma un prisma de volumen 36 con área lateral 72.» (solo la base triangular de 6 cm² con h = 6).
2. «Inclina la caja hasta que su volumen sea la mitad que de pie.» (θ = 30°).
3. «Sube la punta hasta que la apotema mida 5.» (h = 4 con lado 6).
4. «Arma una caja cuyas tres pirámides midan 8 cada una.» (abc = 24; varias salidas).
5. «Baja el corte hasta que la sección tenga un cuarto del área de la base.» (k = 1/2).
6. «Haz que el corte pase a 5 de altura sobre el centro, con aristas distintas.» (h₁ + h₂ + h₃ = 15).

## 4. La predicción de cada idea (con sus errores)

1. Una carpa de campamento: frentes triangulares de 3 m de ancho y 2 m de alto, 4 m de largo; apoyada en su piso
   rectangular. ¿Cuánto aire cabe dentro? Correcta: 12 m³. Errores: piso por alto, 24 m³ (la base es la cara de
   abajo, GE-PP7); el costado inclinado de 2,5 m como altura del triángulo, 15 m³ (GE21); la lona, 32 m² (área por
   volumen, GE14). El juego tiene los prismas de pie.
2. Un mazo de cartas de 6 cm × 9 cm y 2 cm de alto se empuja de costado: ¿qué pasa con su volumen? Correcta: no
   cambia. Errores: disminuye, como la caja del juego (GE-PP5); aumenta, porque el costado inclinado es más largo
   (GE21); no se sabe sin el ángulo (GE-PP5). En el juego la arista no se estira y el volumen sí cambia: la predicción
   es el caso contrario (se conserva la altura).
3. La lona del techo de una carpa: pirámide regular de base cuadrada de 8 m de lado y 3 m de altura; cubre las cuatro
   caras. Correcta: 80 m². Errores: la altura como altura de cada cara, 48 m² (GE21); sin dividir entre 2, 160 m²
   (GE-PP2); con el piso, 144 m² (GE-PP2). El juego mide la apotema, no el área.
4. Un molde de pirámide regular de base 6 cm × 6 cm y 9 cm de alto, lleno de agua, se vacía en una caja de la misma
   base: ¿hasta qué altura llega? Correcta: 3 cm. Errores: 9 cm (como si fuera un prisma, GE20), 4,5 cm (la mitad,
   GE-PP6), 27 cm (multiplica por 3, GE20). El juego parte una caja en tres pirámides oblicuas; la predicción pasa a una
   regular.
5. Una pirámide cortada a la mitad de su altura: ¿qué fracción del volumen tiene la de arriba? Correcta: 1/8. Errores:
   1/2 y 1/4 (GE2), 1/6 (GE20). El juego muestra lados y áreas, nunca volúmenes.
6. Un tronco de prisma triangular recto de base 10 cm² y aristas 4, 6 y 8 cm: ¿volumen? Correcta: 60 cm³. Errores: la
   arista mayor, 80; la menor, 40; la suma sin dividir, 180 (GE-PP4). El juego muestra la altura sobre el centro, no
   el volumen, y no llega a 8.

## 5. Tabla de letras y símbolos (campo `letras`)

| Letra | Significado |
| --- | --- |
| h | la altura: distancia perpendicular entre las bases, o de la punta al plano de la base |
| h₁, h₂, h₃ | las tres aristas laterales de un tronco de prisma recto (son alturas) |
| e | la arista lateral |
| θ | el ángulo de la arista lateral con la base |
| B | el área de la base (B₁ y B₂, las dos bases de un tronco de pirámide) |
| p | el semiperímetro de la base (2p, su perímetro) |
| ℓ | el lado de la base regular |
| r | la apotema de la base: del centro al punto medio de un lado |
| R | del centro de la base a un vértice |
| Ap | la apotema de la pirámide: la altura de una cara lateral |
| a, b, c | el largo, el ancho y el alto de una caja |
| D | la diagonal de la caja |
| x | el lado del cuadradito que se corta en cada esquina de un cartón |
| S | el área de la sección recta de un prisma oblicuo |
| k | la razón de semejanza entre largos que se corresponden |
| V, A_L, A_T | volumen, área lateral y área total |

Avisos: 2p para el perímetro y p para el semiperímetro es la notación del examen peruano. Ningún punto de las figuras
lleva letra (V es el volumen y A el área): los resueltos nombran las alternativas por su valor. En «Polígonos regulares»
la apotema se llama a; aquí es r, porque a es el largo de la caja (se avisa en el glosario).

## 6. Mapa de colores (§5b y las reglas del curso)

| Color | Magnitud |
| --- | --- |
| turquesa `c-i` | la altura h (y h₁, h₂, h₃) |
| naranja `c-o` | la apotema de la pirámide Ap (ideas 3 y 4) y la razón k (idea 5): nunca en un mismo problema |
| violeta `c-f` | lo que se pide: V, A_L, A_T, D y la respuesta |
| carmín `c-h` | el ángulo θ |

Sin verde (iba junto al naranja). La arista lateral e, la base, los lados y r van en tinta: e es justo lo que se
confunde con h, y queda en tinta gruesa al lado de la h turquesa. En las figuras, lo pedido va con «?» o no va.

## 7. Práctica y datos del mundo

### 7a. Qué existe y qué falta

- `geo-troncos-prismas` (predicciones, solo de esta unidad): troncos, prisma oblicuo con sección recta y tronco de
  prisma, a nivel de examen. Se queda.
- `solidos` y `ampliadora` (escenas compartidas): van a «Más mesas del tema» (`rehacer`).
- Falta la práctica por idea: se crea `plantillas/geo-prisma-piramide/` con dos tipos por idea (`TIPOS_POR_IDEA`),
  casos verificados aparte y papel con datos.

### 7b. Datos del mundo (uno por idea, comprobados con el buscador el 23 dic 2026)

1. El contenedor de 20 pies mide por fuera unos 6,06 m × 2,44 m × 2,59 m (ISO 668); los puertos y barcos cuentan su
   carga en TEU, el volumen de esa caja.
2. Las torres Puerta de Europa (Madrid) miden 114 m de alto y se inclinan 15° respecto de la vertical (Informes de la
   Construcción, 2013; Wikipedia).
3. La pirámide del Louvre: base cuadrada de unos 35 m de lado y unos 21 m de alto, toda de vidrio (Museo del Louvre,
   «A pyramid for a symbol»).
4. La Gran Pirámide de Guiza: base de unos 230 m de lado, unos 146,6 m de alto al construirse, unos 2,6 millones de m³
   (Wikipedia, con los levantamientos de Petrie y Lehner).
5. Galileo (1638), «Dos nuevas ciencias»: un animal agrandado necesita huesos desproporcionadamente gruesos, porque el
   peso crece con el cubo y la resistencia del hueso con el área de su corte.
6. El método de la cuadrícula para mover tierra: cada pedazo de terreno se calcula como un tronco de prisma, el área por
   el promedio de las alturas de sus esquinas (Universidad de Washington, CIVE 316, «Borrow-Pit Method»).

## 8. Riesgos de orden con otras unidades (`requiere`)

- Pide `geometria.poliedros` y `geometria.areas-poligonales` (sin cambio). Pitágoras, semejanza y el baricentro llegan
  por la cadena de `requiere`. La diagonal del cubo es de «Poliedros»; aquí solo la de una caja con tres medidas.
- «Sólidos de revolución» pide esta unidad: el tronco de cono y el cilindro oblicuo se apoyan en las ideas 2, 4 y 5.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, dos ids nuevos y dos que salen.** Motivo: la diagonal de la caja ya está en «Poliedros» y la semejanza
   de sólidos vive mejor en el corte paralelo; el prisma oblicuo y el tercio merecen su predicción. Descartado: las seis
   ideas viejas (repetían Poliedros y dejaban el tercio sin predicción) y las seis del informe previo (la idea 1 de
   pura clasificación y la 6 de compuestos no tienen un cálculo que predecir).
2. **Los sólidos compuestos no tienen idea propia:** entran como ejemplos de nivel 3 (prisma con techo de pirámide,
   rampa). Descartado: una séptima idea.
3. **El área lateral del tronco de pirámide queda en la práctica `geo-troncos-prismas`** (tipo `tronco-apotema`) y en
   un ejemplo, no en la regla de la idea 5, para no poner Ap (naranja) junto a k (naranja). Descartado: cambiar k de
   color.
4. **Colores:** h turquesa, Ap y k naranja, lo pedido violeta, ángulos carmín; e y la base en tinta. Descartado: e en
   naranja (chocaba con Ap en las pirámides).
5. **Letras:** 2p y p del examen peruano; r para la apotema de la base (en «Polígonos regulares» es a). Las
   alternativas se nombran por su valor.
6. **Predice de la idea 2:** el mazo de cartas (se conserva la altura) contra la caja del juego (se conserva la arista).
   Descartado: el prisma de arista 10 a 53° de la versión vieja, que se calculaba con lo que el juego ya mostraba.
7. **Avance:** bloque propio en `REHECHAS_E6` (`prediccionPPI`, `estudiadaPPI`): `prisma`, `piramide` y
   `tronco-de-piramide` cambian de Predice; `tronco-de-prisma` conserva su pregunta (4, 6 y 8 cm); quien terminó las
   seis de antes conserva «Ya la estudié».
8. **Cierre (auditor, 23 dic).** La Predice 5 pasa a «¿cuántas veces cabe la pirámide chica en el tronco?» (7 veces),
   porque la mesa «Escala al cubo», que no se toca, decía «un octavo». En la Predice 1, «32 m²» pasa a «32 m³» (una
   opción con otra unidad se descarta sin pensar). Detalle en `rutinas/auditoria/geometria.prisma-y-piramide.md`.
