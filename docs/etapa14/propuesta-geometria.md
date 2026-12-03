# Propuesta de ideas: «Razonamiento con figuras»

`geometria.razonamiento-con-figuras` · Etapa 14 del plan de calidad · fases 1 a 5 con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`) · 3 dic 2026

Gerson delegó el criterio: esta propuesta es el guion con el que se escribió la unidad, y la sección 9 trae las
decisiones que tomé, cada una con su motivo y la alternativa descartada. **No hay ningún CONFLICTO CRÍTICO.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/metodo/unidad/` (etapa-delegada, lecciones-e10-e11,
reglas-validador con `texto-crudo` y `distractor-valor`), `docs/teoria.md` (las secciones que tocan), la propuesta de
Longitud de la circunferencia (`docs/etapa13/propuesta-geometria.md`) como modelo de formato, la teoría anterior de esta
unidad (v0.2.0: seis ideas con rutas en una cuadrícula, tres mesas en `geo-figura` y la mesa 3D del cubo pintado), su
ficha en `catalogo/cursos/geometria.json`, su escena `plantillas/razonamiento-figuras`, la investigación de ChatGPT
(`docs/investigacion/etapa14/geometria.razonamiento-con-figuras.md`), GE4, GE5 y GE13 de
`docs/investigacion/geometria-ideas-erroneas.md`, las 26 preguntas de San Marcos clasificadas en esta unidad
(`docs/datos/admision-unmsm.csv`) y la vecina de razonamiento matemático que ya cubre rutas y caminos.

---

## Lo que pregunta la admisión

San Marcos (26 preguntas, 2019-I a 2027-I, todas en el bloque de razonamiento matemático): **cubos** (10: cubos
pintados, pilas, cubos atravesados), **conteo de cuadriláteros y cuadrados** (6), **conteo de triángulos** (4, una por
inducción), **series de figuras con movimiento** (3) y casos sueltos (casillas en bordes, fichas). La UNI pide perímetros
de figuras de cuadrados y distribuciones numéricas en figuras en las semanas 6, 10, 12 y 20 del sílabo CEPRE.

Lo que se repite: contar sin dibujar todas las figuras (por parejas de puntos, de rayos, de líneas), los cubitos que no
se ven, la figura del lugar 100 de una serie y una regla que se prueba en todas las figuras. Las rutas en una cuadrícula
no aparecen en las preguntas de esta unidad: son de razonamiento matemático.

## 0. Qué tiene hoy la unidad y qué se queda o sale

- **Se queda:** el orden general (perímetro, series, distribución, conteo, cubos), la mesa 3D «El cubo pintado que se
  abre» (`geo-cubitos-3d`, copiada sin cambios), las fuentes de historia (Pólya, MacTutor).
- **Sale:** la idea `rutas` («Cada esquina suma dos caminos»): las rutas son de razonamiento matemático y San Marcos no
  las pregunta aquí. Entra en su lugar `conteo-de-cuadrilateros`, que sí se pregunta (6 de 26).
- **Sale:** las mesas `muesca-libre`, `rutas-con-cierre` y `cubo-pintado` (sobre `geo-figura`). Las reemplazan tres mesas
  de la pieza propia `geo-razona`: baldosas, abanico y ventana libres.
- **Cambia:** todas las predicciones, misiones, ejemplos y «Ahora tú»; la unidad pasa a la versión 0.3.0.
- **De la investigación de ChatGPT tomé:** la lista de errores de conteo (doble cuenta, solo las figuras chicas, olvidar
  los ocultos), la idea de contar «con un registro único» (aquí: por lo que fija cada figura) y la cita de Battista y
  Clements para los cubitos ocultos. **Descarté:** las ideas de desarrollos de cubos y vistas (son de otra unidad del
  árbol: sólidos), «reorganizar partes» (es de áreas) y los códigos G-E01 a G-E21, que no tienen fuente comprobable;
  sus hipótesis útiles quedaron como GE-RCF1 a GE-RCF12, marcadas como hipótesis. Todas las cuentas se rehicieron.

## 1. Las ideas, en orden

| # | id | Título | Tema del catálogo |
| --- | --- | --- | --- |
| 1 | `perimetro` | Perímetro de piezas pegadas | Perímetros de figuras |
| 2 | `series-y-analogias` | Series con ciclos | Series y analogías de figuras |
| 3 | `distribucion` | Una regla para todas | Distribución de figuras |
| 4 | `conteo-de-triangulos` | Contar por parejas | Conteo de segmentos y triángulos |
| 5 | `conteo-de-cuadrilateros` | Contar rectángulos | Conteo de rectángulos |
| 6 | `cubos-ocultos` | Los cubitos que no se ven | Conteo de cubos |

El tema viejo «Conteo de figuras, rutas y cubos» se partió en los tres últimos.

## 2. Objeto de la primera pantalla (dibujos de prueba)

Pieza propia `nucleo/kit/piezas/geo-razona.js` (SVG de prueba, marcado como tal; Gerson decide después cuáles se
reemplazan): baldosas sobre una mesa, una cenefa de mayólicas (flecha y rayas), tarjetas con números, paraderos en una
recta, un abanico de rayos (el tijeral), una ventana de vidrios, trazos, cubitos en perspectiva y pisos de una pila.

## 3. Misión de «Juega» (meta que el motor comprueba)

1. Arma la figura de 5 baldosas con el borde más corto (bloque de 2 × 2 más una; 100 cm).
2. Encuentra la primera mayólica igual a la 1.ª (la 13.ª, con ciclos 4 y 3).
3. Elige la regla que cumple en las tres tarjetas (`a · b + c`).
4. Pon tantos paraderos que haya 21 tramos (7).
5. Arma una ventana con 30 rectángulos (2 × 4).
6. Arma la pila con 30 cajas (4 pisos).

## 4. La predicción de cada idea (con sus errores)

| Idea | Predicción | Correcta | Distractores (código) |
| --- | --- | --- | --- |
| 1 | 6 baldosas de 15 cm en 2 × 3: ¿borde? | 150 cm | 360 (GE-RCF1, todos los lados), 210 (GE5, el borde de la fila), 90 (GE4, el área contada como borde) |
| 2 | Mayólica 100 de la cenefa | Flecha hacia la izquierda, con 1 raya | 3 rayas por seguir un solo ciclo (GE-RCF4); dos figuras con un lugar corrido o el resto 0 mal leído (GE-RCF3) |
| 3 | Tarjetas (2, 4, 3 → 5), (3, 5, 6 → 9), (4, 2, 1 → 7); falta (5, 3, 4) | 11 | 7, 6, 12 (GE-RCF7, reglas que fallan en alguna tarjeta) |
| 4 | Tijeral de 5 maderos y 1 viga: ¿triángulos? | 10 | 4 (GE-RCF9), 5 (GE-RCF9), 20 (GE-RCF10) |
| 5 | Ventana de 3 × 4: ¿rectángulos? | 60 | 12 (GE-RCF9), 20 (GE-RCF11), 120 (GE-RCF10) |
| 6 | Cubo de 4 pintado: ¿sin pintura? | 8 | 0 (GE13), 27 (GE-RCF12), 24 (GE-RCF12) |

## 5. Tabla de letras y símbolos (campo `letras`)

ℓ el lado de cada baldosa; N el número de baldosas; E las uniones; P el perímetro; n el lugar de una figura en una serie
(en los cubos, los cubitos por arista); k el ciclo de un rasgo; a, b, c (y d) los números de una tarjeta; p los puntos
de una recta; r los rayos de un abanico; t las transversales; h y v las líneas horizontales y verticales.

## 6. Mapa de colores (§5b y las reglas del curso)

Naranja (`c-o`): baldosas, el primer rasgo de una serie, puntos o rayos, listones horizontales y la arista n. Turquesa
(`c-i`): uniones, el segundo rasgo, transversales y listones verticales. Violeta (`c-f`): solo lo pedido, en el texto del
resuelto y en la respuesta; en las figuras lo pedido va con «?». Sin verde ni carmín fuera del laboratorio 3D (sus cuatro
colores nombran las clases de cubitos).

## 7. Práctica y datos del mundo

### 7a. Qué existe y qué falta

No había práctica por idea: solo la escena `razonamiento-figuras`, que queda con `"rehacer"` en «Más mesas del tema».
Práctica nueva `plantillas/geo-razona-figuras` (formato «predicciones», 18 tipos, tres por idea, niveles 1 a 3):

| Idea | Tipos |
| --- | --- |
| perimetro | fila (1), rect (2), hueco (3) |
| series-y-analogias | lugar (1), vuelve (2), cuantas (3) |
| distribucion | centro (1), punta (2), cuadro (3) |
| conteo-de-triangulos | seg (1), aban (2), inv (3) |
| conteo-de-cuadrilateros | ven (1), varios (2), est (3) |
| cubos-ocultos | clase (1), pila (2), algo (3) |

`casos.json` (uno por tipo) calculado con un script de Python aparte que cuenta por enumeración; la prueba del generador
recuenta 300 semillas por tipo desde el enunciado (baldosas una por una, la cenefa recorrida, las reglas leídas de los
Datos, ternas de rectas con coordenadas, parejas de listones y cubitos uno por uno). Papel de 8 problemas con Datos.
Dos pares para la prueba del curso, en la reserva (las formas ya tienen 10): `rcf-01` (rectángulos de una cuadrícula) y
`rcf-02` (cubitos de dos caras).

### 7b. Datos del mundo (uno por idea)

1. Pingüinos emperador que se juntan para perder menos calor (Ancel y otros, 1997, *Nature* 385).
2. Cigarras de 13 y 17 años que salieron juntas en 2024; la próxima vez, en 2245 (mcm 221).
3. La regla de Titius–Bode, que cumplía en los planetas conocidos y falló con Neptuno.
4. La primera central telefónica (New Haven, 1878), con 21 abonados.
5. Una hoja de Excel: 1 048 576 filas y 16 384 columnas.
6. El cubo de Rubik: 26 piezas a la vista y ningún cubito en el centro.

## 8. Riesgos de orden con otras unidades (`requiere`)

Ninguno nuevo: la unidad no pide fórmulas de otras unidades. El mcm se dice en los Datos, y la fórmula de parejas
p · (p − 1) ÷ 2 se construye en la idea 4. Las rutas quedan para razonamiento matemático.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Sale la idea de rutas.** Elegí reemplazarla por «Contar rectángulos», porque San Marcos pregunta cuadriláteros aquí
   (6 de 26) y nunca rutas, que ya son de razonamiento matemático. Descarté conservarla como séptima idea.
2. **El tema del catálogo se partió en tres** («Conteo de segmentos y triángulos», «Conteo de rectángulos», «Conteo de
   cubos»), uno por idea, para que «Practicar por idea» y la prueba tengan nombre propio. Descarté dejar un tema
   que mezclaba tres conteos. El avance migra con su propio bloque (`prediccionRCF` / `estudiadaRCF` en
   `nucleo/avance.js`): quien terminó las ideas viejas conserva «Ya la estudié», y las predicciones que cambiaron se
   vuelven a preguntar.
3. **Las mesas del laboratorio cambian.** Las tres de `geo-figura` se reemplazaron por baldosas, abanico y ventana libres
   en la pieza propia `geo-razona`, que no toca `geo-objeto` (la usan unidades con calidad 2). La mesa 3D se conserva.
4. **El juego de la idea 4 muestra 10 tramos con 5 paraderos, y la predicción del tijeral también da 10.** Lo dejé así
   porque es transferencia: el alumno tiene que ver que los triángulos del tijeral son parejas de maderos. El validador
   lo acepta. Descarté cambiar el tijeral a 6 maderos (15), que rompe la cuenta chica que se ve en el dibujo.
5. **Dibujos SVG de prueba** en toda la pieza `geo-razona` (baldosas con rombo, mayólicas, tijeral, ventana, cubitos).
   Gerson decide cuáles se encargan como vectores definitivos.
6. **Códigos nuevos GE-RCF1 a GE-RCF12, todos hipótesis.** Descarté los códigos G-E de la investigación de ChatGPT porque
   no traen una fuente comprobable. GE5 se usa como «parcial», tal como está en el documento de errores.

### Decisiones chicas al escribir (fases 2 a 5)

- La distribución da las reglas candidatas en los Datos, y la generación exige que una sola cumpla en todas las tarjetas
  completas: así la respuesta es única y no depende de la imaginación del alumno.
- En la idea 5, el juego llega a 2 filas como máximo, para que la ventana de 3 × 4 de la predicción no se vea antes.
- `junto` usa espacios duros (U+00A0) para que una relación no se parta en dos renglones.
- La práctica no lleva figuras: todo se resuelve con el texto, y el papel lo usa tal cual.
