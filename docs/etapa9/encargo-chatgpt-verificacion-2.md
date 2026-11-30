# Encargo 2 para ChatGPT: auditar todos los «En el mundo» y las aperturas (30 nov 2026)

## Qué cambió desde el encargo 1

Tu primera entrega (`docs/investigacion/verificacion-mundo/01` a `03`) fue muy útil. Ya está en `main` y Claude está
aplicando tus correcciones. Aquel encargo cubría solo los 37 datos que Claude sabía dudosos. Pero hay **319 «En el
mundo»** en la app, y casi todos se verificaron solo con resúmenes de un buscador. Este encargo es auditarlos todos,
curso por curso, y además las **60 aperturas PISA** de las unidades.

## Cómo entregar (igual que antes, con dos cambios)

- **No toques el contenido de la app** (`contenido/`, `nucleo/`, `app/`). Solo escribes informes.
- Sube los informes a la rama **`investigacion/verificacion-mundo-2`**, en la carpeta
  `docs/investigacion/verificacion-mundo-2/`. Haz un archivo por curso y uno para las aperturas:
  `quimica.md`, `fisica.md`, `aritmetica.md`, `algebra.md`, `geometria.md`, `trigonometria.md`,
  `razonamiento-matematico.md`, `razonamiento-verbal.md` y `aperturas.md`.
- Sube cada curso apenas lo termines, en un commit propio. Así Claude puede ir aplicándolos mientras haces el siguiente.
- **Cambio 1: no repitas lo que ya auditaste.** Salta las 37 fichas del encargo 1, salvo que encuentres algo nuevo.
- **Cambio 2: separa la gravedad.** Hay datos falsos y datos que solo son imprecisos. Pon primero, en cada archivo, una
  tabla corta con las fichas **CORREGIR** ordenadas de mayor a menor gravedad:
  - **grave:** el dato es falso, o la consecuencia no ocurre;
  - **media:** el dato es exagerado, mal atribuido o le falta un matiz que cambia lo que el alumno entiende;
  - **leve:** solo falta precisión en la fuente, la fecha o una cifra.

  Después van las fichas, una por «En el mundo», con el formato de siempre:

```
### <curso>.<unidad>, idea <n>: <título del hecho>
- Lo que dice el texto: «…»
- Veredicto: CONFIRMADO | CORREGIR (grave / media / leve) | NO SE ENCONTRÓ
- Lo correcto, si cambia: …
- Fuente original: título, autor u organismo, fecha, enlace y una cita textual corta.
- Nota: (opcional)
```

- Las fichas CONFIRMADO pueden ir en formato corto: una línea con el título, la fuente y la cita.

## Dónde está cada cosa

- **Los «En el mundo»:** `contenido/teoria/<curso>/<unidad>.js`. Busca `hecho:`. Encima de cada constante `MUNDO`
  hay un comentario con las fuentes que se usaron y lo que quedó sin verificar. Mira también la `pregunta`: si su
  respuesta correcta depende de un dato, verifícalo igual.
- **Las aperturas:** `contenido/aperturas/<curso>/<unidad>.js`. Son el hecho con que arranca cada unidad. Cada una tiene
  al final una nota «Coherencia con la unidad (28 nov)» que no hace falta auditar.
- **Lista de unidades con «En el mundo», en orden de prioridad** (química y física primero, porque se escribieron
  antes y con menos controles):
  1. química (47): enlace-quimico, estructura-atomica, geometria-molecular, materia-y-energia, mol-y-composicion,
     nomenclatura-inorganica, propiedades-periodicas, reacciones-y-balance, tabla-periodica;
  2. física (53): dinamica, estatica, gravitacion, magnitudes-y-vectores, movimiento-circular,
     movimiento-parabolico-y-circular, movimiento-rectilineo, mruv-y-caida-libre, trabajo-y-energia, vectores;
  3. aritmética (46), álgebra (38), geometría (41), trigonometría (30), razonamiento matemático (35) y razonamiento
     verbal (29), con las unidades que encuentres en sus carpetas.

## Qué mirar en cada uno, además del dato

1. **El dato.** ¿Es cierto? ¿La fuente citada lo dice? ¿Hay una fuente primaria mejor?
2. **La consecuencia.** ¿La consecuencia real que cuenta el texto ocurre de verdad, o es una exageración? Por ejemplo,
   «por eso el avión…» o «por eso se pierde…».
3. **La física, química o matemática del texto.** Si el texto explica por qué pasa algo, ¿la explicación es la
   correcta, o es una simplificación que enseña algo falso? Distingue la simplificación aceptable para 5.º de
   secundaria del error.
4. **Seguridad del alumno.** Marca cualquier texto que pueda llevar a un alumno a hacer algo peligroso, como mezclar
   productos, tocar algo eléctrico o automedicarse.
5. **Perú.** Si el texto dice algo de una ciudad, una ley, una empresa o una cifra del Perú, ábrelo en la fuente
   peruana (gob.pe, El Peruano, INEI, Senamhi, IGP, MTC, Minem, Minsa).

## Bloque aparte: lo que quedó abierto del encargo 1

En `docs/investigacion/verificacion-mundo-2/pendientes-1.md`:

1. **Bolsa de Vancouver** (`aritmetica.cuatro-operaciones`, idea 5): la fuente primaria de las cifras 524,811 y
   1098,892. Busca el artículo de Kevin Quinn en el Wall Street Journal (noviembre de 1983), el Toronto Star de esa
   época o un informe de la propia bolsa. Si no se encuentra, busca un artículo académico que las cite con referencia.
2. **Paso cenital del Sol en Puno y en Juliaca:** fechas con fuente del IGP o de un observatorio (Juliaca está a unos
   15,5° S). Basta una fecha por año, con la fórmula o la tabla que la respalde.
3. **Recta de Euler y teoremas de Ceva y Menelao:** si en tu búsqueda aparece un uso real fuera de la geometría
   escolar, con fuente primaria, propónlo. Si no, no hace falta seguir buscando.
4. **Errores de alumnos de 5.º y postulantes en trigonometría:** busca artículos de revistas de educación matemática
   (Relime, Educación Matemática, PNA, Bolema, tesis de la PUCP o de la UNSA) que analicen errores frecuentes en razones
   trigonométricas, ángulos en posición normal, reducción al primer cuadrante y radianes. Que sea con ítems y
   porcentajes, no solo con la idea general.
5. **Errores frecuentes en química y física escolar:** lo mismo, para mol y estequiometría, enlace químico, MRUV,
   caída libre, fuerzas y energía. Sirven las investigaciones de ideas previas o *misconceptions*, con su fuente.

## Criterios de un buen hecho (para cuando propongas un reemplazo)

- Es real y verificable, con fuente primaria.
- Es una consecuencia en la naturaleza, la tecnología o la vida diaria que la regla de esa idea explica. No es un
  problema de libro con un contexto pegado.
- No es un accidente con muertos, una guerra, alcohol, drogas ni religión.
- No pertenece a otro curso.
- Si se puede, es cercano a un alumno peruano.
