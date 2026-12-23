# Propuesta: quimica.ambiente-y-quimica-aplicada (tanda B3, 23 dic 2026)

Unidad rehecha en `contenido/teoria/quimica/ambiente-y-quimica-aplicada.js` (0.3.0). Sin `calidad: 2`: la marca espera la
auditoría. Los ids de la unidad, de las seis ideas y de las tres mesas, las preguntas de «Predice» y los ids de sus
opciones no cambian, así que no hace falta `REHECHAS_E6`. Dos juegos suman un control (ver «Lo guardado»).

## Las seis ideas

| id | La idea, en una frase |
|---|---|
| `cadenas-del-aire` | Cada problema del aire es una cadena: fuente, gas, cambio y daño. |
| `filtrar-no-desinfecta` | Coagular, sedimentar y filtrar sacan partículas; desinfectar inactiva microbios; lo disuelto pide otro tratamiento. |
| `eutrofizacion` | Nutrientes de más, algas que crecen y mueren, bacterias que gastan el O₂. |
| `reciclaje-flujos` | Lo que vuelve depende de dos porcentajes seguidos; el segundo se toma sobre lo que llegó. |
| `polimeros-adicion` | En la adición todos los átomos quedan en la cadena; en la condensación sale una molécula pequeña. |
| `superficie-nano-corrosion` | Partir un cubo en k partes por arista multiplica el área por k; la corrosión ocurre en la superficie. |

## Letras, colores y notación

- m: masa que vuelve (turquesa). A: área total (naranja). a: arista. k: partes por arista. t: tiempo.
- Aire: ozono turquesa, invernadero naranja, lluvia carmín, smog verde. Agua: arcilla naranja, microbios carmín.
- Lago: algas verdes, O₂ turquesa, bacterias violetas. Reciclaje: no recolectado naranja, descartado en la planta violeta
  (antes era verde, junto al naranja). Polímeros: cadena turquesa, pieza que llega carmín.

## Misión y predicción

| idea | misión | «Predice» (la correcta) |
|---|---|---|
| 1 | El problema que la luz del sol crea junto al suelo (smog) | El agujero de ozono no es la causa principal del calentamiento |
| 2 | Que al vaso llegue agua sin arcilla | Agua filtrada y clara: falta desinfectar |
| 3 | Con qué nutrientes deja de verse el fondo | A los peces los mata la falta de O₂ |
| 4 | Que de 100 kg vuelvan 36 kg | 40 % y luego 85 %: 34 % |
| 5 | Una cadena con un CH₃ cada dos carbonos | Al formar polietileno no se libera nada |
| 6 | Cortar el cubo en 125 cubitos | k = 10⁷: 6 × 10⁷ cm², unos 6000 m² |

## Práctica: plantilla nueva `ambiente-y-quimica-aplicada-practica`

Motor, generador, 40 casos escritos aparte, pruebas que rehacen cada respuesta y papel de 8 problemas. Por idea:
cadena de un gas / qué medida lo reduce / masa de ácido · etapa del agua / qué falta / cloro · orden de la cadena /
qué vertido alimenta / días de oxígeno · masa que vuelve / rendimiento de la planta / cuánto recolectar · monómero /
adición / condensación / grado · área de los cubitos / qué se corroe más / cuántas veces crece el área / masa de óxido.

## «En el mundo»: fuentes abiertas el 23 dic 2026

| idea | dato | URL | frase que lo respalda | ¿abre? |
|---|---|---|---|---|
| 1 | La fundición de Ilo captura más del 92 % del azufre desde 2007; en 1998, cerca del 35 % | https://app.ingemmet.gob.pe/biblioteca/pdf/PERM35-235.pdf | «cumplir con una captura de azufre mayor al 92%, objetivo que se ha cumplido desde el inicio de sus operaciones en el 2007»; «aproximadamente 35%» | sí |
| 2 | Cloro libre de 0,5 mg/L en el 90 % de las muestras y nunca menos de 0,3 | https://app.inr.gob.pe/cajaherramientas/download/52581 (D. S. 031-2010-SA, art. 66) | «no deberán contener menos de 0.5 mgL-1 de cloro residual libre en el noventa por ciento (90%) […] ninguna debe contener menos de 0.3 mgL-1» | sí |
| 3 | 6,94 kg/m² de lenteja de agua en la bahía interior de Puno (2005-2006) | https://www.redalyc.org/pdf/341/34116957004.pdf | «El promedio de la biomasa de la lenteja de agua en la bahía interior fue de 6.94 kg/m²»; «actúa como un paraguas» | sí |
| 4 | El Perú valorizó el 2,6 % de sus residuos municipales en 2024; 56,5 % orgánicos, 22,1 % inorgánicos | https://sinia.minam.gob.pe/sites/default/files/archivos/public/docs/Anuario%20estad%C3%ADstico%20del%20sector%20Ambiente%202025%20%281%29.pdf | «alcanzó en 2024 el 2,6 % del volumen generado»; «56,5 % de productos orgánicos; 22,1 % de inorgánicos» | sí |
| 5 | El teflón se forma por adición de CF₂=CF₂ | https://openstax.org/books/organic-chemistry/pages/8-10-radical-additions-to-alkenes-chain-growth-polymers | «Tetrafluoroethylene F2C=CF2 Teflon Gaskets, nonstick coatings» | sí |
| 6 | El polvo de azúcar o harina puede explotar; 14 muertos en Georgia, 2008 | https://www.osha.gov/combustible-dust | «Any combustible material can burn rapidly when in a finely divided form»; «14 workers were killed in a 2008 sugar dust explosion in Georgia» | sí |

Otros datos de la unidad: pH 5,6 de la lluvia (https://www.epa.gov/acidrain/what-acid-rain), estratosfera de 10 a 50 km
(https://www.epa.gov/ozone-layer-protection/basic-ozone-layer-science), smog (https://www.epa.gov/ground-level-ozone-pollution/ground-level-ozone-basics),
nutrientes (https://www.epa.gov/nutrientpollution/basic-information-nutrient-pollution), etapas del agua
(https://www.cdc.gov/drinking-water/about/how-water-treatment-works.html), tamaños en nm
(https://www.nano.gov/about-nanotechnology/just-how-small-is-nano), corrosión (OpenStax Chemistry 2e, § 17.6) e historia
de los CFC (https://www.nobelprize.org/prizes/chemistry/1995/press-release/: «in 1974, when Mario Molina and Sherwood
Rowland published their widely noted Nature article»). Todas abrieron.

No abrieron: el informe de la ANA sobre el Titicaca, senamhi.gob.pe, el observatorio de la ALT (certificado propio, no se
saltó) y la R. M. 568-2026-MINSA, que pone en consulta un reglamento nuevo del agua. Nada de eso se usa.

## Lo guardado por los alumnos

- `filtrar-no-desinfecta` suma el control c (coagulante). Un caso viejo se abre con coagulante suficiente, como era antes.
- `polimeros-adicion` suma m (monómero). Un caso viejo se abre con etileno, el único que había.
- `eutrofizacion` suma la opción «Regular»; las dos de antes siguen. Las tres mesas y sus controles no cambian.
- Ambas entradas están en `JUEGOS_CAMBIADOS` y en `VIEJOS`. La prueba carga ahora las piezas que la unidad declara.

## Decisiones tomadas (Gerson revisa después)

1. La escena `quimica-ambiente` queda con `rehacer` en esta unidad: va a «Más mesas del tema». En Recursos naturales sigue igual.
2. Su papel se repartió: arsénico, lluvia y reja quedan aquí, con sus Datos; los otros siete van a Recursos naturales.
3. Se quitaron las menciones a Juliaca y a la «cancha de fútbol»: no tenían fuente.
4. El dato de Ilo viene de un informe de la propia empresa y la tarjeta lo dice.
5. El límite de cloro es el del reglamento de 2010. Si sale el nuevo, hay que revisar la tarjeta y los ejemplos con 0,5 mg/L.
6. La condensación se muestra con un éster (R–COOH + HO–R′), sin nailon, que ya se usó en Funciones orgánicas.
7. En «Juega» de las ideas 2 y 3, la cadena de texto se cambió por un dibujo: el texto daba la respuesta de «Predice».
8. La planta, el lago y el cubo son dibujos de prueba (`nucleo/kit/piezas/quim-ambiente.js`), según M4 del plan de calidad.
9. La rapidez se toma como proporcional a la superficie solo en el ejemplo que lo declara en sus Datos.
