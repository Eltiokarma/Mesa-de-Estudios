# Tanda B2 · Álgebra: «Exponenciales y logaritmos» (`algebra.exponenciales-y-logaritmos`)

Escrita el 23 dic 2026 (método delegado). Vecinas: `algebra.funciones` (calidad 2), de donde vienen dominio, rango y gráfica, y `algebra.tipos-de-funciones-e-inversa`, de donde viene la inversa. Investigación: `docs/investigacion/algebra-funciones-ideas-erroneas.md`; sus cuentas se rehicieron.

## Las seis ideas (mismos `id` y mismas predicciones)

| `id` | Título | La idea en una frase | Escena que la abre | Misión de «Juega» |
|---|---|---|---|---|
| `exponencial` | Cada paso multiplica por b | Sumar 1 al exponente multiplica la salida por b | Avisos de un colegio, de 3 en 3 | Que la salida valga 1/9 |
| `logaritmo` | El logaritmo es un exponente | log_b N es el exponente que lleva b para dar N; por eso el producto se vuelve suma | Una torta partida por mitades | M · N = 64 con M y N distintos |
| `numero-e` | El número e aparece solo | Repartir el 100 % en más partes no crece sin tope: se acerca a e; ln es el logaritmo de base e | Interés que gana interés | Pasar de S/ 2,70 |
| `logaritmica` | La función logarítmica | Es la inversa de la exponencial: su argumento es positivo y su salida, cualquiera | Dos máquinas que se deshacen | Que el logaritmo valga −1 con x = 1/3 |
| `ecuaciones` | Hallar el exponente que falta | Misma base o logaritmo; lo que sale es candidato hasta revisarlo | Un medicamento que se reduce a la mitad | Un corte entre 3 y 4 |
| `inecuaciones` | Qué exponentes pasan del límite | Base mayor que 1: el sentido se conserva; entre 0 y 1: se da vuelta; con logaritmos, además, argumento positivo | Puntos que se duplican por etapa | La recta a la altura 1/3 |

## Orden y vocabulario

- «Logaritmo» no aparece en la idea 1; se presenta en la 2 con la pregunta «¿a qué exponente?». «ln» no aparece antes de la 3.
- La condición de la base (positiva y distinta de 1) está en «Vale si» de las ideas 1, 2, 4, 5 y 6, con su porqué en la 1.
- El argumento positivo sale de que una potencia de base positiva es positiva (idea 4), y se usa para revisar candidatos (5) y para el borde de abajo (6).
- Palabras del glosario que cambiarían de sentido se evitaron: «cadena» (composición) y «reducción» (sistemas).

## Colores

Exponente y entrada, naranja; número que sale, turquesa; base, violeta. En la función logarítmica la x sigue naranja y la y turquesa, aunque los papeles se crucen: el color sigue a la letra. Las curvas de comparación van en tinta. Ni carmín ni verde.

## Errores que alimentan los distractores

- AL28 (signo al despejar o al trasladar) y AL31 (operar los números sin el logaritmo), con respaldo parcial en el catálogo de ideas erróneas.
- Los demás son hipótesis de diseño, marcadas así: multiplicar base por exponente, dar el número y no el exponente, dividir en vez de buscar el exponente, aceptar una raíz extraña, no dar vuelta el sentido, olvidar el argumento, incluir o quitar un borde.

## Contenido

- Quince ejemplos por idea (los cinco últimos con alternativas y el porqué de cada incorrecta), «En el mundo», «Así se resuelve» en cuatro pasos y «Ahora tú» con cuatro tipos por idea.
- Pieza nueva `alg-exponencial` (avisos, torta, año, máquinas y barras). Es dibujo de prueba: Gerson decide si se reemplaza.
- Las mesas 3D, las cuatro mesas propias y los casos guardados siguen con sus `id`, controles y retos; cambian colores y dos textos de color.

## Práctica nueva: `plantillas/exponenciales-practica`

| Idea | Nivel 1 | Nivel 2 | Nivel 3 |
|---|---|---|---|
| exponencial | gana o pierde el p % | la base por dos puntos | cuántas había al inicio |
| logaritmo | entre qué enteros | tres logaritmos en uno | cifras de una potencia |
| numero-e | ln con raíz | semestres en 2 años | tiempo en duplicarse |
| logaritmica | evaluar | enteros del dominio | base por el corte y un punto |
| ecuaciones | x en los dos exponentes | dos logaritmos iguales | vida media |
| inecuaciones | mayor entero | primer día que pasa | enteros con logaritmo, base mayor o menor que 1 |

Ocho problemas de papel, dieciocho casos y recálculo por tanteo en 600 problemas y 400 semillas por idea.

Las dos plantillas viejas (`exponenciales-logaritmos` y `funciones-dominio-rango`) quedan en `rehacer` para esta unidad: pasan a «Más mesas del tema», y sus problemas de papel recibieron unidad y «Datos».

## «En el mundo»: fuentes abiertas el 23 dic 2026

| Idea | Dato | URL | Frase de la fuente | Abierta |
|---|---|---|---|---|
| exponencial | La PCR repite 30 o 40 vueltas y pasa de mil millones de copias | https://www.genome.gov/about-genomics/fact-sheets/Polymerase-Chain-Reaction-Fact-Sheet | «repeated as many as 30 or 40 times, leading to more than one billion exact copies» | sí |
| logaritmo | Un punto de magnitud es una onda 10 veces más alta | https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity | «each whole number increase in magnitude represents a tenfold increase in measured amplitude» | sí |
| numero-e | Google puso 2 718 281 828 dólares en su registro de 2004 | https://www.sec.gov/Archives/edgar/data/1288776/000119312504073639/ds1.htm | «$2,718,281,828» | sí |
| logaritmica | Un cuarto de Microsoft midió unos −20 decibeles | https://www.guinnessworldrecords.com/news/2015/10/microsoft-lab-sets-new-record-for-the-worlds-quietest-place-399444 | «average background noise reading of an unimaginably quiet -20.35 dBA» | sí |
| ecuaciones | La cafeína se reduce a la mitad en unas 5 horas | https://pmc.ncbi.nlm.nih.gov/articles/PMC10930107/ | «The mean half-life of caffeine in the plasma of healthy individuals is about 5 hours.» | sí |
| inecuaciones | En el Perú, el agua para consumo humano debe tener pH de 6,5 a 8,5 (cambiado en la auditoría: antes, la norma de jugos de EE. UU.) | https://app.inr.gob.pe/cajaherramientas/download/52581 (edición del Minsa, 2011, del D. S. N.° 031-2010-SA) | Anexo II: «pH · Valor de pH · 6,5 a 8,5» | sí |

La norma de jugos (21 CFR 120.24, leída en law.cornell.edu) se comprobó en la auditoría y se cambió por la peruana del agua. El S-1 de Google y el artículo de la cafeína se volvieron a abrir el 23 dic (sec.gov con WebFetch; PMC10930107 por Europe PMC, porque pmc.ncbi.nlm.nih.gov pide verificación de navegador).

## Decisiones tomadas (Gerson revisa después)

1. Se conservan las seis predicciones y los `id`: el avance de los alumnos no se pierde y no hace falta migración.
2. El número e se presenta con interés al 100 % anual, no como límite; la fórmula continua va en «Vale si».
3. La inversa se da por conocida desde la unidad anterior; aquí solo se recuerda como «camino de vuelta».
4. En la función logarítmica el color sigue a la letra (x naranja, y turquesa), no al papel de exponente.
5. La práctica nueva va primero; las dos escenas viejas pasan a «Más mesas del tema».
6. La idea 6 citaba una norma de EE. UU.; la auditoría la cambió por el límite de pH del agua potable del Perú (D. S. N.° 031-2010-SA).
