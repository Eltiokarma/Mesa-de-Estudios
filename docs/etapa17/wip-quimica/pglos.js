
  // =====================================================================================================================
  // ---------- Glosario (docs/teoria.md §4d): las palabras que la unidad estrena en el curso ----------
  const GLOS_TODO = [
    // Idea 1
    { idea: 'pila-galvanica', termino: 'pila', formas: ['pila', 'pilas', 'celda galvánica', 'celdas galvánicas'], simple: 'Un aparato que saca corriente eléctrica de una reacción química.',
      def: 'Aparato en el que una reacción redox que ocurre sola da corriente eléctrica por un circuito.',
      ejemplos: ['La de zinc y cobre del laboratorio, con sus dos vasos.', 'La pila alcalina de un control remoto.', 'La batería de un celular, mientras se descarga.'], ver: ['electrodo', 'ánodo', 'cátodo'] },
    { idea: 'pila-galvanica', termino: 'electrodo', formas: ['electrodo', 'electrodos'], simple: 'La pieza de metal o de grafito por donde entra o sale la corriente.',
      def: 'Pieza conductora, casi siempre un metal o grafito, en cuya superficie ocurre la oxidación o la reducción.',
      ejemplos: ['La lámina de zinc de una pila.', 'La barra de grafito de una electrólisis.', 'La cuchara que se cubre de cobre en un baño.'], ver: ['ánodo', 'cátodo'] },
    { idea: 'pila-galvanica', termino: 'ánodo', formas: ['ánodo', 'ánodos'], simple: 'El electrodo donde una sustancia pierde electrones.',
      def: 'Electrodo donde ocurre la oxidación. En una pila es el polo negativo; en una electrólisis, el positivo.',
      ejemplos: ['El zinc de la pila de zinc y cobre: Zn → Zn²⁺ + 2 e⁻.', 'El magnesio de una pila de magnesio y plata.', 'La barra donde sale cloro al electrolizar sal fundida.'], ver: ['cátodo', 'oxidación'] },
    { idea: 'pila-galvanica', termino: 'cátodo', formas: ['cátodo', 'cátodos'], simple: 'El electrodo donde una sustancia gana electrones.',
      def: 'Electrodo donde ocurre la reducción. En una pila es el polo positivo; en una electrólisis, el negativo.',
      ejemplos: ['El cobre de la pila de zinc y cobre: Cu²⁺ + 2 e⁻ → Cu.', 'La cuchara que se cubre de metal en un baño.', 'La barra donde sale hidrógeno al electrolizar agua.'], ver: ['ánodo', 'reducción'] },
    { idea: 'pila-galvanica', termino: 'puente salino', formas: ['puente salino', 'puentes salinos'],
      def: 'Tubo con una sal disuelta que une las dos disoluciones de una pila y cierra el circuito.',
      ejemplos: ['Un tubo en U con KNO₃ disuelto.', 'Una tira de papel de filtro mojada en agua con sal.', 'Sin él, el voltímetro de la pila marca cero.'], ver: ['pila'] },
