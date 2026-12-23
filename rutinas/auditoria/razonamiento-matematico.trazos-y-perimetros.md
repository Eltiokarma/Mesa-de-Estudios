# Auditoría de contenido: «Trazos de figuras y perímetros» (razonamiento-matematico.trazos-y-perimetros)

23 dic 2026. Auditor del cierre delegado de la Etapa 18 (`docs/metodo/unidad/cierre-delegado.md`), que no escribió la
unidad. Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md`. Reglas automáticas:
`docs/metodo/unidad/reglas-validador.md`. Decisiones del autor: `docs/etapa18/propuesta-razonamiento-matematico.md`.
La lectura en frío está en `rutinas/frio/razonamiento-matematico.trazos-y-perimetros.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-matematico/trazos-y-perimetros.js` (v0.3.0, sin `calidad: 2`): 6 ideas con sus
  momentos, 90 ejemplos, «Ahora tú» y «Así se resuelve» (200 semillas de cada uno por idea), glosario (17 términos),
  historia y las 4 mesas propias del laboratorio (la app muestra 6: suma el juego de las ideas 3 y 4).
- La práctica `plantillas/rm-trazos-ideas/` (18 tipos, casos y papel) y `plantillas/trazos-rutas/` (casos y papel), y los
  tres pares de `catalogo/pruebas/razonamiento-matematico.json` (rm-14, tp-01, tp-02).
- El motor 3D `nucleo/trazos3d.js` y la mesa `hormiga-3d` de la Mesa 8.
- Capturas: claro a 390 px (137, las del lector), y claro y oscuro a 390 y a 1366 px de cada momento de cada idea, el
  glosario y las seis mesas (192 + 28). Abiertas en hojas de contacto y recortes.

**Cuentas rehechas aparte** (guiones del auditor, sin el motor de la unidad: Floyd y emparejamiento por fuerza bruta para
los recorridos, borde de cuadritos para las piezas, suma de lados para los cercos, diámetros entre dos para los arcos):
- Los 90 ejemplos: 90 de 90 coinciden; en los 30 de nivel 3, la letra es la correcta y no hay alternativas repetidas.
- 200 semillas × 6 ideas × («Así se resuelve» + «Ahora tú») = 2400 casos: 0 diferencias; una sola correcta, ninguna
  incorrecta con el valor de la correcta, todas con su «si fuera».
- Las 6 Predice, a mano: esquina de abajo; 40 cm; 16 cm; 40 cm; 36 m; 12π cm. Ningún distractor coincide.
- Las 6 misiones de «Juega»: todos los estados de los controles; ninguna está cumplida al abrir y las cumple solo lo que
  debe (tabla en la prueba de la unidad).
- Motor 3D: 5 figuras × 5 partidas × 2 modos = 50 casos, con búsqueda exhaustiva del trazo más largo y emparejamiento
  mínimo propios: 0 diferencias. Los «bien» de los 5 retos dicen la verdad (farol: solo D y E; pirámide: 2 desde la punta,
  1 desde la base; dado 9 de 12 y adorno 12 de 12).
- Retos de las 4 mesas: ninguno cumplido al abrir ni con solo guardar el inicio; todos alcanzables.
- Práctica `rm-trazos-ideas`: 600 semillas, los 18 tipos: 0 diferencias. Papel (8 + 10 problemas) y los 3 pares, a mano:
  todos correctos. Los 21 casos de `trazos-rutas` se revisaron por muestreo (12), correctos.

## Hallazgos

### Graves (regla que no se rompe)

| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| G1 | Regla 3 | Mesa «Escalera con entrante» | Abría con una figura de 10 × 6 y entrante de 2: lectura «P = 32 + 2 · 2 = 36». Es la figura y la respuesta del Predice de la idea 5 (huerta de 10 × 6 m, entrante de 2 m: 36 m), que es nuevo de esta etapa. | Corregido: la mesa mide 12 × 8 cm (40 + 2 · entrante); el reto de «34 cm» pasa a «42 cm». |
| G2 | Regla 3 | Mesa «Arcos arriba y abajo» | Abría con 12 cm, un arco arriba y tres abajo: «6π + 6π = 12π cm». Es el dibujo y la respuesta del Predice de la idea 6. Con 12 cm, cualquier estado leía 12π. | Corregido: el segmento mide 10 cm (5π + 5π = 10π) y abre con 2 y 3 arcos. |

### Medias (el alumno se traba o recibe algo falso)

| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| M1 | Regla 3 | Mesa «Dos líneas sueltas» | La casa (cuadrado, dos diagonales y techo, con las mismas letras) es la reja del Predice de la idea 1, y la mesa escribe el número de cada vértice: al recoger la línea suelta quedaban C y D en naranja. | Corregido: la casa lleva una sola diagonal. Se puede rearmar la reja a propósito con una línea suelta; queda dicho. |
| M2 | Datos completos | «Así se resuelve», «Ahora tú» y ejemplos de las ideas 2 y 3; Predice de la idea 2 | «T = L + R» y «L = 30 cm» en Datos sin decir qué es L (no está en el glosario ni es tocable); la regla de la idea 2 tampoco la nombraba. | Corregido: «T = L + R: todas las líneas (L) más lo repetido (R).»; el Predice dice «Todas las líneas, una vez, suman L = 30 cm.»; la regla nombra L y R (59 palabras). |
| M3 | Datos completos | Ideas 4 y 5, «Así se resuelve» y «Ahora tú» | «P = suma de las piezas − 2 · c» y «P = 2 · (a + b) + 2 · h» sin decir qué son c, a, b y h. | Corregido: la fórmula dice sus letras en el mismo dato. |
| M4 | Solución creíble | Ejemplos 14 y 15 de la idea 3; ejemplo 14 de la idea 6 | Motivos que no dan ese número: «39 cm repite solo el palo vertical» (30 + 4 = 34); «17 cm repite solo la rama más corta» (15 + 1 = 16); «5π + 30 cm suma también los diámetros» (hay un solo diámetro, de 10). | Corregido: 36 cm, «repite solo el palo horizontal»; 17 cm, «repite solo la rama de 2 cm»; 5π + 20 cm, «cuenta el diámetro dos veces». |
| M5 | Texto del alumno | «En el mundo» de las ideas 1, 2, 3 y 5 | La línea de fuente terminaba en «Por cotejar.», una nota de trabajo a la vista del alumno. | Corregido: la nota sale del texto; el estado de cada fuente queda en un comentario y en la tabla de abajo. |
| M6 | Dato real | «En el mundo» de la idea 3 (Kaliningrado) | El hecho no tiene fuente primaria («recuentos de divulgación»). | **Sin corregir: queda para Gerson** (conseguir fuente o cambiar el hecho). |

### Menores

| # | Dónde | Evidencia | Estado |
|---|---|---|---|
| m1 | Generadores de la idea 2 y de la práctica | «tiene una barra que lo parten» / «que la parten» | Corregido en la unidad y en `rm-trazos-ideas` (papel regenerado). |
| m2 | Mesa «Dos líneas sueltas» | La consigna decía «dos líneas naranjas»; se dibujan en turquesa (naranjas son las manijas). | Corregido. |
| m3 | Mesa «Escalera con entrante» | El rótulo «2 cm» del entrante quedaba debajo de la manija. | Corregido (el rótulo baja). |
| m4 | Flor de cuatro pétalos (idea 6, ejemplo 11) | «8π + 8 cm suma también los diámetros»: son dos de los cuatro. | Corregido: «suma también dos de los diámetros». |
| m5 | «En el mundo» de la idea 2 | «En 1962»: la cita es la traducción al inglés; el año del original no se pudo cotejar. | Corregido con cautela: «A comienzos de la década de 1960». |
| m6 | Figura de la huerta (idea 5: Lee, Juega, Predice) | Un marcador de vértice sobra en el lado de arriba, donde empieza el primer escalón (punto alineado). | Sin corregir (pieza). |
| m7 | Juega de las ideas 1 y 5, a 390 px | Hueco en blanco grande entre la figura y los controles. | Sin corregir (cáscara de la app, otro dueño). |
| m8 | Idea 4, ejemplos de nivel 2 y 3 | La escalera de 3 y la de 4 cuadrados son casi el mismo problema. | Sin corregir. |
| m9 | Papel de `rm-trazos-ideas`, p8 | El enunciado repite las medidas («OA = 1 cm…» y «Sus tramos: OA = 1 cm…»). | Sin corregir (sale del generador de papel). |

## Reglas 4 y 5

- Regla 4: T, P y lo hallado en violeta; R, b y d en turquesa; a, D y los impares en naranja; c y h en carmín; L en tinta.
  La prueba de la unidad lo comprueba letra por letra. Sin hallazgos.
- Regla 5: enunciados, figuras y soluciones propios. No hay preguntas de examen copiadas ni textos de academia.

## «En el mundo» y datos reales

| Dónde | Hecho | Fuente citada | Estado |
|---|---|---|---|
| Idea 1 | Los sona de los chokwe (Angola) se trazan con una sola línea | P. Gerdes, *Geometry from Africa* (MAA, 1999) | Ficha del libro verificada en archive.org (autor, título, editorial y año). El contenido no se pudo abrir: **no verificado**. |
| Idea 2 | El problema del cartero chino, de Kwan Mei-Ko | «Graphic programming using odd or even points», *Chinese Mathematics* 1 (1962) | **No verificado** (sin acceso). El texto ya no afirma un año exacto. |
| Idea 3 | Con los puentes de hoy de Kaliningrado, dos zonas son impares | «Recuentos de divulgación» | **No verificado y sin fuente primaria.** |
| Idea 5 | Lima se trazó como damero en 1535; distancia del taxista (Menger, 1952) | Sin obra citada | MacTutor (biografía de Menger) lista a L. Golland, «Karl Menger and taxicab geometry», *Math. Mag.* 63 (1990): el vínculo Menger–taxista queda respaldado; el año 1952 y el trazo de 1535, **no verificados**. |
| Historia | Euler y los puentes de Königsberg, década de 1730 | Euler, *Solutio problematis…* (enlace a cantab.net) | Verificado en MacTutor («In 1736 Euler published…»). El enlace no se pudo abrir desde la sesión. |

## Reglas que faltan en el contrato o el validador

| Regla propuesta | Qué habría atrapado |
|---|---|
| Ninguna lectura ni pie de una mesa del laboratorio, en ningún estado de sus controles, contiene el texto de la opción correcta de una Predice numérica de la unidad | G1, G2 |
| Un dato con una fórmula («X = …») nombra cada letra que no sea tocable ni esté definida en el mismo problema | M2, M3 |
| El texto del alumno no trae notas de trabajo («por cotejar», «pendiente», «TODO») | M5 |
| El motivo de una alternativa incorrecta de nivel 3 se comprueba con una cuenta en la prueba de la unidad, al menos en los `extra` escritos a mano | M4 |

## Correcciones (23 dic)

Commits de la rama `e18/razonamiento-matematico.trazos-y-perimetros`:
- `rm-trazos-ideas: «una barra que lo parte» (concordancia) y papel regenerado`
- `Trazos y perímetros: correcciones de la auditoría (…)`: G1, G2, M1 a M5, m1 a m5, con cuatro pruebas nuevas en
  `trazos-y-perimetros.test.js` (fallaban las cuatro con el archivo anterior).

**Decidido por la sesión, Gerson revisa después:**
- Las medidas nuevas de las mesas (12 × 8 cm; segmento de 10 cm; casa con una diagonal).
- «A comienzos de la década de 1960» en el cartero chino.
- Quitar «Por cotejar» del texto del alumno aunque cuatro fuentes sigan sin cotejar.

**Otros dueños, sin tocar:** `herramientas/auditoria-lab/informes/barrido-razonamiento-matematico.md` describe las mesas
con las medidas de antes.

### Pendiente

- M6: fuente para Kaliningrado o cambio de hecho. Cotejar Gerdes, Kwan, Lima 1535 y Menger 1952 en papel.
- m6 a m9.
- Lectura en frío por un lector de verdad independiente (ver el informe del lector).
- `plantillas/rm-trazos-ideas/plantilla.json` sigue en estado «borrador».

### Cuentas rehechas, después

Tras las correcciones: 90 ejemplos, 0 diferencias; 2400 casos de semillas, 0 diferencias; retos de las mesas, ninguno
cumplido al abrir; validador con `calidad: 2` simulada y 200 semillas, 0 hallazgos; 87 pruebas de la unidad, sus piezas y
su práctica en verde, y la de `contenido/teoria/teoria.test.js` para esta unidad.

## Segunda ronda (23 dic, pedida por la coordinación)

Regla de Gerson, delegada: un dato sin fuente leída se quita; no basta con quitarle la etiqueta.

| Dato | Qué se leyó | Qué quedó |
|---|---|---|
| Kaliningrado (idea 3) | Nada: MacTutor solo trae un mapa, arXiv no tiene nada | **Quitado** el «En el mundo» de la idea 3. |
| Sona de los chokwe (idea 1) | Solo la ficha del libro de Gerdes | **Quitado** el «En el mundo» de la idea 1. |
| Cartero chino (idea 2) | arXiv:2311.17772, introducción y referencia 31: Kwan Mei-Ko lo estudió primero, en 1960 (Acta Mathematica Sinica 10, 263; en inglés, 1962); de él salen los problemas de rutas de vehículos (reparto, transporte) | Se queda, con «En 1960» y esa fuente. Salió «camiones de basura y barredoras» (sin fuente); entra «rutas de vehículos, como los de las entregas». |
| Lima 1535 y Menger 1952 (idea 5) | arXiv:1101.2920, p. 1: en la geometría del taxista uno se mueve por líneas horizontales y verticales, «como un taxi por las calles de una ciudad de trazo perfecto», con distancia \|x₂ − x₁\| + \|y₂ − y₁\| | Se queda el hecho, sin Lima, sin 1535 y sin Menger: «una ciudad en cuadrícula» y la distancia del taxista, con esa fuente. La pregunta (3 al este y 4 al norte: 7 cuadras) no cambia. |
| Historia (Euler) | MacTutor, «A history of Topology»: artículo de 1736, su título («geometría de la posición», donde la distancia no importa), los siete puentes no se cruzan en un solo paseo, y la regla de los dos vértices impares | Texto reescrito con solo eso («En 1736…»); salió «cambió las orillas por puntos», que la fuente no dice. El enlace es el de MacTutor; salió el de cantab.net, que no se pudo abrir. |

La unidad queda con dos «En el mundo» (ideas 2 y 5), los dos con fuente leída. **Decidido por la sesión, Gerson revisa
después:** quitar los de las ideas 1 y 3 en vez de reemplazarlos (el de Euler ya es la historia de la unidad).

Además:
- **M1, cerrado:** las puntas de las líneas sueltas ya no llegan a C (controles y arrastres: A, B, D y E), así que ninguna
  línea puede ser la diagonal A–C que le falta a la casa. La prueba recorre los 256 estados y los arrastres.
- **m6, corregido:** `escalonada()` ya no deja un punto alineado en el lado de arriba (prueba sobre Lee, Juega, Predice,
  la regla, 15 ejemplos y 120 casos generados).
- **Lector, fila 10, corregido:** las figuras de piezas de la idea 4 (ejemplos, «Así se resuelve» y «Ahora tú») traen el
  ancho y el alto de una pieza.
- **m8, corregido:** los ejemplos de nivel 3 «Seis cuadritos» y «Escalera de cuatro» repetían uno de nivel 2 con otros
  números. Ahora son «Bloque de ocho listones» (3 × 1 cm, 4 filas y 2 columnas: 20 cm) y «Zigzag de cuatro» (42 cm; aquí
  el rectángulo que encierra, 34 cm, sí es un error). Contados aparte por cuadritos.
- **`plantillas/rm-trazos-ideas/plantilla.json`:** se queda en «borrador». Las 215 plantillas de formato «predicciones»
  menos 2 están en «borrador», también las de unidades con `calidad: 2` (por ejemplo `rm-arreglos-ideas`): es el estado
  de todas las prácticas publicadas. No se cambió.
- `npm run catalogo`: cambia el glosario del curso (la unidad ya no usa «orilla») y el conteo de términos, 45 a 44.
- Capturas en oscuro y a 1366 px de las ideas 3 y 4, el glosario y la idea 5: abiertas; nada cortado ni ilegible.

Cuentas, después: 90 ejemplos, 0 diferencias; 2400 casos de semillas, 0; mesa 3D, 50 casos, 0; práctica, 600 semillas, 0;
validador con `calidad: 2` simulada, 0 hallazgos. 99 pruebas en verde (unidad, piezas, plantillas, papel, glosario).

Sigue pendiente: m7 (hueco en Juega a 390 px, cáscara de la app) y m9 (papel p8 repite medidas); el barrido de
`herramientas/auditoria-lab/` con las medidas viejas de las mesas; y la lectura en frío independiente (capturas nuevas en
`lector2/`).

## Tercera ronda (23 dic): el lector en frío independiente

El lector independiente rehízo todas las cuentas (momentos y 18 tarjetas): todas dan, y ninguna Predice queda regalada
entera. Su lista está en `rutinas/frio/` con lo que se hizo en cada fila. Lo que toca a la auditoría:

- **Regla 3, arcos:** la Predice quedaba a un paso (el juego escribía «suman 6π cm» sobre el mismo listón de 12 cm). Ahora
  es un listón de 16 cm con un arco arriba y cuatro abajo (16π cm). Prueba: en ningún estado el juego termina su lectura
  con la respuesta de su Predice (las seis ideas) ni escribe 8π o 16π. Resuelta aparte desde los diámetros del dibujo.
- **Dibujo contra enunciado:** las estrellas van a una sola escala (prueba sobre todas las figuras con medidas en sus
  tramos, 300 o más); la T de la Predice de la idea 3 también. La hormiga va pegada a su vértice (prueba: a menos de 0,8
  unidades del vértice y a más de 0,45 de toda varilla). «En fila» y «en columna» se comprueban contra el dibujo en 600
  casos.
- **Regla 4:** en la idea 4 las medidas de las tarjetas iban en naranja y turquesa sin ser letras de ninguna fórmula, y el
  4 del lado común salía en carmín. Ahora las medidas van en tinta (prueba).
- **Datos que cambiaron:** «Cinco ramas» (idea 3) pasa a varillas de 2 a 6 cm, de A a E: 20 + 12 = 32 cm (una rama de
  1 cm a escala no dejaba sitio a su medida); «Cinco listones» (idea 4) pasa a 2 × 1 cm: 30 − 2 · 4 = 22 cm. Los casos al
  azar de estrellas ya no traen ramas de 1 cm. Las tres cuentas, rehechas aparte.
- **Niveles:** «Pirámide escalonada» (sin entrantes) baja al nivel 2 y «Dos muescas» sube al 3 con sus alternativas (18,
  26, 30, 36 y 34 cm; cada motivo comprobado). «Radio, no diámetro» baja al 2 y «Grande y dos medianos» sube al 3 (32π,
  16π, 8π, 16π + 16 y 16π + 32 cm).
- **Pieza `rm-trazos`:** la hoja deja adentro sus rótulos, `pared: false` para rejas que no son un rectángulo, la medida
  de un entrante pasando su punta y la hormiga de 20 px. Pruebas en la unidad (borde de la hoja, vano de la pared, medida
  fuera del terreno).

Las 8 pruebas nuevas fallan con el código anterior (comprobado sobre una copia del commit previo). Cuentas, después: 90
ejemplos, 0 diferencias; 2400 casos de semillas, 0; validador con `calidad: 2` simulada, 0 hallazgos; 111 pruebas en
verde (unidad 25, piezas, mesa 3D, plantillas, papel, glosario, catálogo). `npm run catalogo` no cambia nada.

Sigue pendiente: m7 (hueco en Juega a 390 px, cáscara de la app), m9 (papel p8 repite medidas), el barrido de
`herramientas/auditoria-lab/` con las medidas viejas de las mesas, y el visto bueno de Gerson (objetos de prueba, y las
decisiones tomadas por la sesión).

**No se marcó `calidad: 2` ni se subió `VERSION`.**
