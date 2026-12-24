# Ampliación de «Biomoléculas y productos naturales» (`quimica.biomoleculas-y-productos-naturales`)

24 dic 2026 · encargo con criterio delegado: la ampliación ya está aplicada en la unidad (v0.4.0) y Gerson la revisa
después. La unidad tenía cinco ideas y le faltaban cuatro temas: la clasificación de los monosacáridos, la
saponificación, la estructura de las proteínas y los ácidos nucleicos.

## 1. Diseño elegido

El más chico que cumple el molde: **dos ideas nuevas** y **dos temas dentro de ideas que ya existían**. Con las cuatro
como ideas la unidad habría tenido nueve, y el molde admite siete (la séptima va justificada en `septimaIdea`).

| Tema | Dónde quedó |
| --- | --- |
| (c) Estructura de las proteínas | Idea nueva 4, `estructura-de-proteinas`, «Cuatro niveles de una proteína» |
| (d) Ácidos nucleicos | Idea nueva 5, `acidos-nucleicos`, «ADN y ARN: bases en pareja», y mesa nueva `hebra-y-pares` |
| (a) Monosacáridos | Idea 1 (`unir-azucares`): dos pasos nuevos al inicio de Mira (glucosa y fructosa abiertas; aldosa y cetosa, de triosa a hexosa), ejemplos 4 y 5, y el tipo de práctica `clase-monosacarido` |
| (b) Saponificación | Idea 2 (`grasas-trigliceridos`): dos pasos nuevos de Mira (grasa + 3 NaOH → glicerol + 3 sales; 806 + 3 × 40 = 92 + 3 × 278), ejemplos 3 y 12, los tipos `saponificacion-moles` y `jabon-desde-grasa`, y el término «saponificación» en el glosario |

Se priorizaron (c) y (d) como ideas porque son contenido que no cabía en ninguna idea anterior. Los temas (a) y (b)
amplían un objeto que la idea ya enseña (el azúcar que se une; el triglicérido que se arma), así que entran por Mira,
ejemplos y práctica. No se tocó ningún id, control ni opción de Predice de las cinco ideas, los juegos y las mesas de
antes; el orden de las ideas ahora es azúcares, lípidos, proteínas, estructura, ácidos nucleicos, vitaminas y
productos naturales.

## 2. Las dos ideas nuevas

**Idea 4, `estructura-de-proteinas`.** Juego: una cadena de 6 a 12 aminoácidos numerados que se deja estirada, se
enrolla en hélice α o se dobla en lámina β (controles `forma`, `n`, `t`); los enlaces peptídicos van en verde y los
puentes de hidrógeno, punteados. Misión: una hélice sostenida por 6 puentes (n = 10; el motor cuenta n − 4). Predice:
una proteína pequeña se calienta, pierde su forma y al enfriarse vuelve a plegarse igual; ¿qué le indicó cómo? La
respuesta es el orden de sus aminoácidos, que nunca cambió (opciones `c`, `puentes`, `agua`, `azar`). Mira sube por
los cuatro niveles y cierra con desnaturalización frente a hidrólisis. En el mundo: la queratina del pelo que descarta
una curtiembre.

**Idea 5, `acidos-nucleicos`.** Juego: dos hebras de 8 bases que se acercan y se unen por pares; el alumno cambia
cuántos pares llevan G (control `gc`, de 0 a 8) y cuenta las líneas punteadas. Misión: 21 puentes (5 pares G–C y 3
A–T). Predice: un ADN de doble hebra con 30 % de adenina, ¿qué porcentaje tiene de guanina? El 20 % (opciones `c`,
`igual`, `resto`, `entero`: 20, 30, 70 y 40 %). Mira: nucleótido, enlace fosfodiéster 3′–5′, pares con 2 y 3 puentes,
la cuenta de porcentajes, hebra complementaria, ribosa frente a desoxirribosa y uracilo. En el mundo: el contenido de
GC de dos bacterias estudiadas en el Perú (65,6 % y 50,4 %).

**Mesa nueva `hebra-y-pares`** («Arma la hebra de enfrente»): pares con A o T, pares con G o C, y la hebra de abajo
como ADN o ARN; cuatro retos.

**Práctica** (`plantillas/biomoleculas-practica`, v0.2.0): diez tipos nuevos, todos calculados por el motor, con 19
casos hechos a mano en `casos.json` y un cálculo independiente en `generador.test.js`. Los tres de (a) y (b) son solo
de práctica (`SOLO_PRACTICA`), porque no tienen idea propia.

**Glosario** (30 términos, el tope): entran saponificación, estructura primaria, estructura secundaria, nucleótido y
ARN.

## 3. Fuentes leídas (regla 5)

- Stanford Encyclopedia of Philosophy, «Molecular Biology»: el modelo de la doble hélice y los datos de difracción.
  Se usó para comprobar el contenido; la unidad no nombra a Watson, Crick ni Franklin.
- Rev Peru Med Exp Salud Publica 33(2), 2016 (*M. tuberculosis*, GC 65,6 %) y 37(4), 2020 (*E. coli*, GC 50,4 %), en
  SciELO Perú: «En el mundo» de la idea 5.
- Manglar 22(2), 2025, «Residuos de curtiembre y alternativas de aprovechamiento», en SciELO Perú: «En el mundo» de la
  idea 4.

**No se nombra a Chargaff ni a Anfinsen**: no se pudo abrir una fuente permitida que los respalde. La regla de
porcentajes (%A = %T, %G = %C) y el experimento de replegado se cuentan sin nombre propio ni fecha.

## 4. Avance

`nucleo/avance.js`: la entrada de la unidad en `REHECHAS_E6` lleva ahora `e: 'estudiadaBM'` y `antes` con las cinco
ideas de antes, así que quien ya tenía la unidad como estudiada conserva «Ya la estudié» aunque no haya visto las dos
ideas nuevas. Prueba nueva en `nucleo/avance.test.js`.

## 5. Límites y dudas para Gerson

1. **Los ácidos nucleicos no aparecen en los datos de San Marcos ni en las taxonomías del repo.** La idea 5 se hizo
   porque el encargo la pedía; conviene confirmar con el prospecto que entra en Química y no solo en Biología.
2. **(a) y (b) no tienen juego ni Predice propios.** Si se quieren como ideas, hay que sacar otra o partir la unidad.
3. **El glosario está en el tope.** Quedan presentados en el texto, pero sin entrada: aldosa, cetosa, jabón, hélice α,
   lámina β, estructuras terciaria y cuaternaria, base nitrogenada, enlace fosfodiéster y hebra complementaria.
4. **La hélice se dibuja con 4 aminoácidos por vuelta** (la real tiene 3,6), para que el puente entre el aminoácido i
   y el i + 4 se vea vertical y se pueda contar. Los puentes de la lámina β son un esquema y no se preguntan.
5. **Los códigos de error nuevos de la práctica (QM-…) son hipótesis**: salen de los errores que la química hace
   esperables (contar 2 puentes en G–C, poner T en el ARN, restar de 100 sin partir entre dos), no de datos de alumnos.
6. El juego de la idea 5 no tiene arrastre en la figura; se maneja con el control.

## 6. Comprobación

Validador con `calidad: 2` simulada: 0 hallazgos. Ecuaciones a 390 px: todo cabe (72 pantallas, 217 renglones). Los
tres barridos (laboratorio, Juega y Mira) pasan en las siete pantallas, sin errores. Las dos ideas nuevas y la mesa se
jugaron de punta a punta en la app (390 px claro y oscuro, y 1280 px).
