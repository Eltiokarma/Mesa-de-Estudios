# Decisiones de las tandas B1 y B2, resueltas el 23 dic 2026

Gerson autorizó a las dos cuentas a seguir con la opción recomendada y anotarla (23 dic). Las listas «Decisiones tomadas» de `docs/tanda-b1/` y `docs/tanda-b2/` quedan firmes tal como las eligió cada constructor. Aquí van las que los auditores dejaron abiertas.

| Unidad | Pregunta | Se queda | Motivo |
|---|---|---|---|
| Funciones | Títulos nuevos de las ideas 2 y 6 | Los nuevos | Los de antes adelantaban la predicción |
| Funciones | El cable del Golden Gate | «Una forma muy parecida a una parábola» | Es lo que dicen las fuentes abiertas (`cierre-b1.md`) |
| Funciones | Un solo texto entre la Predice y «Ahora tú» de la idea 6 | Como están | Cambiar la Predice borraría respuestas guardadas y no aclara nada |
| Estadística | Distractores «vecino» y «punto medio» en cuartiles | Se quedan, con el convenio dicho en cada enunciado | Son errores reales |
| Estadística | Cuatro puntos en Juega y cinco en el resto (dispersión) | Como está | Igualarlos pide rehacer la misión y cambia casos guardados |
| Hidrocarburos | Título de la idea 4 en «En el mundo» | Ya habla de la gasolina regular y la premium | Es lo que se vende desde 2023 |
| Hidrocarburos | Título de la idea 3 | «El benceno y sus seis enlaces» | El anterior («…sus dobles repartidos») insinuaba la predicción |
| Exponenciales | Norma del pH | La peruana del agua | Fuente abierta y cercana al alumno |
| Combinatorio | El carmín marca «lo que junta varios órdenes» | Como está | Es un papel fijo en toda la unidad |
| Combinatorio | Las dos plantillas de probabilidad | Siguen «por rehacer» | Pertenecen a Probabilidades |
| Geometría analítica | Colores de la mesa 3D y de `elipse-libre` | Como están | Se rehacen con su mesa, no aquí |
| Geometría analítica | Hipérbola y ecuación de la tangente | Fuera | El catálogo no las pide en esta unidad |
| Funciones orgánicas | Color del localizador | Verde | El número se lee sin el color, y el violeta ya es del conteo |
| Funciones orgánicas | Glucosa y fructosa, y el nailon, en otras unidades | Se quedan aquí | Biomoléculas y Ambiente se rehacen ahora y usan otros casos |
| Física moderna | ¿Cuentan como otra Predice las de las ideas 1 y 5? | No | Misma pregunta, mismas opciones y misma respuesta: lo guardado sigue valiendo |
| Física moderna | Radiactividad y ondas de materia | Fuera por ahora | Piden una idea y una mesa propias |
| Todas | Dibujos de prueba en SVG | Entran marcados con `data-prueba` | Regla del 16 nov: Gerson decide después cuáles reemplaza |

## Casos guardados

Catorce «Juega» cambiaron de controles en cuatro unidades. Un caso guardado con los controles viejos dejaba de verse, o abría con otro valor. `JUEGOS_CAMBIADOS` (`nucleo/avance.js`) lo lleva al juego nuevo o, si este no lo puede mostrar igual, a una mesa libre del laboratorio que sí. Los valores de antes quedan en `valoresAntes` y la mesa, en `mesaAntes`. Lo comprueba `nucleo/juegos-cambiados.test.js` con todos los valores que daban los controles viejos. La auditoría (`rutinas/auditoria/casos-guardados-juegos.md`) corrigió la primera versión.

Siguen aproximados tres: la ronda de 3 o 5 amigos, la parábola con p = 2 y las palabras de 3 letras.

## Al integrar (23 dic)

- **«Juega» en celular de 360 px:** los que muestran su primer control sin bajar pasan de 169 a 137. Son 33 ideas de estas ocho unidades: la línea de la misión, que pide el método, empuja el control un poco más abajo. El dibujo sigue a la vista en 32 de las 33. En `main` ya pasaba lo mismo en 187 de las 216 ideas con `calidad: 2`. Se integra así; si se quiere recuperar, se arregla para todas a la vez en `app/`, no por unidad.
