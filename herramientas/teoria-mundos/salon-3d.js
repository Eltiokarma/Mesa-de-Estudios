/* El salón de Mesa en 3D (app/sala/aula, sin tocarlo), para cualquier lección que empiece o termine en él.
     Salon3D.abrir(K, { json, aula, Aula, Modulo }) → { escena, mat }      `mat`: sus materiales, para bajarle la luz */
(function (root, fabrica) { root.Salon3D = fabrica(); if (typeof module === 'object' && module.exports) module.exports = root.Salon3D; })(typeof window !== 'undefined' ? window : globalThis, function () {
'use strict';
async function abrir(K, op) {
  const T = K.T, esc = new T.Scene(); let mat = null; const base = op.aula, plano = await op.json(base + 'plano.json');
  const [A, ...mod] = await Promise.all([op.Aula.malla(T, base + 'aula'), ...['fisica', 'quimica', 'razonamiento-verbal', 'razonamiento-matematico'].map(c => op.Modulo.cargar(c, { THREE: T, base }).catch(() => null))]);
  esc.add(A.grupo); mat = [A.mat]; for (const m of mod) if (m) { const s = plano.modulos[m.curso].sitio; m.grupo.position.set(s[0], 0, -s[1]); m.grupo.rotation.y = s[2] * Math.PI / 180; m.grupo.traverse(o => { if (o.material && o.material.map) mat.push(o.material); }); esc.add(m.grupo); }
  // El piso es aparte, como en la app: losetas con su luz horneada (aquí sin el encerado).
  { const [iL, iP] = await Promise.all([op.Aula.imagen(base + 'loseta.webp'), op.Aula.imagen(base + 'aula-piso.webp')]), A2 = plano.ancho / 2, L2 = plano.largo, gp = new T.BufferGeometry(); gp.setAttribute('position', new T.Float32BufferAttribute([-A2, 0, 0, A2, 0, 0, A2, 0, -L2, -A2, 0, -L2], 3)); gp.setAttribute('uv', new T.Float32BufferAttribute([-A2 / 2, 0, A2 / 2, 0, A2 / 2, L2 / 2, -A2 / 2, L2 / 2], 2)); gp.setAttribute('uv1', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); gp.setIndex([0, 1, 2, 0, 2, 3]);
    const suelo = new T.MeshBasicMaterial({ map: op.Aula.textura(T, iL, { repite: true, lineal: true, anis: 8 }), lightMap: op.Aula.textura(T, iP, { canal: 1 }), lightMapIntensity: 2 * Math.PI }); mat.push(suelo); esc.add(new T.Mesh(gp, suelo)); }
  return { escena: esc, mat };
}
return { abrir };
});
