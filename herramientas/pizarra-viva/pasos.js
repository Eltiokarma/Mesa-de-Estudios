// Qué se cuenta y dónde se pregunta. Las frases son las del ejercicio 3 ya grabado; las que empiezan con «~» son momentos en que Tilo trabaja callado.
window.PASOS = {
  partes: ['La situación', 'Las fuerzas', 'Metro a metro', 'La rapidez', '¿Y de subida?'], ini: ['k1', 'l1', '~energia', 'n1', 'p1'], cierre: 'En la rampa el peso sí hace trabajo, y aprieta menos que en lo plano.',
  enunciado: 'Un cajón de <b>20 kg</b> parte del reposo y resbala <b>2 m</b> por una rampa inclinada <b>37°</b>. El coeficiente de rozamiento entre el cajón y la rampa es <b class="i">0,25</b>. ¿Con qué rapidez llega abajo? (g = 10 m/s²; sen 37° ≈ 0,6; cos 37° ≈ 0,8)',
  pasos: [
    { d: ['k1', 'k2', 'k3', 'l1', 'l2', 'l3', 'l3b', 'l3c', 'l3d', 'l5c', 'l4', 'l5', 'l5b', '~limpia', 'l5d'] },
    { op: 's', preg: 'Si aplanamos la rampa, ¿qué pasa con la parte que aprieta?', ops: [['menos', 'Se achica'], ['mas', 'Crece'], ['igual', 'Sigue igual'], ['ns', 'No sé']], ok: 'mas', luego: ['l6', 'l7', 'l8'] },
    { op: 'l', preg: '¿Con cuánto frena el rozamiento?', ops: [['50', '50 N'], ['30', '30 N'], ['40', '40 N'], ['ns', 'No sé']], ok: '40', luego: ['~energia', 'm1', 'm2', 'm3', 'm4'] },
    { btn: 'Ahora, la rapidez' }, { d: ['n1'] },
    { op: 'n', preg: '¿Con qué rapidez llega abajo?', ops: [['4', '4 m/s'], ['16', '16 m/s'], ['49', '4,9 m/s'], ['ns', 'No sé']], ok: '4', luego: ['~sube', 'p1', 'p2', '~casos', 'p3', 'p3b', 'p4'] }],
};
