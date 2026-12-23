# Propuesta: quimica.funciones-organicas (tanda B2, 23 dic 2026)

Unidad rehecha en `contenido/teoria/quimica/funciones-organicas.js` (0.3.0). Sin `calidad: 2`: la marca espera la
auditoría. Los ids de la unidad, de las seis ideas y de las tres mesas, las preguntas de «Predice» y los ids de sus
opciones no cambian, así que el avance guardado sigue valiendo (no hace falta tocar `nucleo/avance.js`).

## Las seis ideas

| id | La idea, en una frase |
|---|---|
| `alcohol-fenol-eter` | El mismo O da alcohol, fenol o éter según sus vecinos; un alcohol es primario, secundario o terciario. |
| `aldehido-cetona` | Carbono del C=O con H: aldehído; con dos carbonos vecinos: cetona. |
| `acido-ester` | El ácido lleva OH junto al C=O; el éster, un O unido a otro carbono. Ácido + alcohol da éster y agua. |
| `amina-amida-nitrilo` | La familia sale del carbono vecino del N: sin C=O, con C=O o con triple enlace. |
| `isomeria-funcion` | Misma fórmula y otro grupo: isómeros de función (frente a posición y cadena). |
| `nombrar-monofuncional` | Cadena con el grupo, número menor y sufijo. |

## Letras, colores y notación

- Grupo funcional turquesa (c-i), oxígeno rojo (c-h), nitrógeno naranja (c-o), localizador verde (c-d), lo que mira el
  conteo violeta (c-f). Los mismos que ya traía la unidad.
- Letras: R, R′, C, H, O, N. «Ar» se explica en la condición de la regla 1 (dos letras no entran en la tabla).
- Semidesarrolladas con guion corto de enlace; localizador antes del sufijo (propan-2-ol, pentan-2-ona), sin número
  cuando solo cabe una posición (propanona, butanona) y en -al, -oico, -amida y -nitrilo. Éster «-ato de -ilo».

## Misión y predicción

| idea | misión | «Predice» (la correcta) |
|---|---|---|
| 1 | Llevar el OH a un anillo aromático | El ciclohexanol: alcohol |
| 2 | C=O entre dos carbonos, en tres carbonos | C=O en un anillo: cetona |
| 3 | La molécula con un O unido a otro carbono | Ácido + alcohol: sale agua |
| 4 | El N junto a un C=O | Propanamida: amida, no amina |
| 5 | El par con dos O en cada molécula | El éter hierve mucho antes que el etanol (la opción ya no trae el −24 °C) |
| 6 | OH en el carbono 4 y numerar por el lado corto | La cadena principal lleva el OH |

Las seis traen dos «Datos» con las reglas que hacen falta para decidir.

## Práctica: plantilla nueva `funciones-organicas-practica`

Motor, generador, 18 casos escritos a mano, pruebas con lector propio de fórmulas y nombres, y papel de 8 problemas.
Tres tipos por idea (nivel 1, 2 y 3): familia / clase de alcohol / contar grupos con O · carbonilo / del nombre a la
fórmula / fórmula molecular · ácido o éster / nombre del éster / sus partes · familia con N / clase de amina / contar ·
pares de función / tipo de isomería / hallar el isómero · nombre de alcohol / de cualquier función / ramificado.
«Así se resuelve» y «Ahora tú» salen de este motor con listas separadas. La idea 5 no usa los cuatro pares en «Así se
resuelve»: no caben en el enunciado.

## «En el mundo»: fuentes abiertas

| idea | dato | URL | frase que lo respalda | abierta |
|---|---|---|---|---|
| 1 | Gasohol con 7,8 % de etanol anhidro desnaturalizado | https://cdn.www.gob.pe/uploads/document/file/5969281/5137341-decreto-supremo-n-021-2007-em.pdf | «será de 7,8% (siete coma ocho por ciento) y se le denominará Gasohol» | sí |
| 2 | El cinamaldehído da el sabor y olor a la canela | https://pubchem.ncbi.nlm.nih.gov/compound/637511 | «Cinnamaldehyde is the aldehyde that gives cinnamon its flavor and odor.» | sí (vista de datos de PubChem) |
| 3 | Diesel B5 (95/5) obligatorio desde 2011; biodiesel = ésteres | el mismo decreto | «A partir del 1 de enero de 2011 la comercialización de Diesel B5 será obligatoria»; «ésteres mono-alquílicos de ácidos grasos» | sí |
| 4 | El nailon es una poliamida; ropa y sogas | https://openstax.org/books/organic-chemistry/pages/21-9-polyamides-and-polyesters-step-growth-polymers | «from clothing to tire cord to ropes» | sí |
| 5 | Glucosa (aldehído) y fructosa (cetona), isómeros; azúcar de mesa | https://openstax.org/books/biology-2e/pages/3-2-carbohydrates | «Glucose and galactose are aldoses, and fructose is a ketose.» | sí |
| 6 | La IUPAC 2013 mantiene «ácido acético» como nombre preferido | https://iupac.qmul.ac.uk/BlueBook/P6.html (P-65.1.1.1) | «CH3-COOH acetic acid (PIN) ethanoic acid» | sí |

## Decisiones tomadas (Gerson revisa después)

1. `molecula-grande` y `nombre-polifuncional` (moléculas con varios grupos) quedan con `rehacer` para esta unidad: van a
   «Más mesas del tema». Siguen iguales en biomoléculas e hidrocarburos. La escena vieja `funciones-organicas`, igual.
2. La nomenclatura se queda en compuestos con un solo grupo, con ramas metil y etil.
3. La prueba del curso suma `qui-32` y `qui-33` en reserva.
4. El decreto del gasohol es de 2007 y tiene cambios posteriores: el texto dice «el reglamento de 2007 fijó».
