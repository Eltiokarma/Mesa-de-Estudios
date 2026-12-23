# Propuesta de ideas: «Números reales e intervalos» (`algebra.numeros-reales`)

Etapa 18 · método delegado (`docs/metodo/unidad/etapa-delegada.md`) · 22 dic 2026. Sin conflicto crítico.

Base: la unidad de la ronda 2 (14 nov: cuatro ideas, `orden`, `intervalos`, `acotados`, `tabla-operacion`, sin ejemplos,
notación «(a, b)»), la investigación `docs/investigacion/etapas-17-20/algebra.numeros-reales.md` (ChatGPT, por verificar),
el temario (`docs/temario-completo.md` §2: unas 21 fichas del banco, más en «desigualdad de medias y cotas», «intervalos y
sus operaciones» y «desigualdades»), y San Marcos (`docs/datos/admision-unmsm.csv`: 2021, imagen de un intervalo por una
expresión racional; 2025-I, desigualdad de medias). Modelos: `docs/etapa17/propuesta-algebra.md` y la unidad
`algebra.inecuaciones` (calidad 2), que viene después en la rama y usa la misma notación.

## Qué cambia y por qué
- **Sale `tabla-operacion`** (operaciones binarias por tabla): la enseña entera, con calidad 2, la idea 6 de
  `razonamiento-matematico.diagramas-de-flujo` («Tabla, neutro e inverso»). Su mesa del laboratorio se queda, en «Más
  mesas del tema». El tema «Operaciones binarias y tablas» sale de la ficha del catálogo y entra «Dónde cae una
  expresión».
- **Sale la clasificación ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ** que propone la investigación (su idea 1): racionales e irracionales ya los
  enseña `aritmetica.numeros-racionales` (idea 4). Aquí basta una tarjeta de «Lee» que dice qué es un número real.
- **Sale el valor absoluto** (idea 5 de la investigación): es de `algebra.valor-absoluto-y-radicales`.
- **Entra «Dónde cae una expresión»** (si x ∈ [a; b], ¿dónde está kx + m, o 1/x?): es lo que pidió San Marcos 2021 y la
  reserva `re-02` ya lo mide.
- **La notación de intervalos se separa de sus operaciones**: primero se aprende a escribir un tramo (con ∞), después a
  cruzarlo con otro.

## Ideas (cinco)

| # | id | Título | Objeto (Lee) | Misión de Juega | Predice |
| --- | --- | --- | --- | --- | --- |
| 1 | `orden` (se conserva, Predice nueva) | Desigualdades | dos termómetros de Puno de madrugada, −8 °C y −3 °C | elegir un factor k que ponga k·a a la derecha de k·b | si a < b, ¿qué relación hay entre 5 − a y 5 − b? (5 − a > 5 − b) |
| 2 | `notacion` (nueva) | Intervalos | la ficha de un taller: cintas desde 12 cm hasta 16 cm | armar el intervalo de los x con −2 < x ≤ 3 | los x ≥ 4: ¿cómo se escriben? ([4; +∞⟩) |
| 3 | `intervalos` (se conserva con su Predice) | Unión, intersección y diferencia | dos letreros de talleres con sus edades | mover B hasta que A ∩ B sea un solo número | A = ⟨−1; 3], B = ⟨3; 5⟩: A ∩ B (∅) |
| 4 | `acotar` (nueva) | Dónde cae una expresión | la balanza del mercado: una bolsa de entre 2 y 3 kg | elegir k y m para que kx + m quede en ⟨−2; 2] con x ∈ [1; 3⟩ | x ∈ [2; 5]: ¿dónde está 1/x? ([1/5; 1/2]) |
| 5 | `acotados` (se conserva con su Predice) | Cotas, supremo y máximo | una cinta métrica: la tela de menos de 1 m | hacer que 3 sea la menor cota superior de S | ¿mayor elemento de ⟨0; 1⟩? (no tiene) |

**Aprendizaje** (una frase por idea):
1. Sumar o restar lo mismo y multiplicar por un positivo conservan el sentido; por un negativo, lo invierten; dos
   desigualdades del mismo sentido se suman, pero no se restan.
2. Un intervalo junta todos los reales entre dos extremos; [ mete el extremo, ⟨ lo deja fuera, y ∞ no es un número.
3. ∩ deja lo común, ∪ lo de alguno, A − B lo de A que no está en B y A′ lo que no está en A; cada extremo se decide aparte.
4. Si x está en un intervalo, kx + m va de un extremo transformado al otro; con k negativo o con 1/x, los extremos se dan
   vuelta con sus corchetes.
5. El supremo es la menor cota superior; es máximo solo si está en el conjunto, y entre dos reales siempre hay otro.

**Juega, sin delatar Predice:** el juego 1 solo multiplica (Predice combina −1 con sumar 5); el 2 arma tramos finitos (Predice
pide uno sin final); el 3 tiene B = [m; 5⟩ siempre cerrado a la izquierda (Predice lo abre en el 3 que A incluye); el 4
solo usa kx + m (Predice pide 1/x); el 5 muestra cotas, no máximos (la misión pide el supremo, no si hay máximo).

**Ahora tú y Así se resuelve** salen de los mismos tipos (semilla + 900), como en Inecuaciones:
1. `ordenar` (cuatro números con negativos y decimales) · `afin` (k·a + m frente a k·b + m) · `sumarDos` (examen:
   dónde está a + c o a − c si se sabe entre qué números están a y c).
2. `escribir` (condición → intervalo) · `rayo` (x > a, x ≤ b → con ∞) · `pertenece` (qué número está en un intervalo) ·
   `contar` (examen: enteros de un intervalo).
3. `interseccion` · `union` · `diferencia` · `complemento` (examen: A′ o (A ∩ B)′).
4. `afin-pos` · `afin-neg` · `inverso` (1/x) · `compuesto` (examen: c/(x + m)).
5. `maximo` · `supremo` · `entre` (un real estrictamente entre dos) · `cuatro` (examen: sup S + ínf S con S en dos
   tramos).

## Notación, letras y colores
- Intervalos como en Inecuaciones, Funciones e `inecuaciones-planteo`: ⟨a; b⟩ abierto, [a; b] cerrado, «;» entre
  extremos, ∞ siempre con ⟨ o ⟩, ∪, ∩, A − B, A′ (como `logica-y-conjuntos`), ∅, ℝ, ∈. La investigación propone ]a; b[
  (texto del Minedu); se descarta porque la app ya usa ⟨a; b⟩ en todas las unidades con calidad 2.
- Letras (`letras` de la unidad): a y b, los dos números que se comparan o los extremos; c y d, otro par que se compara;
  x, un número real cualquiera; k, el factor que multiplica; m, el número que se suma; A y B, dos intervalos; S, el
  conjunto cuyas cotas se buscan.
- Colores fijos (prueba propia): a y A naranja; b y B turquesa; x, el resultado de una operación de conjuntos, la
  expresión que se acota y lo que se pide (supremo, máximo) violeta; k, m, c y d en tinta. Ni carmín ni verde (antes, c
  carmín y el resultado verde).

## Práctica
Plantilla nueva `reales-practica` (formato predicciones, `TIPOS_POR_IDEA`, con tipos propios: orden `menor` · `signo` ·
`sumar` · `contar-suma`; notación `escribir` · `rayo` · `contar` · `suma-enteros`; intervalos `inter` · `union` · `dif` ·
`complemento`; acotar `afin` · `afin-neg` · `inverso` · `enteros`; acotados `maximo` · `supremo` · `entre` · `sup-inf`),
`casos.json` rehechos por otro camino, `papel.json` con `herramientas/papel-generador.js`. La escena vieja `numeros-reales`
y `inecuaciones-planteo` van a «Más mesas del tema» (`rehacer`); la escena se queda porque la usan `re-01` y `re-02`.

## Avance (`nucleo/avance.js`, bloque propio)
Se conservan `orden` (cambia su Predice), `intervalos` y `acotados` (conservan pregunta, correcta e ids de opción; solo
cambia la notación del texto), sale `tabla-operacion` y entran `notacion` y `acotar`. Va un bloque propio en
`REHECHAS_E6`: `{ u: 'algebra.numeros-reales', p: 'prediccionNRE', e: 'estudiadaNRE', cambian: ['orden'], antes:
['orden', 'intervalos', 'acotados', 'tabla-operacion'] }` con su prueba (`prediccionNR` ya es de Números racionales).

## Decisiones tomadas (Gerson revisa después)
1. **Sale la idea de operaciones binarias** (la tiene RM con calidad 2). Descartada: dejarla y repetir la Predice del
   neutro de Diagramas de flujo.
2. **No se enseña la clasificación de los números** como idea (la tiene Aritmética); una tarjeta de «Lee» la recuerda.
   Descartada: la idea 1 de la investigación (√49 como natural), que repetía Números racionales.
3. **Idea nueva «Dónde cae una expresión»** con 1/x en la Predice. Descartada: desigualdad de medias (MA ≥ MG) como
   sexta idea; queda como ejemplo de nivel 3 si cabe, porque necesita (√a − √b)² ≥ 0 y la unidad no da raíces.
4. **La idea 1 conserva su id y cambia su Predice** (de «a − 5 frente a b − 5», que no pedía nada nuevo, a «5 − a frente
   a 5 − b»). Se solapa con la idea 1 de Inecuaciones (dividir entre un negativo); Inecuaciones viene después y pide esta
   unidad, así que allí queda como repaso. Descartado: sacar el orden de esta unidad (el tema «Desigualdades» es suyo).
5. **Notación ⟨a; b⟩** de la app, no ]a; b[ del texto del Minedu que cita la investigación.
6. **Sin «En el mundo»** en esta pasada: los hechos que se probaron (magnitud de las estrellas, pH, tolerancias de la
   moneda) son de otro curso o ya están en la app, y la red no permitió verificar uno nuevo en su fuente. Queda para el
   cierre.
