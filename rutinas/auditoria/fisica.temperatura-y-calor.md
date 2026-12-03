# Auditoría de contenido: «Temperatura y calor» (fisica.temperatura-y-calor)

3 dic 2026. La hizo un auditor externo que no escribió la unidad (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`).
Se revisó idea por idea contra `docs/metodo/unidad/lecciones-e10-e11.md`.
- Contrato: `docs/plan-calidad.md` §3.
- Vara: `docs/molde-unidad.md`.
- Decisiones: `docs/etapa13/propuesta-fisica.md`.
- Lo que vio el lector en frío: `rutinas/frio/fisica.temperatura-y-calor.md`.

**Qué se revisó.**
- **La teoría** (`contenido/teoria/fisica/temperatura-y-calor.js`): las 6 ideas con sus momentos, los 90 ejemplos, el glosario, el laboratorio y la cabecera.
- **La pieza** `nucleo/kit/piezas/fis-calor.js` y su prueba.
- **La práctica:**
  - `plantillas/fis-calor/`: generador, casos y los 8 problemas de papel.
  - `plantillas/calorimetria/plantilla.json` y `plantillas/calor-escalas/plantilla.json`: a qué unidades sirven.
- **Lo compartido:**
  - `prediccionTC` de `nucleo/avance.js`;
  - `tyc-01` y `tyc-02` de `catalogo/pruebas/fisica.json` y `verificar.js`, con las formas recalculadas a mano;
  - la línea de `catalogo/cursos/fisica.json`.
- **La app a 390 px** con `--entera --lector`, en un servidor propio en el puerto 4583: 139 capturas de momentos y ejemplos, sin pantallas de error ni repetidas. Se sacaron de nuevo después de las correcciones.
- **Validador con `calidad: 2` simulada** en 200 semillas: al empezar, sin hallazgos; después de las primeras correcciones salieron dos reglas de 61 y 63 palabras, que se acortaron. Al cerrar, sin hallazgos.
- **`ecuaciones-ancho`** a 390 px: al empezar, 12 ecuaciones partidas en mal sitio (seis Δℓ, ΔV del cubo, el derrame del mercurio y tres de transferencia). Se partieron después del «=». Al cerrar: 66 pantallas, 574 renglones, ninguna se corta.

## Física, contra `docs/investigacion/encargo-3/A-fisica.md`

- **F11** (cambio de fase a temperatura fija): la condición dice sustancia pura, presión fija y las dos fases juntas. La Predice de Juliaca (doblar el fuego no sube los 87 °C) está bien.
- **F12** (dilatación): la condición pide sólido de material parejo, libre y cambio chico; la placa con agujero crece entera (el agujero también). Bien.
- **F36** (kelvin): 273,15 en la regla, 273 en las cuentas con aviso; «kelvin» sin «grado». Bien.
- **Calorimetría sin pérdidas:** el «Vale si» pide recipiente aislado; un recipiente que se calienta entra como un cuerpo más. Bien.
- **Calor y temperatura no se confunden:** Lee y Mira de la idea 3 los separan; el texto de la Predice decía que la arena «guarda» poco calor. Se cambió (M5).
- **Juliaca a 0,62 atm y 87 °C:** igual que en `quimica.gases` y `quimica.liquidos`.
- **Seguridad:** nada invita a tocar cosas calientes ni a calentar recipientes cerrados. La baranda y la banca están a 8 °C; el termo está abierto.

## Hechos de «En el mundo» (fuente primaria)

`WebFetch` no llega a los dominios de las fuentes. Cada hecho se comprobó con búsquedas acotadas al dominio primario.

| Idea | Hecho | Verificación |
| --- | --- | --- |
| escalas | NASA: 1,5 °C de calentamiento son 2,7 °F | NASA Climate: «1.5 °C (2.7 °F)». Se cumple. El texto del Acuerdo de París decía «no más de 1,5 °C»; el acuerdo dice «muy por debajo de 2 °C y, si se puede, 1,5 °C». Se ajustó (M6) |
| dilatacion | La torre Eiffel crece unos 15 cm en verano | Sitio oficial de la torre: hasta 15 cm por el lado al sol. La altura decía «unos 300 m»; son unos 330 m. Se ajustó |
| calor-especifico | Atwater y las calorías de la comida | USDA/Atwater (1896–1900): quemó la comida en una bomba calorimétrica y **restó lo que el cuerpo no aprovecha** (4 kcal/g en proteína, no 5,65). El texto daba los 4 kcal/g como medidos al quemar. Se ajustó (M6) |
| cambio-de-fase | Riego contra heladas: el agua que se congela suelta 80 cal/g | UF/IFAS: se riega toda la noche, sin cortar, hasta que el hielo empieza a derretirse en la mañana. El texto decía «hasta que sale el sol». Se ajustó |
| equilibrio-mezcla | Dewar y el termo (1892) | Royal Institution: Dewar lo hizo para guardar gases vueltos líquidos; sacó el aire y, poco después, plateó el vidrio. El texto ponía el plateado desde el inicio. Se ajustó |
| transferencia | El océano se lleva cerca del 90 % del calor de más | NASA/NOAA: «about 90 %». Se cumple; la frase decía que el océano lo «guarda». Se dejó «recibió casi todo el calor de más» |

## Cuentas rehechas aparte

- **Los 90 ejemplos**, a mano, desde el enunciado y los datos visibles: todos bien. Los distractores de nivel 3 también, con su error. «De hielo a vapor» daba los cuatro tramos sin sacarlos (M7).
- **«Ahora tú» y «Así se resuelve»**, 200 semillas por idea, con un script propio que lee los números del enunciado y calcula aparte: sin fallas en la correcta. En las incorrectas salieron M1 a M3.
- **El reparto de la correcta**: en la idea 5, tipo 1, la correcta era 0,2 en el 55 % de las semillas (M4).
- **`fis-calor`**: semillas muestreadas de cada tipo; el caso 25 de `casos.json` se rehízo a mano tras el cambio de metalC (0,15 cal/(g·°C), 400 g a 150 °C con 200 g de agua a 20 °C dan 50 °C).
- **`tyc-01` y `tyc-02`**, con sus dos formas: correctas y errores bien (rieles de 15 y 12 m; 5,4 °F→3 °C de 98,6 a 104 °F; 2 °C de 97,7 a 101,3 °F).

## Hallazgos

### Graves (un alumno aprende algo falso o no puede leerlo)

Ninguno.

### Medias (el alumno se traba o duda)

| # | Lección | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | L15 | idea 3, «Ahora tú» en J | Una opción «0 J/(kg·°C)» (error invertido redondeado a cero) y otra «20 °C más», un error inventado | Errores reales: gramos sin pasar a kg, sin ΔT (CE-SIN-DT) y con la temperatura final en vez del cambio. El enunciado avisa las unidades en Datos |
| M2 | L15 | idea 2, «Ahora tú» | La opción de metros sin pasar salía «0,001 mm» | Va con todos sus decimales |
| M3 | L15 | `fis-calor` | Lo mismo en la práctica: «0,0003 J/(kg·°C)», «0 h», «0,001 mm» | Cada error trae su formato; si se redondea, dice «unos». Se quitó CE-INV. Prueba: cada opción muestra su valor exacto o «unos» |
| M4 | L13 | idea 5 y `fis-calor` metalC | La correcta era 0,2 en más de la mitad de las semillas | La c del metal sale de una lista y no pasa de un tercio. Prueba en las dos |
| M5 | calor ≠ temperatura | idea 3, Predice | «la arena guarda poco calor» | «cede poco calor por cada grado que baja» |
| M6 | L19 | «En el mundo» | Dewar, Atwater, París y el riego decían algo que la fuente no dice | Ajustados (tabla de arriba) |
| M7 | L1 | idea 4, «De hielo a vapor» | Los cuatro tramos aparecían sin sacarse | Cada tramo con su cuenta y la suma al final |
| M8 | L7 | las seis Predice | El `siFuera` no daba el valor que saldría | Cada uno dice su número (50 °F, 10 °F, unos 5,6 °F, 30 °C…) |
| M9 | L2 | `tyc-01`, `tyc-02` | Los enunciados mostraban «ℓ_0», «ΔT_F», «T_C» crudos (la prueba no pasa por `conSub`) | «ℓ₀» y la conversión dicha en palabras |
| M10 | ancho | 12 ecuaciones | Se partían en mal sitio a 390 px | Partidas después del «=» |

### Menores

- «Los mismos 2000 cal» → «Las mismas 2000 cal»; concordancias de «hierven/evaporarlos».
- El tecnopor salía con una k sin fuente: se quitó.
- `fis-calor` escribía «ℓ_0» y «V_0»: la app no pasa a subíndice la ℓ. Ahora van ℓ₀ y V₀.
- Los miles de cuatro cifras van a veces con espacio (2 000) y a veces sin él (2000). No se tocó: es de toda la app.
- En la escena del termo, la masa va en carmín junto a la temperatura. Se dejó: el rótulo es «200 g a 80 °C» y la tarjeta lo separa.

## Lo que está bien y hay que copiar al molde

- La Predice de Juliaca (doblar el fuego) se responde razonando y engancha con Química.
- Cada distractor de los ejemplos viene de un error con nombre (escalas, dilatación, calor específico, mezcla, fase, transferencia).
- La curva de fase al lado de la olla: el alumno ve la meseta mientras el hielo se funde.
- La regla de cada idea dibuja el mismo caso de Mira y de la Predice (prueba propia).

## Reglas que faltan en el validador

| Regla | Qué mira | ¿Automática? |
| --- | --- | --- |
| `opcion-exacta` | Cada opción incorrecta muestra el valor de su error, o «unos» si lo redondea; nunca «0» por redondeo | Sí. Está como prueba propia en la teoría y en `fis-calor` |
| `correcta-repetida` | Ningún valor correcto en más de un tercio de las semillas | Sí. Prueba propia aquí |
| `guion-crudo` en pruebas y papel | «_» en los enunciados de `catalogo/pruebas` y `papel.json` | Sí |
| `rotulo-junto-a-escala` | Una lectura en un termómetro o eje, pegada a un número de su escala | Sí, en la prueba de la pieza |

## Correcciones (3 dic)

Todo lo medio quedó corregido, y lo que marcó el lector en frío también (ver `rutinas/frio/fisica.temperatura-y-calor.md`, «Correcciones de la ronda 1»). Cada cambio con prueba que falla con la versión anterior:
- `temperatura-y-calor.test.js`: opciones con su valor exacto o «unos» (400 semillas), «Ahora tú» de J rehecho, figuras que caben sin encimarse.
- `fis-calor/generador.test.js`: valor exacto de cada alternativa; metalC sin correcta repetida.
- `fis-calor.test.js` (pieza): la lectura del termómetro no queda pegada a un número de su escala; el eje Q tiene números; la potencia de la pared va en su recuadro, lejos de la flecha; baranda con barrotes, perno, termo con boca, bloque en relieve y cocinero con la radiación llegando a la cara.
- `nucleo/avance.test.js`: la migración de la etapa 13 borra una vez las predicciones viejas de Temperatura y calor.

Se corrieron: la prueba de la unidad y la pieza (24), las tres plantillas y las pruebas del catálogo (188), `nucleo/avance.test.js` (69), `contenido/teoria/teoria.test.js` (la unidad en verde; las cinco fallas son de otras unidades en curso: álgebra, aritmética, geometría y trigonometría), `papel-reglas` sin avisos de `fis-calor`, el validador con `calidad: 2` sin hallazgos, `ecuaciones-ancho` sin cortes y `npm run catalogo`.

**Decidido por la sesión (Gerson revisa después):**
- **Los dibujos nuevos son de prueba:** baranda, termo, bloque de fierro, perno y cocinero.
- **El Juega de escalas muestra los °F** que la Predice pregunta después en otro caso (30 °C). Se dejó: la Predice pide el cambio, no la lectura.
- **El grosor de la pared va en metros** en todo (deslizador, dibujo y cuentas).
- **La app no pasa por `conSub`** los enunciados de papel y de la prueba del tema, y `conSub` no toma la ℓ. Es de la app; aquí se evitó escribiendo los subíndices en Unicode.
