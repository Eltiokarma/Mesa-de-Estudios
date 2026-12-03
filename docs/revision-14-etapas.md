# Revisión de las 14 etapas: índice

3 dic 2026. Índice para la pausa de revisión que pidió Gerson (`docs/pendientes.md`, «Estado al 3 dic»): las 98 unidades con `calidad: 2`, ordenadas por etapa y por curso, con sus informes, las decisiones que tomó la sesión y que Gerson revisa después, los problemas que se repiten entre unidades y los pendientes de la app. Aquí no hay contenido nuevo: cada línea apunta al archivo donde está lo escrito.

## 1. Cómo usar el índice

**Qué mirar primero.** Conviene empezar por la sección 4, que junta los temas que se repiten entre unidades y es la materia prima del aprendizaje para las etapas que faltan. Después, la sección 3, con las decisiones que tomó la sesión por su cuenta. La tabla de la sección 2 sirve para ir a una unidad concreta, y la sección 5 junta lo que hay que arreglar en la app y no en una unidad.

**Qué cambió de etapa a etapa.** En las etapas 1 a 4, Gerson aprobó cada propuesta en la mesa de revisión antes de escribir. Desde la etapa 5 (19 nov), Gerson delegó el criterio: cada propuesta termina en «Decisiones tomadas (Gerson revisa después)» y nada esperó su visto bueno. Desde la etapa 6, una unidad entera la escribe un agente y la cierran un auditor y lectores en frío; desde la etapa 9 entra el redactor, y desde la 10 el método delegado completo (`docs/metodo/unidad/`). Las lecciones que ya se sacaron están en `docs/metodo/unidad/lecciones-e10-e11.md`, y conviene leerlas antes de la sección 4 para no repetir hallazgos ya convertidos en regla.

**Cómo ver una unidad en la app.**

```bash
npm run dev
```

La teoría de una unidad se abre en `http://localhost:4173/app/#/unidad/<id>/teoria/<id-de-idea>`; los ejemplos, en `…/teoria/ejemplos`, y el glosario y el laboratorio, en `…/teoria/glosario` y `…/teoria/laboratorio`. Para leer el texto sin abrir el navegador: `node herramientas/mapa-unidad.js <unidad> --texto` (o `--ejemplo <n>`).

**Cómo regenerar las capturas.** Las capturas que usaron las sesiones estaban en un directorio temporal que ya no existe, así que hay que sacarlas de nuevo. Con el servidor local encendido:

```bash
# lo que vio el lector en frío: momentos en página entera y tarjetas 3, 8 y 14 de cada idea
node herramientas/capturas-teoria.js <unidad> <carpeta> momentos,ejemplos --entera --lector
# todo (momentos, ejemplos, glosario, laboratorio), también en tema oscuro y en pantalla ancha
node herramientas/capturas-teoria.js <unidad> <carpeta> --oscuro --ancha
```

Por defecto la herramienta captura a 390 × 844. Antes de empezar comprueba que el catálogo responde, y para si una pantalla muestra «No se pudo cargar el catálogo». En la etapa 9 se anotó que 20 s de espera no alcanzan para las tarjetas de Ejemplos con la máquina cargada (`docs/etapa9/decisiones.md:78`): si faltan tarjetas, se vuelve a correr.

**Cómo leer las tablas.** «Auditor» es `rutinas/auditoria/<id>.md` y «Lector en frío» es `rutinas/frio/<id>.md`; las 98 unidades tienen los dos informes. «Propuesta» es la propuesta de la etapa: una por curso, así que las unidades que nacieron al partir otra comparten la de su curso. Los «Estado al…» de las etapas 1 a 9 están en `docs/pendientes-archivo.md` (líneas 7 a 304); los de las etapas 10 a 13 no se archivaron allí, y la 14 está en `docs/pendientes.md`.

## 2. Unidades por etapa

98 unidades, todas ubicadas: la etapa sale del encabezado de su auditoría (que cita `docs/etapaN/`), de las tablas de `docs/etapaN/decisiones.md` (etapas 5 a 9) y del título de cada `propuesta-*.md` (etapas 10 a 14). Ninguna quedó sin confirmar. Un caso dudoso: `fisica.gravitacion` la escribió Codex junto con la etapa 9 y figura en su tabla (`docs/etapa9/decisiones.md:31`, «Codex, Etapa 10»), pero su propuesta y su auditoría son de la etapa 10, y ahí va.

### Etapa 1 (2)

| Curso | Unidad | id | Auditor | Lector en frío | Propuesta |
| --- | --- | --- | --- | --- | --- |
| Física | Magnitudes y unidades | `fisica.magnitudes-y-vectores` | [auditoría](../rutinas/auditoria/fisica.magnitudes-y-vectores.md) | [frío](../rutinas/frio/fisica.magnitudes-y-vectores.md) | [molde](molde-unidad.md) |
| Física | Vectores | `fisica.vectores` | [auditoría](../rutinas/auditoria/fisica.vectores.md) | [frío](../rutinas/frio/fisica.vectores.md) | [molde](molde-unidad.md) |

### Etapa 2 (3)

| Curso | Unidad | id | Auditor | Lector en frío | Propuesta |
| --- | --- | --- | --- | --- | --- |
| Química | Materia y energía | `quimica.materia-y-energia` | [auditoría](../rutinas/auditoria/quimica.materia-y-energia.md) | [frío](../rutinas/frio/quimica.materia-y-energia.md) | [propuesta-quimica](etapa2/propuesta-quimica.md) |
| Trigonometría | Razones trigonométricas de ángulos agudos | `trigonometria.razones-trigonometricas-agudas` | [auditoría](../rutinas/auditoria/trigonometria.razones-trigonometricas-agudas.md) | [frío](../rutinas/frio/trigonometria.razones-trigonometricas-agudas.md) | [propuesta-trigonometria](etapa2/propuesta-trigonometria.md) |
| Razonamiento verbal | Tema central e idea principal | `razonamiento-verbal.tema-e-idea-principal` | [auditoría](../rutinas/auditoria/razonamiento-verbal.tema-e-idea-principal.md) | [frío](../rutinas/frio/razonamiento-verbal.tema-e-idea-principal.md) | [propuesta-verbal](etapa2/propuesta-verbal.md) |

### Etapa 3 (5)

| Curso | Unidad | id | Auditor | Lector en frío | Propuesta |
| --- | --- | --- | --- | --- | --- |
| Aritmética | Sistemas de numeración | `aritmetica.numeracion` | [auditoría](../rutinas/auditoria/aritmetica.numeracion.md) | [frío](../rutinas/frio/aritmetica.numeracion.md) | [propuesta-aritmetica](etapa3/propuesta-aritmetica.md) |
| Álgebra | Exponentes y radicales | `algebra.exponentes-y-productos-notables` | [auditoría](../rutinas/auditoria/algebra.exponentes-y-productos-notables.md) | [frío](../rutinas/frio/algebra.exponentes-y-productos-notables.md) | [propuesta-algebra-exponentes](etapa3/propuesta-algebra-exponentes.md) |
| Álgebra | Productos notables | `algebra.productos-notables` | [auditoría](../rutinas/auditoria/algebra.productos-notables.md) | [frío](../rutinas/frio/algebra.productos-notables.md) | [propuesta-algebra-exponentes](etapa3/propuesta-algebra-exponentes.md) |
| Geometría | Segmentos y ángulos | `geometria.segmentos-y-angulos` | [auditoría](../rutinas/auditoria/geometria.segmentos-y-angulos.md) | [frío](../rutinas/frio/geometria.segmentos-y-angulos.md) | [propuesta-geometria](etapa3/propuesta-geometria.md) |
| Razonamiento matemático | Razonamiento deductivo y parentesco | `razonamiento-matematico.razonamiento-deductivo` | [auditoría](../rutinas/auditoria/razonamiento-matematico.razonamiento-deductivo.md) | [frío](../rutinas/frio/razonamiento-matematico.razonamiento-deductivo.md) | [propuesta-razonamiento-matematico](etapa3/propuesta-razonamiento-matematico.md) |

### Etapa 4 (5)

| Curso | Unidad | id | Auditor | Lector en frío | Propuesta |
| --- | --- | --- | --- | --- | --- |
| Física | Movimiento rectilíneo uniforme | `fisica.movimiento-rectilineo` | [auditoría](../rutinas/auditoria/fisica.movimiento-rectilineo.md) | [frío](../rutinas/frio/fisica.movimiento-rectilineo.md) | [propuesta-fisica](etapa4/propuesta-fisica.md) |
| Física | MRUV y caída libre | `fisica.mruv-y-caida-libre` | [auditoría](../rutinas/auditoria/fisica.mruv-y-caida-libre.md) | [frío](../rutinas/frio/fisica.mruv-y-caida-libre.md) | [propuesta-fisica](etapa4/propuesta-fisica.md) |
| Química | Estructura atómica | `quimica.estructura-atomica` | [auditoría](../rutinas/auditoria/quimica.estructura-atomica.md) | [frío](../rutinas/frio/quimica.estructura-atomica.md) | [propuesta-quimica](etapa4/propuesta-quimica.md) |
| Aritmética | Las cuatro operaciones | `aritmetica.cuatro-operaciones` | [auditoría](../rutinas/auditoria/aritmetica.cuatro-operaciones.md) | [frío](../rutinas/frio/aritmetica.cuatro-operaciones.md) | [propuesta-aritmetica](etapa4/propuesta-aritmetica.md) |
| Geometría | Triángulos y líneas notables | `geometria.triangulos` | [auditoría](../rutinas/auditoria/geometria.triangulos.md) | [frío](../rutinas/frio/geometria.triangulos.md) | [propuesta-geometria](etapa4/propuesta-geometria.md) |

### Etapa 5 (10)

| Curso | Unidad | id | Auditor | Lector en frío | Propuesta |
| --- | --- | --- | --- | --- | --- |
| Física | Movimiento circular | `fisica.movimiento-circular` | [auditoría](../rutinas/auditoria/fisica.movimiento-circular.md) | [frío](../rutinas/frio/fisica.movimiento-circular.md) | [propuesta-fisica](etapa5/propuesta-fisica.md) |
| Física | Movimiento parabólico | `fisica.movimiento-parabolico-y-circular` | [auditoría](../rutinas/auditoria/fisica.movimiento-parabolico-y-circular.md) | [frío](../rutinas/frio/fisica.movimiento-parabolico-y-circular.md) | [propuesta-fisica](etapa5/propuesta-fisica.md) |
| Química | Propiedades periódicas | `quimica.propiedades-periodicas` | [auditoría](../rutinas/auditoria/quimica.propiedades-periodicas.md) | [frío](../rutinas/frio/quimica.propiedades-periodicas.md) | [propuesta-quimica](etapa5/propuesta-quimica.md) |
| Química | Tabla periódica | `quimica.tabla-periodica` | [auditoría](../rutinas/auditoria/quimica.tabla-periodica.md) | [frío](../rutinas/frio/quimica.tabla-periodica.md) | [propuesta-quimica](etapa5/propuesta-quimica.md) |
| Aritmética | Divisibilidad | `aritmetica.divisibilidad` | [auditoría](../rutinas/auditoria/aritmetica.divisibilidad.md) | [frío](../rutinas/frio/aritmetica.divisibilidad.md) | [propuesta-aritmetica](etapa5/propuesta-aritmetica.md) |
| Álgebra | Polinomios | `algebra.polinomios` | [auditoría](../rutinas/auditoria/algebra.polinomios.md) | [frío](../rutinas/frio/algebra.polinomios.md) | [propuesta-algebra](etapa5/propuesta-algebra.md) |
| Geometría | Congruencia de triángulos | `geometria.congruencia` | [auditoría](../rutinas/auditoria/geometria.congruencia.md) | [frío](../rutinas/frio/geometria.congruencia.md) | [propuesta-geometria](etapa5/propuesta-geometria.md) |
| Trigonometría | Ángulo trigonométrico y sistemas de medida | `trigonometria.angulo-trigonometrico` | [auditoría](../rutinas/auditoria/trigonometria.angulo-trigonometrico.md) | [frío](../rutinas/frio/trigonometria.angulo-trigonometrico.md) | [propuesta-trigonometria](etapa5/propuesta-trigonometria.md) |
| Razonamiento matemático | Ordenamiento de información | `razonamiento-matematico.ordenamiento-de-informacion` | [auditoría](../rutinas/auditoria/razonamiento-matematico.ordenamiento-de-informacion.md) | [frío](../rutinas/frio/razonamiento-matematico.ordenamiento-de-informacion.md) | [propuesta-razonamiento-matematico](etapa5/propuesta-razonamiento-matematico.md) |
| Razonamiento verbal | Definiciones | `razonamiento-verbal.definiciones` | [auditoría](../rutinas/auditoria/razonamiento-verbal.definiciones.md) | [frío](../rutinas/frio/razonamiento-verbal.definiciones.md) | [propuesta-verbal](etapa5/propuesta-verbal.md) |

### Etapa 6 (9)

| Curso | Unidad | id | Auditor | Lector en frío | Propuesta |
| --- | --- | --- | --- | --- | --- |
| Física | Estática: equilibrio y torque | `fisica.estatica` | [auditoría](../rutinas/auditoria/fisica.estatica.md) | [frío](../rutinas/frio/fisica.estatica.md) | [propuesta-fisica](etapa6/propuesta-fisica.md) |
| Química | Enlace químico | `quimica.enlace-quimico` | [auditoría](../rutinas/auditoria/quimica.enlace-quimico.md) | [frío](../rutinas/frio/quimica.enlace-quimico.md) | [propuesta-quimica](etapa6/propuesta-quimica.md) |
| Química | Geometría molecular y fuerzas intermoleculares | `quimica.geometria-molecular` | [auditoría](../rutinas/auditoria/quimica.geometria-molecular.md) | [frío](../rutinas/frio/quimica.geometria-molecular.md) | [propuesta-quimica](etapa6/propuesta-quimica.md) |
| Aritmética | Números primos y divisores | `aritmetica.numeros-primos-y-divisores` | [auditoría](../rutinas/auditoria/aritmetica.numeros-primos-y-divisores.md) | [frío](../rutinas/frio/aritmetica.numeros-primos-y-divisores.md) | [propuesta-aritmetica](etapa6/propuesta-aritmetica.md) |
| Álgebra | División de polinomios y cocientes notables | `algebra.division-de-polinomios` | [auditoría](../rutinas/auditoria/algebra.division-de-polinomios.md) | [frío](../rutinas/frio/algebra.division-de-polinomios.md) | [propuesta-algebra](etapa6/propuesta-algebra.md) |
| Geometría | Polígonos y cuadriláteros | `geometria.poligonos-y-cuadrilateros` | [auditoría](../rutinas/auditoria/geometria.poligonos-y-cuadrilateros.md) | [frío](../rutinas/frio/geometria.poligonos-y-cuadrilateros.md) | [propuesta-geometria](etapa6/propuesta-geometria.md) |
| Trigonometría | Longitud de arco y sector circular | `trigonometria.longitud-de-arco-y-sector` | [auditoría](../rutinas/auditoria/trigonometria.longitud-de-arco-y-sector.md) | [frío](../rutinas/frio/trigonometria.longitud-de-arco-y-sector.md) | [propuesta-trigonometria](etapa6/propuesta-trigonometria.md) |
| Razonamiento matemático | Verdades y mentiras | `razonamiento-matematico.verdades-y-mentiras` | [auditoría](../rutinas/auditoria/razonamiento-matematico.verdades-y-mentiras.md) | [frío](../rutinas/frio/razonamiento-matematico.verdades-y-mentiras.md) | [propuesta-razonamiento-matematico](etapa6/propuesta-razonamiento-matematico.md) |
| Razonamiento verbal | Analogías | `razonamiento-verbal.analogias` | [auditoría](../rutinas/auditoria/razonamiento-verbal.analogias.md) | [frío](../rutinas/frio/razonamiento-verbal.analogias.md) | [propuesta-verbal](etapa6/propuesta-verbal.md) |

### Etapa 7 (8)

| Curso | Unidad | id | Auditor | Lector en frío | Propuesta |
| --- | --- | --- | --- | --- | --- |
| Física | Dinámica | `fisica.dinamica` | [auditoría](../rutinas/auditoria/fisica.dinamica.md) | [frío](../rutinas/frio/fisica.dinamica.md) | [propuesta-fisica](etapa7/propuesta-fisica.md) |
| Química | Nomenclatura inorgánica | `quimica.nomenclatura-inorganica` | [auditoría](../rutinas/auditoria/quimica.nomenclatura-inorganica.md) | [frío](../rutinas/frio/quimica.nomenclatura-inorganica.md) | [propuesta-quimica](etapa7/propuesta-quimica.md) |
| Aritmética | MCD y MCM | `aritmetica.mcd-y-mcm` | [auditoría](../rutinas/auditoria/aritmetica.mcd-y-mcm.md) | [frío](../rutinas/frio/aritmetica.mcd-y-mcm.md) | [propuesta-aritmetica](etapa7/propuesta-aritmetica.md) |
| Álgebra | Factorización | `algebra.factorizacion` | [auditoría](../rutinas/auditoria/algebra.factorizacion.md) | [frío](../rutinas/frio/algebra.factorizacion.md) | [propuesta-algebra](etapa7/propuesta-algebra.md) |
| Geometría | Circunferencia y ángulos en ella | `geometria.circunferencia` | [auditoría](../rutinas/auditoria/geometria.circunferencia.md) | [frío](../rutinas/frio/geometria.circunferencia.md) | [propuesta-geometria](etapa7/propuesta-geometria.md) |
| Trigonometría | Resolución de triángulos rectángulos | `trigonometria.triangulos-rectangulos` | [auditoría](../rutinas/auditoria/trigonometria.triangulos-rectangulos.md) | [frío](../rutinas/frio/trigonometria.triangulos-rectangulos.md) | [propuesta-trigonometria](etapa7/propuesta-trigonometria.md) |
| Razonamiento matemático | Certezas | `razonamiento-matematico.certezas` | [auditoría](../rutinas/auditoria/razonamiento-matematico.certezas.md) | [frío](../rutinas/frio/razonamiento-matematico.certezas.md) | [propuesta-razonamiento-matematico](etapa7/propuesta-razonamiento-matematico.md) |
| Razonamiento verbal | Precisión léxica y sentido contextual | `razonamiento-verbal.sentido-contextual` | [auditoría](../rutinas/auditoria/razonamiento-verbal.sentido-contextual.md) | [frío](../rutinas/frio/razonamiento-verbal.sentido-contextual.md) | [propuesta-verbal](etapa7/propuesta-verbal.md) |

### Etapa 8 (8)

| Curso | Unidad | id | Auditor | Lector en frío | Propuesta |
| --- | --- | --- | --- | --- | --- |
| Física | Trabajo, energía y potencia | `fisica.trabajo-y-energia` | [auditoría](../rutinas/auditoria/fisica.trabajo-y-energia.md) | [frío](../rutinas/frio/fisica.trabajo-y-energia.md) | [propuesta-fisica](etapa8/propuesta-fisica.md) |
| Química | Mol, masa molar y composición | `quimica.mol-y-composicion` | [auditoría](../rutinas/auditoria/quimica.mol-y-composicion.md) | [frío](../rutinas/frio/quimica.mol-y-composicion.md) | [propuesta-quimica](etapa8/propuesta-quimica.md) |
| Aritmética | Números racionales, fracciones y decimales | `aritmetica.numeros-racionales` | [auditoría](../rutinas/auditoria/aritmetica.numeros-racionales.md) | [frío](../rutinas/frio/aritmetica.numeros-racionales.md) | [propuesta-aritmetica](etapa8/propuesta-aritmetica.md) |
| Álgebra | Ecuaciones polinomiales | `algebra.ecuaciones-polinomiales` | [auditoría](../rutinas/auditoria/algebra.ecuaciones-polinomiales.md) | [frío](../rutinas/frio/algebra.ecuaciones-polinomiales.md) | [propuesta-algebra](etapa8/propuesta-algebra.md) |
| Geometría | Proporcionalidad y semejanza | `geometria.proporcionalidad-y-semejanza` | [auditoría](../rutinas/auditoria/geometria.proporcionalidad-y-semejanza.md) | [frío](../rutinas/frio/geometria.proporcionalidad-y-semejanza.md) | [propuesta-geometria](etapa8/propuesta-geometria.md) |
| Trigonometría | Ángulos en posición normal | `trigonometria.angulos-en-posicion-normal` | [auditoría](../rutinas/auditoria/trigonometria.angulos-en-posicion-normal.md) | [frío](../rutinas/frio/trigonometria.angulos-en-posicion-normal.md) | [propuesta-trigonometria](etapa8/propuesta-trigonometria.md) |
| Razonamiento matemático | Razonamiento inductivo | `razonamiento-matematico.razonamiento-inductivo` | [auditoría](../rutinas/auditoria/razonamiento-matematico.razonamiento-inductivo.md) | [frío](../rutinas/frio/razonamiento-matematico.razonamiento-inductivo.md) | [propuesta-razonamiento-matematico](etapa8/propuesta-razonamiento-matematico.md) |
| Razonamiento verbal | Conectores lógico-textuales | `razonamiento-verbal.conectores` | [auditoría](../rutinas/auditoria/razonamiento-verbal.conectores.md) | [frío](../rutinas/frio/razonamiento-verbal.conectores.md) | [propuesta-verbal](etapa8/propuesta-verbal.md) |

### Etapa 9 (8)

| Curso | Unidad | id | Auditor | Lector en frío | Propuesta |
| --- | --- | --- | --- | --- | --- |
| Física | Impulso, cantidad de movimiento y choques | `fisica.impulso-y-choques` | [auditoría](../rutinas/auditoria/fisica.impulso-y-choques.md) | [frío](../rutinas/frio/fisica.impulso-y-choques.md) | [propuesta-fisica](etapa9/propuesta-fisica.md) |
| Química | Reacciones químicas y balance | `quimica.reacciones-y-balance` | [auditoría](../rutinas/auditoria/quimica.reacciones-y-balance.md) | [frío](../rutinas/frio/quimica.reacciones-y-balance.md) | [propuesta-quimica](etapa9/propuesta-quimica.md) |
| Aritmética | Potenciación y radicación | `aritmetica.potenciacion-y-radicacion` | [auditoría](../rutinas/auditoria/aritmetica.potenciacion-y-radicacion.md) | [frío](../rutinas/frio/aritmetica.potenciacion-y-radicacion.md) | [propuesta-aritmetica](etapa9/propuesta-aritmetica.md) |
| Álgebra | Binomio de Newton | `algebra.binomio-de-newton` | [auditoría](../rutinas/auditoria/algebra.binomio-de-newton.md) | [frío](../rutinas/frio/algebra.binomio-de-newton.md) | [propuesta-algebra](etapa9/propuesta-algebra.md) |
| Geometría | Puntos notables del triángulo | `geometria.puntos-notables` | [auditoría](../rutinas/auditoria/geometria.puntos-notables.md) | [frío](../rutinas/frio/geometria.puntos-notables.md) | [propuesta-geometria](etapa9/propuesta-geometria.md) |
| Trigonometría | Reducción al primer cuadrante | `trigonometria.reduccion-al-primer-cuadrante` | [auditoría](../rutinas/auditoria/trigonometria.reduccion-al-primer-cuadrante.md) | [frío](../rutinas/frio/trigonometria.reduccion-al-primer-cuadrante.md) | [propuesta-trigonometria](etapa9/propuesta-trigonometria.md) |
| Razonamiento matemático | Arreglos numéricos y cuadrados mágicos | `razonamiento-matematico.arreglos-numericos` | [auditoría](../rutinas/auditoria/razonamiento-matematico.arreglos-numericos.md) | [frío](../rutinas/frio/razonamiento-matematico.arreglos-numericos.md) | [propuesta-razonamiento-matematico](etapa9/propuesta-razonamiento-matematico.md) |
| Razonamiento verbal | Cohesión y coherencia textual | `razonamiento-verbal.cohesion-y-coherencia` | [auditoría](../rutinas/auditoria/razonamiento-verbal.cohesion-y-coherencia.md) | [frío](../rutinas/frio/razonamiento-verbal.cohesion-y-coherencia.md) | [propuesta-verbal](etapa9/propuesta-verbal.md) |

### Etapa 10 (8)

| Curso | Unidad | id | Auditor | Lector en frío | Propuesta |
| --- | --- | --- | --- | --- | --- |
| Física | Gravitación universal | `fisica.gravitacion` | [auditoría](../rutinas/auditoria/fisica.gravitacion.md) | [frío](../rutinas/frio/fisica.gravitacion.md) | [propuesta-fisica](etapa10/propuesta-fisica.md) |
| Química | Estequiometría | `quimica.estequiometria` | [auditoría](../rutinas/auditoria/quimica.estequiometria.md) | [frío](../rutinas/frio/quimica.estequiometria.md) | [propuesta-quimica](etapa10/propuesta-quimica.md) |
| Aritmética | Sucesiones y series numéricas | `aritmetica.sucesiones-y-series` | [auditoría](../rutinas/auditoria/aritmetica.sucesiones-y-series.md) | [frío](../rutinas/frio/aritmetica.sucesiones-y-series.md) | [propuesta-aritmetica](etapa10/propuesta-aritmetica.md) |
| Álgebra | Ecuaciones de primer y segundo grado | `algebra.ecuaciones-lineales-y-cuadraticas` | [auditoría](../rutinas/auditoria/algebra.ecuaciones-lineales-y-cuadraticas.md) | [frío](../rutinas/frio/algebra.ecuaciones-lineales-y-cuadraticas.md) | [propuesta-algebra](etapa10/propuesta-algebra.md) |
| Geometría | Relaciones métricas | `geometria.relaciones-metricas` | [auditoría](../rutinas/auditoria/geometria.relaciones-metricas.md) | [frío](../rutinas/frio/geometria.relaciones-metricas.md) | [propuesta-geometria](etapa10/propuesta-geometria.md) |
| Trigonometría | Circunferencia trigonométrica | `trigonometria.circunferencia-trigonometrica` | [auditoría](../rutinas/auditoria/trigonometria.circunferencia-trigonometrica.md) | [frío](../rutinas/frio/trigonometria.circunferencia-trigonometrica.md) | [propuesta-trigonometria](etapa10/propuesta-trigonometria.md) |
| Razonamiento matemático | Planteo de ecuaciones | `razonamiento-matematico.planteo-de-ecuaciones` | [auditoría](../rutinas/auditoria/razonamiento-matematico.planteo-de-ecuaciones.md) | [frío](../rutinas/frio/razonamiento-matematico.planteo-de-ecuaciones.md) | [propuesta-razonamiento-matematico](etapa10/propuesta-razonamiento-matematico.md) |
| Razonamiento verbal | Plan de redacción | `razonamiento-verbal.plan-de-redaccion` | [auditoría](../rutinas/auditoria/razonamiento-verbal.plan-de-redaccion.md) | [frío](../rutinas/frio/razonamiento-verbal.plan-de-redaccion.md) | [propuesta-verbal](etapa10/propuesta-verbal.md) |

### Etapa 11 (8)

| Curso | Unidad | id | Auditor | Lector en frío | Propuesta |
| --- | --- | --- | --- | --- | --- |
| Física | Movimiento armónico simple | `fisica.oscilaciones` | [auditoría](../rutinas/auditoria/fisica.oscilaciones.md) | [frío](../rutinas/frio/fisica.oscilaciones.md) | [propuesta-fisica](etapa11/propuesta-fisica.md) |
| Química | Estado gaseoso | `quimica.gases` | [auditoría](../rutinas/auditoria/quimica.gases.md) | [frío](../rutinas/frio/quimica.gases.md) | [propuesta-quimica](etapa11/propuesta-quimica.md) |
| Aritmética | Problemas de razonamiento numérico | `aritmetica.razonamiento-numerico` | [auditoría](../rutinas/auditoria/aritmetica.razonamiento-numerico.md) | [frío](../rutinas/frio/aritmetica.razonamiento-numerico.md) | [propuesta-aritmetica](etapa11/propuesta-aritmetica.md) |
| Álgebra | Inecuaciones | `algebra.inecuaciones` | [auditoría](../rutinas/auditoria/algebra.inecuaciones.md) | [frío](../rutinas/frio/algebra.inecuaciones.md) | [propuesta-algebra](etapa11/propuesta-algebra.md) |
| Geometría | Polígonos regulares | `geometria.poligonos-regulares` | [auditoría](../rutinas/auditoria/geometria.poligonos-regulares.md) | [frío](../rutinas/frio/geometria.poligonos-regulares.md) | [propuesta-geometria](etapa11/propuesta-geometria.md) |
| Trigonometría | Funciones trigonométricas | `trigonometria.funciones-trigonometricas` | [auditoría](../rutinas/auditoria/trigonometria.funciones-trigonometricas.md) | [frío](../rutinas/frio/trigonometria.funciones-trigonometricas.md) | [propuesta-trigonometria](etapa11/propuesta-trigonometria.md) |
| Razonamiento matemático | Máximos y mínimos | `razonamiento-matematico.maximos-y-minimos` | [auditoría](../rutinas/auditoria/razonamiento-matematico.maximos-y-minimos.md) | [frío](../rutinas/frio/razonamiento-matematico.maximos-y-minimos.md) | [propuesta-razonamiento-matematico](etapa11/propuesta-razonamiento-matematico.md) |
| Razonamiento verbal | Eliminación de oraciones | `razonamiento-verbal.eliminacion-de-oraciones` | [auditoría](../rutinas/auditoria/razonamiento-verbal.eliminacion-de-oraciones.md) | [frío](../rutinas/frio/razonamiento-verbal.eliminacion-de-oraciones.md) | [propuesta-verbal](etapa11/propuesta-verbal.md) |

### Etapa 12 (8)

| Curso | Unidad | id | Auditor | Lector en frío | Propuesta |
| --- | --- | --- | --- | --- | --- |
| Física | Fluidos | `fisica.fluidos` | [auditoría](../rutinas/auditoria/fisica.fluidos.md) | [frío](../rutinas/frio/fisica.fluidos.md) | [propuesta-fisica](etapa12/propuesta-fisica.md) |
| Química | Líquidos, sólidos y cambios de estado | `quimica.liquidos-y-solidos` | [auditoría](../rutinas/auditoria/quimica.liquidos-y-solidos.md) | [frío](../rutinas/frio/quimica.liquidos-y-solidos.md) | [propuesta-quimica](etapa12/propuesta-quimica.md) |
| Aritmética | Razones y proporciones | `aritmetica.razones-y-proporciones` | [auditoría](../rutinas/auditoria/aritmetica.razones-y-proporciones.md) | [frío](../rutinas/frio/aritmetica.razones-y-proporciones.md) | [propuesta-aritmetica](etapa12/propuesta-aritmetica.md) |
| Álgebra | Valor absoluto y ecuaciones con radicales | `algebra.valor-absoluto-y-radicales` | [auditoría](../rutinas/auditoria/algebra.valor-absoluto-y-radicales.md) | [frío](../rutinas/frio/algebra.valor-absoluto-y-radicales.md) | [propuesta-algebra](etapa12/propuesta-algebra.md) |
| Geometría | Áreas de regiones triangulares y cuadrangulares | `geometria.areas-poligonales` | [auditoría](../rutinas/auditoria/geometria.areas-poligonales.md) | [frío](../rutinas/frio/geometria.areas-poligonales.md) | [propuesta-geometria](etapa12/propuesta-geometria.md) |
| Trigonometría | Funciones trigonométricas inversas | `trigonometria.funciones-trigonometricas-inversas` | [auditoría](../rutinas/auditoria/trigonometria.funciones-trigonometricas-inversas.md) | [frío](../rutinas/frio/trigonometria.funciones-trigonometricas-inversas.md) | [propuesta-trigonometria](etapa12/propuesta-trigonometria.md) |
| Razonamiento matemático | Cortes, pesadas y balanzas | `razonamiento-matematico.cortes-y-pesadas` | [auditoría](../rutinas/auditoria/razonamiento-matematico.cortes-y-pesadas.md) | [frío](../rutinas/frio/razonamiento-matematico.cortes-y-pesadas.md) | [propuesta-razonamiento-matematico](etapa12/propuesta-razonamiento-matematico.md) |
| Razonamiento verbal | El texto y sus tipos | `razonamiento-verbal.tipologia-textual` | [auditoría](../rutinas/auditoria/razonamiento-verbal.tipologia-textual.md) | [frío](../rutinas/frio/razonamiento-verbal.tipologia-textual.md) | [propuesta-verbal](etapa12/propuesta-verbal.md) |

### Etapa 13 (8)

| Curso | Unidad | id | Auditor | Lector en frío | Propuesta |
| --- | --- | --- | --- | --- | --- |
| Física | Temperatura y calor | `fisica.temperatura-y-calor` | [auditoría](../rutinas/auditoria/fisica.temperatura-y-calor.md) | [frío](../rutinas/frio/fisica.temperatura-y-calor.md) | [propuesta-fisica](etapa13/propuesta-fisica.md) |
| Química | Soluciones y coloides | `quimica.soluciones` | [auditoría](../rutinas/auditoria/quimica.soluciones.md) | [frío](../rutinas/frio/quimica.soluciones.md) | [propuesta-quimica](etapa13/propuesta-quimica.md) |
| Aritmética | Magnitudes proporcionales y reparto | `aritmetica.magnitudes-proporcionales` | [auditoría](../rutinas/auditoria/aritmetica.magnitudes-proporcionales.md) | [frío](../rutinas/frio/aritmetica.magnitudes-proporcionales.md) | [propuesta-aritmetica](etapa13/propuesta-aritmetica.md) |
| Álgebra | Sistemas de ecuaciones | `algebra.sistemas-de-ecuaciones` | [auditoría](../rutinas/auditoria/algebra.sistemas-de-ecuaciones.md) | [frío](../rutinas/frio/algebra.sistemas-de-ecuaciones.md) | [propuesta-algebra](etapa13/propuesta-algebra.md) |
| Geometría | Longitud de la circunferencia y áreas circulares | `geometria.longitud-y-areas-circulares` | [auditoría](../rutinas/auditoria/geometria.longitud-y-areas-circulares.md) | [frío](../rutinas/frio/geometria.longitud-y-areas-circulares.md) | [propuesta-geometria](etapa13/propuesta-geometria.md) |
| Trigonometría | Ecuaciones trigonométricas | `trigonometria.ecuaciones-trigonometricas` | [auditoría](../rutinas/auditoria/trigonometria.ecuaciones-trigonometricas.md) | [frío](../rutinas/frio/trigonometria.ecuaciones-trigonometricas.md) | [propuesta-trigonometria](etapa13/propuesta-trigonometria.md) |
| Razonamiento matemático | Elementos recreativos | `razonamiento-matematico.juegos-recreativos` | [auditoría](../rutinas/auditoria/razonamiento-matematico.juegos-recreativos.md) | [frío](../rutinas/frio/razonamiento-matematico.juegos-recreativos.md) | [propuesta-razonamiento-matematico](etapa13/propuesta-razonamiento-matematico.md) |
| Razonamiento verbal | Resumen y síntesis | `razonamiento-verbal.resumen-y-sintesis` | [auditoría](../rutinas/auditoria/razonamiento-verbal.resumen-y-sintesis.md) | [frío](../rutinas/frio/razonamiento-verbal.resumen-y-sintesis.md) | [propuesta-razonamiento-verbal](etapa13/propuesta-razonamiento-verbal.md) |

### Etapa 14 (8)

| Curso | Unidad | id | Auditor | Lector en frío | Propuesta |
| --- | --- | --- | --- | --- | --- |
| Física | Termodinámica | `fisica.termodinamica` | [auditoría](../rutinas/auditoria/fisica.termodinamica.md) | [frío](../rutinas/frio/fisica.termodinamica.md) | [propuesta-fisica](etapa14/propuesta-fisica.md) |
| Química | Cinética química | `quimica.cinetica-quimica` | [auditoría](../rutinas/auditoria/quimica.cinetica-quimica.md) | [frío](../rutinas/frio/quimica.cinetica-quimica.md) | [propuesta-quimica](etapa14/propuesta-quimica.md) |
| Aritmética | Tanto por ciento y operaciones comerciales | `aritmetica.porcentajes` | [auditoría](../rutinas/auditoria/aritmetica.porcentajes.md) | [frío](../rutinas/frio/aritmetica.porcentajes.md) | [propuesta-aritmetica](etapa14/propuesta-aritmetica.md) |
| Álgebra | Matrices y determinantes | `algebra.matrices-y-determinantes` | [auditoría](../rutinas/auditoria/algebra.matrices-y-determinantes.md) | [frío](../rutinas/frio/algebra.matrices-y-determinantes.md) | [propuesta-algebra](etapa14/propuesta-algebra.md) |
| Geometría | Razonamiento con figuras | `geometria.razonamiento-con-figuras` | [auditoría](../rutinas/auditoria/geometria.razonamiento-con-figuras.md) | [frío](../rutinas/frio/geometria.razonamiento-con-figuras.md) | [propuesta-geometria](etapa14/propuesta-geometria.md) |
| Trigonometría | Identidades trigonométricas fundamentales | `trigonometria.identidades-fundamentales` | [auditoría](../rutinas/auditoria/trigonometria.identidades-fundamentales.md) | [frío](../rutinas/frio/trigonometria.identidades-fundamentales.md) | [propuesta-trigonometria](etapa14/propuesta-trigonometria.md) |
| Razonamiento matemático | Relojes y calendarios | `razonamiento-matematico.cronometria-y-calendarios` | [auditoría](../rutinas/auditoria/razonamiento-matematico.cronometria-y-calendarios.md) | [frío](../rutinas/frio/razonamiento-matematico.cronometria-y-calendarios.md) | [propuesta-razonamiento-matematico](etapa14/propuesta-razonamiento-matematico.md) |
| Razonamiento verbal | Inferencias | `razonamiento-verbal.inferencias` | [auditoría](../rutinas/auditoria/razonamiento-verbal.inferencias.md) | [frío](../rutinas/frio/razonamiento-verbal.inferencias.md) | [propuesta-razonamiento-verbal](etapa14/propuesta-razonamiento-verbal.md) |


## 3. Decisiones que Gerson debe revisar

Aquí van las decisiones que tomó la sesión y que quedaron escritas para que Gerson las revise. Cada una lleva su archivo y su línea (l.). En las etapas 10 a 14 se dejaron fuera, por espacio, las decisiones que no cambian lo que ve el alumno: migración del avance (`REHECHAS_E6`), ítems de reserva de la prueba del curso, códigos de error marcados como hipótesis y plantillas viejas que pasan a «Más mesas del tema». Están en la misma sección de cada propuesta.

### Etapas 1 a 4: las decidió Gerson en la mesa

Las propuestas de estas etapas terminaban en «Preguntas para Gerson», y Gerson las respondió en la mesa de revisión (`docs/etapa2/decisiones.md`, `docs/etapa3/decisiones.md`, `docs/etapa4/decisiones.md`). Lo que la sesión decidió sola y quedó escrito:

- Etapa 4, todas: «decisiones chicas que se tomaron solas y quedaron anotadas en las tarjetas» (eco con ida y vuelta, B y C de 40° a 60° en Triángulos, la mariposa propia, combis de 54 a 90 km/h, «unas» 1836): `docs/etapa4/decisiones.md:76`.
- Etapa 4, objetos de prueba de MRU y MRUV y de Estructura atómica, «Gerson decide después cuáles reemplaza»: `docs/etapa4/decisiones.md:22` y `:38`.
- Movimiento rectilíneo: la migración `prediccionMRU` vuelve a preguntar también a quien ya respondió la pregunta nueva: `rutinas/auditoria/fisica.movimiento-rectilineo.md:232`.
- Razonamiento deductivo: las preguntas de su auditoría (`razonamiento-deductivo.md:182` y `:276`) ya las respondió Gerson en la cuarta y la quinta ronda de la etapa 3 (`docs/etapa3/decisiones.md:76` y `:86`).

### Etapas 5 a 9: «Para que Gerson mire primero»

Cada `decisiones.md` resume las que más cambian lo que ve el alumno; la lista completa está en la sección «Decisiones tomadas (Gerson revisa después)» de cada propuesta y en «Decidido por la sesión» de algunas auditorías (líneas abajo).

**Etapa 5** (`docs/etapa5/decisiones.md`)
- Divisibilidad: restos con varios divisores e inclusión-exclusión pasan a MCD y MCM; múltiplo con circulito; título nuevo de la idea 6: l. 42.
- Ángulo trigonométrico: idea nueva «S, C y R: fórmula general», radián en 4.º lugar, coterminales fuera, Predice del radián sin «2·π·radio»: l. 44.
- Tabla periódica: contar desde el gas noble sin configuración; Predice del yodo; radios de Clementi; la moneda de un sol no se nombra: l. 46.
- Definiciones: formato UNI como hipótesis; «definición negativa» sin `simple`; Ilave pasa a Lampa: l. 48.
- Polinomios: el juego de multiplicar es (2x + a)(x + b); xᵐ·xⁿ en los Datos de Predice: l. 50.
- Congruencia: idea nueva «Lados y ángulos correspondientes»; términos de circunferencia que siguen en su glosario: l. 51.
- Ordenamiento: tres ideas nuevas; fila vista de espaldas; tipos heredados de Deductivo por reescribir o sacar: l. 53.
- Movimiento circular: no pide Ángulo trigonométrico; «vueltas/s²»; T y t en el mismo turquesa: l. 55.
- Dibujos de prueba que los lectores no reconocieron (bolsita, tapa rosca, caballo, licuadora, uñeros): l. 57.
- Propuestas: `etapa5/propuesta-algebra.md:336`, `-aritmetica.md:366`, `-fisica.md:523`, `-geometria.md:423`, `-quimica.md:371` y `:433`, `-razonamiento-matematico.md:337`, `-trigonometria.md:338`, `-verbal.md:394`. Auditoría: `ordenamiento-de-informacion.md:181`.

**Etapa 6** (`docs/etapa6/decisiones.md`)
- Enlace químico partido en dos; EN en turquesa (en Propiedades periódicas era violeta); SO₂ y SO₃ con octeto: l. 47.
- Estática: rozamiento con «f = ?» desde Lee; flechas pedidas de largo fijo: l. 50.
- División de polinomios: el 0 de la potencia que falta en tinta: l. 52.
- Analogías: formato UNI como hipótesis; oración puente «unión + rasgo»; un nombre por relación: l. 53.
- Verdades y mentiras: un solo par que se contradice en lo generado; paleta sin verde ni carmín: l. 56.
- Longitud de arco: s para el arco; θ en carmín en cualquier sistema: l. 58.
- Números primos: tarjeta de Wilson sin el teorema en Datos; cartel de la rifa: l. 60.
- Dibujos de prueba nuevos (probador, rifa, columpio, limpiaparabrisas, tarjetas VERAZ/MIENTE, mural): l. 62.
- Propuestas: `etapa6/propuesta-algebra.md:241`, `-aritmetica.md:368`, `-fisica.md:270` y `:320`, `-geometria.md:332`, `-quimica.md:359` y `:397`, `-razonamiento-matematico.md:320`, `-trigonometria.md:307`, `-verbal.md:253`. Auditorías: `fisica.estatica.md:178`, `verdades-y-mentiras.md:163`.

**Etapa 7** (`docs/etapa7/decisiones.md`)
- MCD y MCM: seis ideas con `mismo-resto` y `multiplos-tramo`; fracción continua dentro de Euclides; MCD turquesa, MCM violeta, cantidades en tinta. La propuesta la marca como la que más conviene mirar: l. 56.
- Factorización: coeficientes enteros; factores primos distintos y sin la constante; idea `identidades`; alternativas en tinta: l. 59.
- Dinámica: aceleración y fuerza neta en tinta (el carmín es del peso); plano inclinado con el rozamiento: l. 61.
- Nomenclatura: EO en violeta; tarjeta «Convención del examen»; oxácidos y sales solo por la tradicional: l. 63.
- Certezas: el alumno hace de mala suerte; bolitas con la letra de su color; Predice de guantes: l. 65.
- Triángulos rectángulos: una regla para las ideas 1 y 2; h sobre el suelo; la combi sin la altura del chofer «queda para Gerson»: l. 68.
- Sentido contextual: idea `sentido-figurado`; pide Analogías; formato UNI como hipótesis: l. 71.
- Circunferencia: arcos en color de dato y ángulos en carmín; Pitot y Poncelet fuera del glosario: l. 73.
- Dibujos de prueba nuevos (rollos, paquete, cometa, antena, globo, guantes, llaves…): l. 76.
- Propuestas: `etapa7/propuesta-algebra.md:258`, `-aritmetica.md:270`, `-fisica.md:282` y `:341`, `-geometria.md:342`, `-quimica.md:281` y `:315`, `-razonamiento-matematico.md:269`, `-trigonometria.md:314`, `-verbal.md:276`. Auditorías: `fisica.dinamica.md:166`, `certezas.md:180`.

**Etapa 8** (`docs/etapa8/decisiones.md`)
- Ecuaciones polinomiales: lo de Ecuaciones de primer y segundo grado va como dato; la i solo como dato; binómica por factorización: l. 61.
- Mol y composición: N es número de entidades (con aviso); masas sin «=»; masas redondeadas con tarjeta de convención: l. 64.
- Números racionales: colores sin verde; periódicos con el bloque y «…»; idea «del resto»: l. 66.
- Trabajo y energía: cada trabajo en el color de su fuerza; E_C, E_PG, E_PE, E_M; g = 10 m/s² en Datos; pisos por su altura: l. 68.
- Conectores: formato UNI como hipótesis; Datos por pregunta; puntuación neutra: l. 71.
- Razonamiento inductivo: sale impares-y-cuadrados; la torta; la mesa de la torta muestra 31 antes de predecir: l. 73.
- Ángulos en posición normal: sin ángulo de referencia ni paridad; giro horario con idea propia: l. 75.
- Dibujos de prueba nuevos (queque, caja de Rubén, balanza de cocina, torta, pulsera, tobogán…): l. 77.
- Propuestas: `etapa8/propuesta-algebra.md:260`, `-aritmetica.md:284`, `-fisica.md:300` y `:364`, `-geometria.md:333`, `-quimica.md:295` y `:323`, `-razonamiento-matematico.md:279`, `-trigonometria.md:314`, `-verbal.md:264`. Auditorías: `fisica.trabajo-y-energia.md:197`, `razonamiento-inductivo.md:219`.

**Etapa 9** (`docs/etapa9/decisiones.md`)
- Potenciación: de la investigación se quedó una idea de seis; la calculadora de Lee muestra √6: l. 62.
- Cohesión y coherencia: la misión de la quinua presenta la cadena como «una forma entre otras»: l. 63.
- Reacciones: los 90 ejemplos van sin dibujo (casi toda química igual); colores de las sustancias de prueba: l. 64.
- Reducción: los Datos conservan la cuenta de α y la tabla de signos: l. 66.
- Binomio de Newton: C(n, k) siempre como dato; Análisis combinatorio sin rehacer: l. 67.
- Dibujos de prueba que no se reconocen sin texto (veleta, válvula, cartulina, casas y tanque): l. 68.
- Mesa delegada: qué es un polinomio «completo», convención propia y abierta a una fuente oficial: l. 84.
- Propuestas: `etapa9/propuesta-algebra.md:246`, `-aritmetica.md:232`, `-fisica.md:163`, `-geometria.md:278`, `-quimica.md:207` y `:233`, `-razonamiento-matematico.md:254`, `-trigonometria.md:227`, `-verbal.md:250`. Auditoría: `fisica.impulso-y-choques.md:141`.

### Etapas 10 a 14: por unidad

Cada línea es una decisión: su resumen y la línea donde está. «P» es la propuesta de la etapa y «A», la auditoría de la unidad.

**Etapa 10**
- Gravitación (`etapa10/informe-fisica.md:48`; P §9 en tabla, l. 134; A `fisica.gravitacion.md:141`): seis ideas con los ids anteriores (informe l. 50); cuerpo central fijo y dominante, sin masas comparables (l. 51); escape radial sin aire (l. 52); GM visible, a para el semieje, S para áreas, campo y energías en tinta (l. 53); Kepler con dos órbitas circulares (l. 54); entradas locales del glosario para la energía (l. 55); extremos de la elipse en palabras (A l. 143); mesa 3D sin rótulo r (A l. 144); GM y campo en tinta aunque el lector pidió color (A l. 145); diez ejemplos con densidades de 16 000 a 60 000 kg/m³ (A l. 146).
- Estequiometría (P `etapa10/propuesta-quimica.md:206`): seis ideas (l. 208); colores de Mol (l. 212); volumen-volumen solo como razón, sin 22,4 L (l. 214); Predice del dibujo final (l. 219); m_pura y m_real (l. 221); θ en la idea 6 (l. 224); objetos de prueba en `quim-estequio` (l. 226); título «Lo que se forma y sobra» (l. 231); rótulos H₂ y O₂ (l. 239); «Ahora tú» con tres opciones o más (l. 240); el papel de `soluciones-meq-ppm` pasa a Soluciones (l. 245).
- Sucesiones y series (P `etapa10/propuesta-aritmetica.md:240`; A `aritmetica.sucesiones-y-series.md:137`): `sumas-notables` nueva y la PG en quinto lugar (l. 242); entran cuatro de las seis ideas de ChatGPT (l. 245); segundo orden sin a, b, c (l. 247); Predice con 1 − 1 + 1 − … (l. 250); dibujos de prueba en `arit-sucesion` (l. 252); sale `estadistica-datos` (l. 254); n en carmín (l. 256); la fórmula de la idea 4 en dos renglones (A l. 137).
- Ecuaciones de primer y segundo grado (P `etapa10/propuesta-algebra.md:181`): el planteo sube al lugar 2 (l. 183); idea nueva `completar-cuadrado` (l. 186); x y raíces violeta, coeficientes naranja, Δ turquesa (l. 193); ax + b = 0 (l. 196); trinomios con (x + m)(x + n), sin aspa (l. 199); «En el mundo» histórico en las ideas 1 y 6 (l. 205); práctica `rectangulo` (l. 208); `pesaAncha` en `balanza` (l. 211).
- Relaciones métricas (P `etapa10/propuesta-geometria.md:166`; A `geometria.relaciones-metricas.md:138`): bisectriz dentro de Stewart (l. 168); obtusángulo en la idea 2 (l. 170); notación de academia (l. 175); Predice de la idea 4 con el lado como altura (l. 178); Predice de la idea 6 cualitativa (l. 181); pide Puntos notables (l. 184); a, b y c en tinta (l. 196); figuras con «?» a otra escala y «no está a escala» (l. 202); h en carmín (l. 219); Stewart con suma (l. 222); «Viète» con tilde (l. 224); dibujos de prueba sin rehacer (A l. 140).
- Circunferencia trigonométrica (P `etapa10/propuesta-trigonometria.md:240`; A `circunferencia-trigonometrica.md:117`): `areas-ct` nueva (l. 242); la Predice de la idea 1 deja de verse en el dibujo (l. 246); pieza nueva `trig-ct` (l. 249); color por dirección (l. 252); puntos T, Q, M y N (l. 257); ningún dibujo junta seno y tangente (l. 260); intervalos ⟨a; b⟩ (l. 263); radianes con π a la vista (l. 266); sale `trig-extremos` (l. 274); satélite distinto del de Gravitación (l. 279, A l. 117); el rótulo busca su lugar (l. 286); colores sin cambios (A l. 120).
- Planteo de ecuaciones (P `etapa10/propuesta-razonamiento-matematico.md:255`; A `planteo-de-ecuaciones.md:163`): seis ideas por tipo de examen (l. 257); sale `cabezas-y-patas` (l. 260); móviles se quedan (l. 265); mezclas y relojes no entran (l. 267); el Reglamento Nacional de Tránsito en vez de España y el dato del lapicero en la Predice 6 (A l. 164).
- Plan de redacción (P `etapa10/propuesta-verbal.md:243`; A `plan-de-redaccion.md:54`): `cierre` y `descartar-ordenes` nuevas (l. 245); análisis y comparación juntas (l. 248); se juega arrastrando oraciones (l. 250); números arábigos (l. 253); formato UNI como hipótesis (l. 258); pide Cohesión y coherencia (l. 259); el cóndor y la carroña, «Gerson decide» (A l. 54).

**Etapa 11**
- Movimiento armónico simple (P `etapa11/propuesta-fisica.md:137`; A `fisica.oscilaciones.md:125`): resorte vertical propio (l. 139); x = A·sen(ω·t + φ) (l. 141); sin resortes en serie ni en paralelo (l. 143); colores (l. 144); π real, π² = 10 solo en nivel 3 (l. 149); notación de Trabajo y energía (l. 151); dibujos de prueba, con la linterna (A l. 125).
- Estado gaseoso (P `etapa11/propuesta-quimica.md:175`; A `quimica.gases.md:99`): idea 1 nueva con la presión como choques (l. 180); P naranja, V turquesa, T carmín, n violeta (l. 182); Juliaca a 0,62 atm (l. 187); He y O juntos en la caja de Dalton (l. 189); nada invita a calentar un recipiente cerrado (l. 191); objetos de prueba en `quim-gases` (l. 194); partículas repartidas parejo (l. 198); rótulo común «N₂ y O₂» (l. 202); colores distintos de Mol y Estequiometría (l. 208, A l. 99).
- Razonamiento numérico (P `etapa11/propuesta-aritmetica.md:151`; A `aritmetica.razonamiento-numerico.md:115`): salen `edades` y `moviles` (l. 153); entran `puntaje` y `rondas` (l. 154); criptoaritmética solo con sumas (l. 158); suficiencia sin el formato I/II (l. 160); sin laboratorio propio (l. 162); T y P en carmín (l. 171); confirmar el prospecto 2027-I (A l. 115).
- Inecuaciones (P `etapa11/propuesta-algebra.md:162`; A `algebra.inecuaciones.md:158`): entra `sistemas` (l. 164); intervalos ⟨a; b⟩ y [a; b] (l. 168); los juegos no enseñan la regla antes de predecir (l. 170); cuatro Predice conservadas (l. 173); colores (l. 175); «En el mundo» de ciencias y Cardano (l. 181); la Predice 5 sin círculos y el cero hueco en el juego (A l. 158).
- Polígonos regulares (P `etapa11/propuesta-geometria.md:163`; A `poligonos-regulares.md:104`): idea nueva `apotema-y-area` (l. 165); sin senos ni cosenos (l. 168); lados en tinta (l. 173); Predice con la varilla como altura (l. 174); figuras sin números cuando se pide un largo (l. 184); vista de cerca del triángulo central (l. 188); medidas de dos decimales (l. 190); reloj en el juego y cuadrado-octógono en la Predice (l. 195); lápiz de seis caras sin fuente primaria (l. 197); el «Ahora tú» de la idea 3 sigue dando los seis valores (A l. 104).
- Funciones trigonométricas (P `etapa11/propuesta-trigonometria.md:189`; A `funciones-trigonometricas.md:121`): `rango-tramo` nueva y periodo aparte (l. 191); predicciones nuevas (l. 194); pieza `trig-fn` (l. 197); colores de la rama (l. 200); x en radianes y control en grados (l. 204); sin verso, coverso ni exsecante (l. 206); sale `trig-extremos` (l. 211); marca en grados sobre el eje (A l. 121).
- Máximos y mínimos (P `etapa11/propuesta-razonamiento-matematico.md:243`): seis ideas por tipo (l. 245); salen `minimo-personas` y `regiones-con-rectas` (l. 248); sin laboratorio (l. 253); la idea 4 no completa el cuadrado (l. 259); S para el área (l. 261).
- Eliminación de oraciones (P `etapa11/propuesta-verbal.md:205`; A `eliminacion-de-oraciones.md:122`): `tapar-y-releer` y `sin-criterio` nuevas (l. 207); el aspecto dentro de la idea 1 (l. 211); sobra la que dice menos (l. 213); alternativas «Oración n» en orden que rota (l. 216); pide Plan de redacción (l. 218); marcas con fondo en `rv-soporte` (l. 221); B1 y B2 se dejan (A l. 122).

**Etapa 12**
- Fluidos (P `etapa12/propuesta-fisica.md:133`; A `fisica.fluidos.md:134`): sale la tensión superficial (l. 135); idea `presion` primera (l. 138); P mayúscula aunque Estática la usa para el peso (l. 140); 100 kPa en Lima y 63 kPa en Juliaca (l. 143); T, ρ, m, A, Q y v en tinta (A l. 135); el recorrido del émbolo pasa de d a x (A l. 137); el carburador para Bernoulli (A l. 138).
- Líquidos y sólidos (P `etapa12/propuesta-quimica.md:176`): Predice de las jeringas (l. 181); el vidrio pasa a la idea 2 (l. 183); T en °C (l. 184); mmHg y atm (l. 186); capilaridad sin γ ni ρ (l. 187); objetos de prueba en `quim-liquidos` (l. 194); cada lupa dice qué es cada cosa (l. 198); «volátil» local (l. 204); curva de vapor hasta 800 mmHg (l. 212).
- Razones y proporciones (P `etapa12/propuesta-aritmetica.md:189`; A `razones-y-proporciones.md:127`): `partes` y `cambios` nuevas (l. 191); proporción continua con las medias (l. 195); k es el valor de la razón (l. 198); MA, MG y MH (l. 200); k en carmín y r en tinta (l. 214); cuentas en palabras (l. 216); la marinera, la escena `medidas` y los países «Norte» y «Sur» (A l. 127).
- Valor absoluto y radicales (P `etapa12/propuesta-algebra.md:169`; A `valor-absoluto-y-radicales.md:152`): entra `inecuacion-absoluto` (l. 171); los juegos no enseñan la Predice (l. 175); dos Predice conservadas (l. 179); colores (l. 183); pide Exponentes y radicales (l. 188); Bhaskara y la OMS en «En el mundo» (l. 190); el acertijo de los monos, las losetas y la varilla de Vitruvio (A l. 152).
- Áreas de regiones (P `etapa12/propuesta-geometria.md:169`; A `areas-poligonales.md:109`): sin senos (l. 174); h carmín, b naranja, B turquesa (l. 180); Varignon y Cavalieri como historia (l. 185 y 199); Predice 1 con otros números (l. 193); vértices sin letra en el trapecio (l. 201); glosario (l. 203); tres «En el mundo» nuevos y el hueco de la Mira del marco (A l. 109 y 66).
- Funciones trigonométricas inversas (P `etapa12/propuesta-trigonometria.md:173`; A `funciones-trigonometricas-inversas.md:155`): `arcotangente` nueva (l. 175); ramas de las academias del Perú (l. 178); u para la entrada y x en la idea 5 (l. 180); radianes en reglas y grados en juegos (l. 182); el color de u sigue a la familia (l. 184); historia de las notaciones (l. 194); el sensor y el de Vectores (l. 196, A l. 155); respuesta en carmín (l. 199); eje y en múltiplos de π (l. 202).
- Cortes, pesadas y balanzas (P `etapa12/propuesta-razonamiento-matematico.md:226`; A `cortes-y-pesadas.md:116`): `apilar` y `sacar-una-cantidad` nuevas (l. 228); canicas en vez de monedas (l. 234); sin laboratorio (l. 236); frutas idealizadas (l. 238); «juntar montones no es una pesada» (l. 243); sin tabla de potencias de 3 (A l. 117); «×n» desde cinco objetos (A l. 119).
- El texto y sus tipos (P `etapa12/propuesta-verbal.md:237`): dos ideas nuevas (l. 239); textualidad primero (l. 244); alternativas que son razones (l. 247); cuatro tipos, sin instructivo (l. 249); descriptivo y expositivo por lo que muestran (l. 253); nivel 3 con la forma de San Marcos (l. 256).

**Etapa 13**
- Temperatura y calor (P `etapa13/propuesta-fisica.md:144`; A `temperatura-y-calor.md:110`): seis ideas en otro orden (l. 146); ℓ para el largo y L para el calor latente (l. 148); T con subíndice de escala y T_e (l. 151); calorías como unidad principal (l. 153); radiación cualitativa (l. 154); el Juega de escalas muestra los °F (A l. 112); el grosor en metros (A l. 113).
- Soluciones y coloides (P `etapa13/propuesta-quimica.md:184`; A `quimica.soluciones.md:123`): M es la masa molar y C la molaridad (l. 189); molalidad b (l. 194); toda concentración en naranja (l. 195, A l. 124); normalidad en la idea 6 (l. 197); objetos de prueba (l. 203); tabla de tamaños en Datos (A l. 126); ejemplos sin figura (A l. 128).
- Magnitudes proporcionales (P `etapa13/propuesta-aritmetica.md:191`; cierre l. 240): cuatro ideas nuevas (l. 193); compañía dentro del reparto compuesto (l. 197); k como constante (l. 199); sin laboratorio (l. 207); un dibujo de prueba por objeto (l. 214); el taxi como primera Predice (l. 242); z en tinta (l. 247); el muro no se dibuja (l. 249).
- Sistemas de ecuaciones (P `etapa13/propuesta-algebra.md:171`): entra `reduccion` (l. 173); Rouché sin rangos (l. 176); Cramer solo 2 × 2 (l. 178); seis Predice nuevas (l. 179); x naranja, y turquesa, z violeta (l. 181); «En el mundo» de medicina e historia (l. 183).
- Longitud y áreas circulares (P `etapa13/propuesta-geometria.md:165`): sin radianes ni senos (l. 167); cinco ideas (l. 170); S y L (l. 176); π real y «≈» (l. 178); lúnulas en la Predice 5 (l. 180); Moray con cautela (l. 182); letras de nivel 3 repartidas (l. 189).
- Ecuaciones trigonométricas (P `etapa13/propuesta-trigonometria.md:183`; A `ecuaciones-trigonometricas.md:155`): sale `sistemas` (l. 185); grados y radianes por idea (l. 189); forma compacta de la academia (l. 192); α violeta y x carmín (l. 195); historia de Viète (l. 209); el reloj como hecho sin fuente externa y sin dibujo de la tangente (A l. 155).
- Elementos recreativos (P `etapa13/propuesta-razonamiento-matematico.md:94`; A `juegos-recreativos.md:92`): seis ideas por tipo (l. 96); sin laboratorio (l. 99); rm-03 y rm-04 siguen (l. 106); el dado se gira (l. 109); dado 1-2-4 de referencia y «cerillas» por «fósforos» (A l. 92).
- Resumen y síntesis (P `etapa13/propuesta-razonamiento-verbal.md:163`; A `resumen-y-sintesis.md:165`): suprimir y relaciones nuevas (l. 165); fuentes por su autor (l. 169); censo con cautela (l. 174); juego sin tarjeta de resumen (l. 177); confirmar la cifra del INEI, regla de puntuación al validador, la más larga al 2 % y formato del nivel 2 (A l. 166 a 169).

**Etapa 14**
- Termodinámica (P `etapa14/propuesta-fisica.md:150`; A `fisica.termodinamica.md:109`): sale `cp-cv` y entra `ciclo` (l. 152); ΔU = Q − W (l. 155); kPa y L (l. 157); T_cal y T_frío (l. 159); primera y segunda ley locales (l. 161); la Predice 1 conserva dos datos (A l. 110); calores del motor sin signo (A l. 111).
- Cinética química (P `etapa14/propuesta-quimica.md:184`; A `cinetica-quimica.md:88`): C es la molaridad (l. 189); v para la velocidad (l. 192); sin Arrhenius con logaritmos (l. 194); energía en turquesa (l. 196); «vida media» local (l. 199); objetos de prueba (l. 201); la regla de los 10 °C como aproximación (l. 202); sin jeringa en los factores (l. 206); el remedio de venta libre en «En el mundo» (A l. 88).
- Tanto por ciento (P `etapa14/propuesta-aritmetica.md:176`; A `aritmetica.porcentajes.md:102`): idea `grupos` (l. 178); variación antes que sucesivos (l. 181); IGV de 18 % en ejercicios y 15,5 % + 2,5 % en «En el mundo» (l. 183); sin laboratorio (l. 195); dibujo de prueba por objeto (l. 202); la misión de la idea 6 hace la cuenta inversa antes de la Predice (A l. 102).
- Matrices y determinantes (P `etapa14/propuesta-algebra.md:181`; A `matrices-y-determinantes.md:60`): idea `casillas` (l. 183); matrices entre corchetes por filas (l. 186); [a, b; c, d] (l. 189); A naranja, B turquesa (l. 191); «rango» e «inversa» locales (l. 195); sistemas con «;» (A l. 60).
- Razonamiento con figuras (P `etapa14/propuesta-geometria.md:134`; A `razonamiento-con-figuras.md:86`): sale rutas y entra contar rectángulos (l. 136); el tema se parte en tres (l. 138); mesas nuevas (l. 143); el juego de la idea 4 y la Predice dan 10 (l. 145, ver A l. 40); dibujos de prueba en `geo-razona` (l. 148); juego de la idea 5 hasta 2 filas (l. 157); práctica sin figuras (l. 159).
- Identidades fundamentales (P `etapa14/propuesta-trigonometria.md:164`; A `identidades-fundamentales.md:140`): entra `otras-pitagoricas` (l. 166); pide Circunferencia trigonométrica (l. 171); el ángulo es x, en carmín (l. 173); rueda, lámpara y vitral (l. 174); dos hechos del paneo de sonido (l. 179); color por dirección (A l. 141); dibujos de prueba (A l. 142).
- Relojes y calendarios (P `etapa14/propuesta-razonamiento-matematico.md:125`; A `cronometria-y-calendarios.md:131`): entran `que-hora-es` y `hora-por-angulo`, sale `campanadas` (l. 127); sin laboratorio (l. 130); Día de la Madre y del Padre sin fuente escrita (l. 132); Fiestas Patrias en el juego (l. 134); «cayó» o «cae» según la fecha (l. 135); J, A y q en tinta (A l. 131); la Predice 3 la responde «En el mundo» de Ecuaciones trigonométricas (A l. 131).
- Inferencias (P `etapa14/propuesta-razonamiento-verbal.md:113`; A `razonamiento-verbal.inferencias.md:214`): cuatro ideas, `dicho o inferido` nueva (l. 115); Machu Picchu (l. 118); la correcta a veces es la más larga, contra la lección 10 de `etapa-delegada.md` (l. 120); «pista» local (l. 126); fuentes verificadas solo por búsqueda (l. 128); nombres en avisos públicos y fugas 17 y 18 sin corregir (A l. 215 a 217).

## 4. Temas que se repiten entre unidades

El número es de unidades cuyo informe de auditoría o de lector en frío lo menciona, contado con grep sobre los 196 informes. Es aproximado: incluye casos que ya se corrigieron y algún falso positivo, y sirve para ordenar, no para medir. Varios de estos temas ya son lecciones en `docs/metodo/unidad/lecciones-e10-e11.md` (números 3, 8, 10, 12, 13 y 15); que sigan apareciendo en las etapas 12 a 14 dice que la lección sola no alcanza y conviene una prueba.

| Tema | Unidades | Ejemplos |
| --- | --- | --- |
| Datos que regalan el paso o la respuesta | ≈ 64 | [binomio-de-newton:50](../rutinas/auditoria/algebra.binomio-de-newton.md) (los Datos daban (n + 1)/2); [numeros-primos:247](../rutinas/frio/aritmetica.numeros-primos-y-divisores.md) («deja p − 1»); [sucesiones-y-series:46](../rutinas/auditoria/aritmetica.sucesiones-y-series.md) («si r³ = 27, r = 3») |
| Rótulos encimados o sobre trazos | ≈ 60 | [angulos-en-posicion-normal:166](../rutinas/auditoria/trigonometria.angulos-en-posicion-normal.md) (845 rótulos sobre los ejes); [circunferencia-trigonometrica:30](../rutinas/frio/trigonometria.circunferencia-trigonometrica.md); [materia-y-energia:88](../rutinas/frio/quimica.materia-y-energia.md) |
| Términos o símbolos sin presentar | ≈ 56 | [divisibilidad:14](../rutinas/frio/aritmetica.divisibilidad.md) (r y rₑ); [productos-notables:512](../rutinas/frio/algebra.productos-notables.md); [cronometria:79](../rutinas/auditoria/razonamiento-matematico.cronometria-y-calendarios.md) (fórmula que salta sin decir de dónde sale) |
| Cambios de convención o de notación; una letra con dos sentidos | ≈ 52 | [matrices:88](../rutinas/frio/algebra.matrices-y-determinantes.md) (la a incógnita y la a de aᵢⱼ); [dinamica:88](../rutinas/frio/fisica.dinamica.md) (F⃗ cambia de sentido entre ideas); [mruv:160](../rutinas/frio/fisica.mruv-y-caida-libre.md) (la d de la academia); N nitrógeno y N entidades (`docs/etapa8/decisiones.md:33`) |
| El dibujo o el juego regalan la respuesta | ≈ 30 | [vectores:33](../rutinas/auditoria/fisica.vectores.md) (23 de 60 figuras escriben la respuesta); [materia-y-energia:31](../rutinas/frio/quimica.materia-y-energia.md) (el juego delata la Predice); [puntos-notables:9](../rutinas/frio/geometria.puntos-notables.md) (figuras que dejan medir) |
| Fugas de forma (la correcta se adivina sin leer) | ≈ 18, casi todas de verbal | [eliminacion-de-oraciones:26](../rutinas/auditoria/razonamiento-verbal.eliminacion-de-oraciones.md) (reglas que no leen); [definiciones:351](../rutinas/frio/razonamiento-verbal.definiciones.md) (la correcta, la más larga); `docs/etapa9/decisiones.md:55`; la decisión contraria de Inferencias (`etapa14/propuesta-razonamiento-verbal.md:120`) |
| Distractores que no salen de un error real | ≈ 14 | [fluidos:60](../rutinas/frio/fisica.fluidos.md) («1200 copia los 12 cm»); [poligonos-y-cuadrilateros:85](../rutinas/auditoria/geometria.poligonos-y-cuadrilateros.md) (7,5°); distractores a menos del 2 % que arma `nucleo/predicciones.js` ([relaciones-metricas:148](../rutinas/auditoria/geometria.relaciones-metricas.md)) |

Otros que vuelven en casi todas las etapas, sin contarlos: la cuenta escrita dentro de la prosa en vez de la ecuación, el «_» crudo en Datos y práctica (lo grave de la etapa 9, `docs/etapa9/decisiones.md:46`), figuras «no a escala» que sí lo están (≈ 18 unidades), y dibujos de prueba que el lector no reconoce sin el texto (todas las etapas desde la 5).

### Reglas que los auditores propusieron para el validador

Desde la etapa 5, cada auditoría trae una sección «Reglas que faltan en el contrato o el validador» (las 98 la tienen). Las de las etapas 2 a 9 se juntaron en `docs/metodo/unidad/reglas-validador.md` y en `lecciones-e10-e11.md`. Las de las etapas 10 a 14 siguen como propuesta; agrupadas por lo que piden:

- **Cuenta en la prosa** (igualdades dentro del texto de Lee, Mira o la consigna): `cuenta-en-prosa` en [relaciones-metricas:108](../rutinas/auditoria/geometria.relaciones-metricas.md), [magnitudes-proporcionales:118](../rutinas/auditoria/aritmetica.magnitudes-proporcionales.md), [porcentajes:119](../rutinas/auditoria/aritmetica.porcentajes.md) y [cinetica-quimica:110](../rutinas/auditoria/quimica.cinetica-quimica.md); con otro nombre en circunferencia trigonométrica (l. 94), cortes y pesadas (l. 97), termodinámica (l. 95), sucesiones (l. 99), gases (l. 81). Nueve unidades.
- **Cada distractor con su cuenta y su valor exacto** (`explica-valor`, `distractor-explicado`, `distractor-cuenta`, `opcion-exacta`): razonamiento numérico (l. 104), máximos y mínimos (l. 107), razones (l. 96), circunferencia trigonométrica (l. 95), polígonos regulares (l. 82), gases (l. 80), inversas (l. 129), razonamiento con figuras (l. 76), soluciones (l. 103), temperatura y calor (l. 95). Diez unidades. Además, `distractor-cerca` (relaciones métricas l. 111, fluidos l. 119).
- **«En el mundo» con fuente primaria comprobada, con su alcance y neutral**: ecuaciones de primer y segundo grado (l. 121), sucesiones (l. 102), relaciones métricas (l. 113), inecuaciones (l. 130), áreas (l. 83), razonamiento numérico (l. 106), máximos y mínimos (l. 108), identidades (l. 120), planteo (l. 135).
- **Concordancia y números** («1 soluciones», «1π», «¿cuántos moléculas»): valor absoluto (l. 122), estequiometría (l. 102), oscilaciones (l. 102), razonamiento numérico (l. 105), máximos y mínimos (l. 109), magnitudes proporcionales (l. 117), cronometría (l. 104).
- **Texto crudo** («_» en papel y pruebas, «**», decimal con punto, griegas tras «_»): gravitación (l. 103), fluidos (l. 120), temperatura y calor (l. 97), estequiometría (l. 101), soluciones (l. 104), ecuaciones trigonométricas (l. 132), identidades (l. 118).
- **Datos sin el paso ni el método**: ecuaciones de primer y segundo grado (l. 117 y 120), sucesiones (l. 101), cortes y pesadas (l. 98), funciones trigonométricas (l. 98), ecuaciones trigonométricas (l. 130 y 131), resumen y síntesis (l. 122).
- **El juego no muestra lo que pide la Predice**: `juego-revela` en circunferencia trigonométrica (l. 93), razonamiento con figuras (l. 73), `ahora-tu-predice` en ecuaciones trigonométricas (l. 134).
- **Rótulos**: `rotulo-junto-a-escala` (temperatura y calor l. 98), rótulo de `ejes` sobre una curva (valor absoluto l. 125), rótulos sin trazo (sistemas l. 62), el rótulo junto a su arco (inversas l. 131), `rotulo-largo` (longitud y áreas circulares l. 87), `flechas-se-pisan` (termodinámica l. 97).
- **Verbal, fugas y forma**: `fuga-forma-por-idea`, `fuga-inversa`, `puntuacion-delata` y `numero-tarjeta` (resumen y síntesis l. 117 a 121); `fuga-palabras` y otra vez `numero-tarjeta` (inferencias l. 171 y 173); la opción que más palabras repite (tipología l. 91); reglas que no leen (eliminación l. 99); la primera oración del orden correcto (plan de redacción l. 78).
- **Una letra, un sentido y un color**: `letra-nombre` y `regla-sin-presentar` (matrices l. 87 y 88), `termino-no-presentado` (cinética l. 112), `grado-letra` (soluciones l. 101), letra de dato genérico contra la tabla de letras (inecuaciones l. 126), `color-doble` (relaciones métricas l. 112), un color por variable en cada ecuación (inversas l. 132), `un-color-por-direccion` (identidades l. 121).

Gerson pidió además decidir si la regla de puntuación («;» y «:») y la de fugas por idea van al validador común (`rutinas/auditoria/razonamiento-verbal.resumen-y-sintesis.md:167`).

## 5. Pendientes fuera de las unidades

Tocan la app, el núcleo o una pieza compartida, no una unidad. Si se cambia la cáscara de la app, sube `VERSION` en `app/sw.js`.

**Texto crudo y notación**
- `vPapel` (`app/app.js:1326`) muestra el enunciado con `esc(q.enunciado)` sin `conSub`: el «_» sale crudo en los papeles de soluciones, gases, líquidos y estequiometría ([soluciones:107](../rutinas/auditoria/quimica.soluciones.md)). Lo mismo en los enunciados de la prueba del tema ([temperatura-y-calor:114](../rutinas/auditoria/fisica.temperatura-y-calor.md)).
- El glosario muestra el símbolo crudo («a_c», «v_máx»): `app/teoria.js` hace `esc(e.def)` sin `conSub` ([movimiento-rectilineo:69](../rutinas/auditoria/fisica.movimiento-rectilineo.md)).
- `conSub` no convierte ℓ ([temperatura-y-calor:114](../rutinas/auditoria/fisica.temperatura-y-calor.md)), ni el subíndice tras ν u otras griegas ([estequiometria:121](../rutinas/auditoria/quimica.estequiometria.md)); el de `app/practica.js` no toma subíndices como «E_PG», «r_A» o «S_barrida» ([gravitacion:80](../rutinas/auditoria/fisica.gravitacion.md)).
- `app/teoria.js` escribe «100 S/» en vez de «S/ 100» en los controles con soles ([porcentajes:63 y :153](../rutinas/frio/aritmetica.porcentajes.md)).
- La letra sin serifa de la app hace leer «Ilave» como «llave» y «NaCl» como «NaCI» ([resumen-y-sintesis:81](../rutinas/auditoria/razonamiento-verbal.resumen-y-sintesis.md); `docs/etapa8/decisiones.md:85`).

**Mascota y lector de teoría**
- Falta el zorro en la burbuja de Faro en la primera pantalla Lee (dominó) de Elementos recreativos ([juegos-recreativos:76](../rutinas/auditoria/razonamiento-matematico.juegos-recreativos.md)), y en Lee y «Ahora tú» de Cortes y pesadas ([cortes-y-pesadas:83](../rutinas/auditoria/razonamiento-matematico.cortes-y-pesadas.md)). Falta Iris junto a su globo en Lee de Resumen y síntesis ([frío:99](../rutinas/frio/razonamiento-verbal.resumen-y-sintesis.md)).
- El aviso «Arrastra los círculos de la figura, o usa − y +» sale también en juegos de verbal, que solo tienen botones (`app/teoria.js:1283`; [eliminacion-de-oraciones:68 y :123](../rutinas/auditoria/razonamiento-verbal.eliminacion-de-oraciones.md)).
- En el nivel 2, «La trampa» y el descarte de la misma letra repiten la idea; es el formato común del lector ([resumen-y-sintesis:169](../rutinas/auditoria/razonamiento-verbal.resumen-y-sintesis.md)).
- De la etapa 9: «Volver al inicio» parece una opción en los juegos y las opciones largas salen cortadas con «…» (`docs/etapa9/decisiones.md:77`). De las etapas 6 y 7: el aire sobre la lupa en Predice de verbal y las voces de verbal que hablan de «el texto» (`docs/etapa6/decisiones.md:70`, `docs/etapa7/decisiones.md:83`).

**Piezas compartidas**
- `nucleo/kit/piezas/ejes.js` no puede ocultar los números de un eje ([cinetica-quimica:138](../rutinas/auditoria/quimica.cinetica-quimica.md)); pone la «x» del eje debajo de los números en todas las unidades ([valor-absoluto:154](../rutinas/auditoria/algebra.valor-absoluto-y-radicales.md)), y sus rótulos pueden caer sobre una curva (l. 125 del mismo informe).
- `rv-soporte`: la oración marcada en violeta conserva un subrayado punteado que se confunde con el del glosario ([plan-de-redaccion:52](../rutinas/auditoria/razonamiento-verbal.plan-de-redaccion.md)).
- `quim-red-3d`: el «1/8» encimado en la celda de la regla ([liquidos-y-solidos:172](../rutinas/frio/quimica.liquidos-y-solidos.md)).
- `ari-cubitos-3d` (cubitos transparentes) y `arit-tabla` (la banda gris se encima con el rótulo) ([sucesiones-y-series:168](../rutinas/frio/aritmetica.sucesiones-y-series.md)).
- `balanza`: los apoyos punteados de «trabada» son finos y la barra queda horizontal ([ecuaciones-lineales:36](../rutinas/frio/algebra.ecuaciones-lineales-y-cuadraticas.md)).
- `nucleo/predicciones.js` (`armar` con `enEscala`) arma distractores a menos del 2 % de la correcta: 476 de 7 500 problemas ([relaciones-metricas:148](../rutinas/auditoria/geometria.relaciones-metricas.md)).
- De etapas anteriores, sin cierre anotado: la flechita de ΣF⃗ y a⃗ que se corre y el resultado corto que no se pega al «=» en `nucleo/ecuacion.js` (`docs/etapa7/decisiones.md:81`, `docs/etapa8/decisiones.md:90`); rótulos de Polígonos junto a otro vértice en `geo-objeto` (`docs/etapa6/decisiones.md:66`); `recta` rotula mal con paso 0,25 (`docs/etapa8/decisiones.md:87`).

**Catálogo, pruebas y herramientas**
- El tema «Teoremas de Ptolomeo y Viette» del catálogo sigue sin tilde ([relaciones-metricas:145](../rutinas/auditoria/geometria.relaciones-metricas.md)).
- Las hipótesis de error FUN-*, PER-*, TAN-* y SEC-* de Funciones trigonométricas no están en `docs/investigacion/trigonometria-ideas-erroneas.md` ([funciones-trigonometricas:75](../rutinas/auditoria/trigonometria.funciones-trigonometricas.md)).
- Por comprobar en la suite: `catalogo/catalogo.test.js` fallaba por `plantillas/trig-fundamentales/plantilla.json` sin papel ([juegos-recreativos:78](../rutinas/auditoria/razonamiento-matematico.juegos-recreativos.md)).
- Las pruebas de varias prácticas exigen abrir cada explicación con «Bien», que creó el molde telegráfico; falta quitarlo en las prácticas que no pasaron por el redactor, junto con la pasada del redactor por las unidades cerradas antes de la etapa 9 (`docs/etapa9/decisiones.md:73` y `:80`).
- `herramientas/capturas-teoria.js`: subir la espera de las tarjetas de Ejemplos (`docs/etapa9/decisiones.md:78`).
