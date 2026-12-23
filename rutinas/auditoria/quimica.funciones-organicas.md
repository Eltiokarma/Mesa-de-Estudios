# Auditoría de contenido: «Funciones orgánicas oxigenadas y nitrogenadas» (quimica.funciones-organicas)

23 dic 2026. Auditor externo (Fable), que no escribió la unidad. Vara: `docs/plan-calidad.md` §3 y `docs/metodo/unidad/lecciones-e10-e11.md`. Propuesta del constructor: `docs/tanda-b2/propuesta-quimica.md`. El auditor no editó la unidad.

**Veredicto: pasa a calidad 2 si se corrigen G1 y M1 a M5.** La química está bien: no hay respuesta, nombre ni fórmula equivocados.

## Qué se revisó
- Las seis ideas enteras (Lee, Juega, Predice, Mira, regla, «En el mundo») y los 90 ejemplos, rehechos a mano: valencia en fórmulas y dibujos, nombres IUPAC y localizadores, fórmulas y masas molares, una sola respuesta en isomería, y el valor de cada distractor de nivel 3. Sin errores de química.
- Práctica: 200 semillas por cada uno de los 18 tipos (3 600 casos). Una sola correcta, sin alternativas repetidas, todo distractor con explicación, letra repartida. Con lector propio de fórmulas (sin el motor): 600 familias, 1 000 pares de `par-isomeros` y 971 alternativas de `isomero-de`, sin fallas. Los 141 casos distintos de los demás tipos, a ojo: correctos.
- Hojas de contacto: claro (ideas 1, 3, 5 y 6), oscuro (3 y 6), ancha (1) y laboratorio. Oscuro y ancha sin fallas.
- Las seis fuentes, abiertas hoy y comparadas dato por dato (tabla abajo).
- Contra `b18a2c3`: las tres mesas conservan su id (`seis-olores-3d`, `grupo-en-la-cadena`, `misma-formula`) y las seis preguntas de Predice no cambiaron de texto. Pruebas de la unidad y de la práctica: 22 en verde.

## Grave
**G1. El dibujo de la Predice de la idea 3 delata la respuesta** (lección 8). `funciones-organicas.js:561`: `extra` lleva el resalto «OH + H» y la flecha, y lo usan la Predice, el revelado y Mira. La pregunta es «¿Sale alguna otra molécula?» y el dibujo ya marca en carmín el OH del ácido y el H del alcohol. Corrección: el `dibujo` de la Predice usa `Object.assign({}, extra, { resaltos: [], flechas: [] })`; `revelar` y Mira quedan igual.

## Medias
**M1. Punto de ebullición del metoximetano.** PubChem (CID 8254) da −24,8 °C; la unidad dice −24 °C, que es truncar. Cambiar a «−25 °C» en las líneas 834, 836, 847 y 852 y en el comentario de la 18. El etanol (78 °C) está bien.
**M2. Verde junto a naranja y a carmín en la idea 6** (lección 11). El localizador va en verde `c-d`; en Mira y la regla queda pegado a la rama «etil» en naranja (línea 952, color `'o'`) y en Juega, al OH carmín. Corrección mínima: rama y rótulo «etil» en violeta (`color: 'f'`). El verde junto al OH carmín no tiene arreglo sin cambiar el color del localizador: decisión de Gerson.
**M3. La clase (primario, secundario, terciario) aparece por primera vez en la regla** (lección 3), en las ideas 1 y 4; no está en Lee, Juega ni Mira. Agregar un paso de Mira en cada una:
- Idea 1: «El carbono del OH del etanol toca un solo carbono: es un alcohol primario. Si tocara dos, sería secundario, y con tres, terciario.»
- Idea 4: «En la etanamina, el N toca un solo carbono: es una amina primaria. Con dos carbonos sería secundaria y con tres, terciaria.»
**M4. Tres «Vale si» no empiezan por la condición** (lección 5; la app antepone «Vale si»):
- Idea 2: «el carbono del C=O no tiene además otro O ni un N: eso ya sería otra familia.»
- Idea 3: «el ácido y el alcohol reaccionan con un catalizador ácido. Es un equilibrio: no llega al 100 %. Esta unión suelta agua; una adición, no.»
- Idea 5: «el resto de la estructura es parecido. El grupo funcional no decide solo todas las propiedades.» (hoy se lee «Vale si la comparación vale si…»)
**M5. Nitrilo escrito «CN» en la práctica.** `plantillas/funciones-organicas-practica/motor.js:328`: `'CH₃–CH₂–CN'` pasa a `'CH₃–CH₂–C≡N'`. El dato dice «Nitrilo: C≡N» y el resto de la unidad lo escribe con el triple.

## Menores
- m1. Idea 1, «En el mundo»: el decreto fija el 7,8 % de «Alcohol Carburante» (etanol anhidro ya desnaturalizado), no de etanol puro. Propuesto: «El reglamento de 2007 fijó en 7,8 % la parte de alcohol carburante, medida en volumen.» / «El alcohol carburante es etanol anhidro desnaturalizado: casi sin agua y mezclado con otra sustancia para que solo sirva como combustible.»
- m2. Idea 3, fuente: la tabla 95/5 está en el art. 9. Propuesto: «Decreto Supremo 021-2007-EM, arts. 4 y 9, y cronograma».
- m3. Idea 3, celular: en Predice, Mira y la regla, el enlace CH₂–CH₃ del etanol se ve como un punto («CH₂ · CH₃»). Dar más aire (escala 30 o separación 1,4).
- m4. Poca variedad en la práctica: `nombre-ramificado` tiene 4 casos distintos; `cuenta-o` y `cuenta-n`, 5; `par-isomeros` e `isomero-de`, 6. Conviene llegar a 8 o más.
- m5. Ejemplo 15 de la idea 3: dos explicaciones no dicen todo el error. Propuesto: «la C la lee como ácido y no como éster» y «la E corta los carbonos al revés y no cuenta los H».
- m6. Idea 6, «En el mundo»: el título «tiene dos nombres oficiales» dice más que la fuente (uno es el preferido y el otro, el sistemático). Propuesto: «El ácido del vinagre tiene dos nombres».
- m7. La idea 5 usa «de posición» y «de cadena» sin mostrarlos antes; están en Hidrocarburos y en el glosario. No bloquea.

## Fuentes de «En el mundo» (abiertas el 23 dic 2026)
| idea | dato de la lección | fuente | resultado |
|---|---|---|---|
| 1 | Gasohol con 7,8 % en volumen; etanol anhidro desnaturalizado | DS 021-2007-EM, art. 7 y definiciones (PDF de gob.pe, 19 páginas) | Abre. «será de 7,8% (siete coma ocho por ciento) y se le denominará Gasohol». Matiz: m1 |
| 2 | El cinamaldehído da olor y sabor a la canela | PubChem CID 637511 (por su API de datos) | Abre. «Cinnamaldehyde is the aldehyde that gives cinnamon its flavor and odor» |
| 3 | Diesel B5 (95/5) obligatorio desde 2011; biodiesel = ésteres de ácidos grasos | el mismo decreto, arts. 4 y 9 y cronograma | Abre. «A partir del 1 de enero de 2011 la comercialización de Diesel B5 será obligatoria»; «ésteres mono-alquílicos de ácidos grasos… aceites vegetales o grasas animales» |
| 4 | El nailon es una poliamida; de la ropa a las cuerdas | OpenStax, Organic Chemistry, 21.9 | Abre. «polyamides, or nylons»; «from clothing to tire cord to ropes» |
| 5 | Glucosa y fructosa, C₆H₁₂O₆; aldehído y cetona; azúcar de mesa | OpenStax, Biology 2e, 3.2 | Abre. «Glucose and galactose are aldoses, and fructose is a ketose»; la sacarosa une una glucosa y una fructosa |
| 6 | La IUPAC 2013 mantiene «ácido acético» como preferido | Blue Book, P-65.1.1.1 | Abre. «CH₃-COOH acetic acid (PIN) ethanoic acid» |
Dato sin fuente citada en la lección: ebullición del etanol y del metoximetano (comprobado en PubChem; ver M1).

## Lo que no se revisó
- Hojas de contacto en claro de las ideas 2 y 4, y la segunda hoja ancha. Tema oscuro y pantalla ancha solo en las hojas dadas; no se sacaron capturas nuevas.
- Las mesas 3D por dentro (solo los ids y una captura), el glosario, el papel y `casos.json`.
- Las soluciones paso a paso de la práctica (se revisaron enunciado, clave, alternativas y explicaciones de tres semillas por tipo).
- Si las cinco líneas nuevas de `nucleo/avance.js` frente a `b18a2c3` son de esta unidad. Las Predice no cambiaron de texto.
- El lector en frío.

## Decisiones para Gerson
1. El color del localizador en la idea 6: verde `c-d` (en Hidrocarburos el verde es el ángulo) o violeta `c-f`. Con verde queda junto al OH carmín en Juega.
2. Repeticiones con otras unidades: glucosa y fructosa C₆H₁₂O₆ está en el Lee de Biomoléculas, y el nailon, en un Mira de Ambiente. No son «En el mundo» de esas unidades; se dejan salvo que prefieras otro hecho.

## Correcciones (23 dic 2026, la sesión)
- G1 y M1 a M5: aplicadas con el texto propuesto; una prueba nueva («auditoría (23 dic 2026)») falla con la versión anterior.
- m1, m2 y m6: aplicadas (la dirección de la fuente se acortó para no pasar de 140 caracteres).
- Quedan sin tocar m3 (el enlace CH₂–CH₃ se ve corto en celular), m4 (poca variedad en cinco tipos de la práctica) y m5.
- Sin lector en frío en esta unidad: se cortó por presupuesto.

## Auditoría de las correcciones (23 dic)

Auditor que no escribió ni la unidad ni las correcciones. Se revisó lo que cambió hasta `6596bfb`.

**Veredicto: entra.** Sin errores de química y sin fallas que corregir.

**Rehecho aparte**
- Casos nuevos de `cuenta-o`, `cuenta-n`, `par-isomeros`, `isomero-de` y `nombre-ramificado`: grupos contados a mano; fórmulas moleculares con un contador propio; nombres numerados desde los dos extremos. Todo coincide.
- Los 18 tipos de práctica, 200 semillas en «Ahora tú» y 200 en «Así se resuelve»: cuatro opciones distintas o más y una sola correcta. En los dos tipos de isomería ningún distractor es también isómero de función.
- «Ahora tú» de la teoría: 200 semillas por idea, una sola correcta.
- Butanona: 3 + 0 + 2 + 3 = 8 H, C₄H₈O. Propanona: C₃H₆O. Esterificación: salen el OH del ácido y el H del alcohol, y el O del alcohol queda en el éster; el dibujo dice lo mismo.
- Predice y casos guardados: mismas opciones, misma respuesta y mismos controles que en v336.
- Celular, claro y oscuro: los momentos cambiados de las seis ideas; las tarjetas cambiadas, en claro, y la del éter también en oscuro. Los sufijos ya no se parten y ningún dibujo da la respuesta.

**Aviso, sin urgencia:** en «Así se resuelve» de `cuenta-n`, NH₂–CO–CH₂–CO–NH₂ (0, 2, 0) no salió en 200 semillas: el filtro contra pistas lo descarta. No hace daño; se puede quitar de la lista.
