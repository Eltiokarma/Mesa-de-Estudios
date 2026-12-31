/* Faroles de palitos y papel que se abren en caras sueltas y se cierran. La forma sale de app/pizarra/cosas-farol.js (`F`): vértices, caras y, por cada arista, sus dos caras.
   Cada cara lleva sus propios lados. Sueltos se ven dos por palito, uno en cada cara; cuando los dos se juntan caen en el mismo sitio y queda un palito. Nada de eso está dibujado a mano.
     Solidos3D.abrir(K, Lu) → { farol(S, { L, base, papel, escala }) → { g, S, orden, mueve(q), medio(arista), cara(i), arriba } }
   q: { pega: cuántos pares ya se pegaron, de 0 a todos (con `base`: primero corren las caras hasta la base, después suben) · abre: de 0 a 1, a la rejilla de `reja` · gira ·
        cuenta: cuántos lados ya se contaron, o por cara, cuenta(cara) · luz · papel: qué tan opaco · palo(arista) y cara(i): cuánto se prende cada uno } */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Solidos3D = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
const PI = Math.PI, COLOR = { lado: '#d92f74', palito: '#ea9430', suelto: '#b98a4a', nudo: '#fbeccb' };
/** En qué orden se pegan los pares: los de la base y después los que suben. */
const ordenDe = (S, base) => (base === undefined ? S.as.map((_, i) => i) : [...S.as.keys()].sort((a, b) => S.as[b].caras.includes(base) - S.as[a].caras.includes(base) || a - b));
function abrir(K, Lu) {
  const T = K.T, v3 = K.v3, lim = K.lim, su = K.suave, tex = Lu.papel(), RO = .0062, gp = K.palo(1, 1, 12), gn = K.bola(.0098, 12), O = new T.Object3D(), c = new T.Color(), Cl = Object.fromEntries(Object.entries(COLOR).map(([k, x]) => [k, new T.Color(x)])), blanco = new T.Color('#fffbe9'), viva = new T.Color('#ffd23a');
  function farol(S, o) {
    const g = new T.Group(), b = o.base, n = S.cs.length, piso = b === undefined ? 0 : -S.vs[S.cs[b][0]][1], pt = i => v3(...S.vs[i]).add(v3(0, piso, 0)), D = .0125, uL = { value: .1 }, orden = ordenDe(S, b), lug = []; orden.forEach((a, i) => { lug[a] = i; });
    const caras = S.cs.map((l, i) => {
      const p = l.map(pt), m = p.reduce((s, q) => s.add(q), v3()).multiplyScalar(1 / p.length), x = p[1].clone().sub(p[0]).normalize(), z = x.clone().cross(p[2].clone().sub(p[0])).normalize(), y = z.clone().cross(x), q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)), pl = p.map(k => [k.clone().sub(m).dot(x), k.clone().sub(m).dot(y)]), inr = -pl[0][1], C = { i, m, q, pl, inr, lados: l.map((a, k) => S.as.findIndex(e => e.lados.some(([f, j]) => f === i && j === k))) };
      if (b !== undefined && i !== b) { const e = S.as.find(e2 => e2.caras.includes(i) && e2.caras.includes(b)), A = pt(e.a), B = pt(e.z), M = A.clone().add(B).multiplyScalar(.5), cb = S.cs[b].map(pt).reduce((s, k) => s.add(k), v3()).multiplyScalar(1 / S.cs[b].length), fu = M.clone().sub(cb).normalize(), w = m.clone().sub(M).normalize(); Object.assign(C, { M, fu, eje: fu.clone().cross(v3(0, 1, 0)), phi: Math.atan2(w.y, w.dot(fu)) }); }
      return C;
    }); let k = 0; for (const C of [...caras].sort((a, d) => (d.i === b) - (a.i === b))) if (C.i !== b) C.pet = k++; const pet = k; let w = 0; for (const C of caras.slice().sort((a, d) => (a.i === b ? -1 : a.i) - (d.i === b ? -1 : d.i))) { C.n0 = w; w += C.pl.length; }
    // El papel: un triángulo o un cuadrado por cara, con la luz de adentro.
    const hoja = pl => { const s = new T.Shape(); pl.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const ge = new T.ShapeGeometry(s), q = ge.attributes.position, x0 = Math.min(...pl.map(a => a[0])), x1 = Math.max(...pl.map(a => a[0])), y0 = Math.min(...pl.map(a => a[1])), y1 = Math.max(...pl.map(a => a[1])), uv = new Float32Array(q.count * 2); for (let i = 0; i < q.count; i++) uv.set([(q.getX(i) - x0) / (x1 - x0), (q.getY(i) - y0) / (y1 - y0)], i * 2); ge.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return ge; };
    const mt = new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide, transparent: true }); mt.onBeforeCompile = s => { s.uniforms.uLuz = uL; s.fragmentShader = 'uniform float uLuz;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uLuz;'); }; mt.customProgramCacheKey = () => 'papel-farol';
    const tipos = [3, 4].map(q => caras.filter(C => C.pl.length === q)).filter(l => l.length).map(l => { const m = new T.InstancedMesh(hoja(l[0].pl), mt, l.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = 2; l.forEach((C, i) => { C.hoja = m; C.h = i; C.col = new T.Color(o.papel[(o.tono ? o.tono(C.i) : C.i) % o.papel.length]); m.setColorAt(i, C.col); }); g.add(m); return m; });
    const palos = new T.InstancedMesh(gp, new T.MeshPhongMaterial({ color: '#ffffff', shininess: 40, specular: '#4a4038', emissive: '#1a120a' }), S.lados), nudos = new T.InstancedMesh(gn, new T.MeshLambertMaterial({ color: COLOR.nudo }), S.vs.length); palos.castShadow = true; palos.frustumCulled = nudos.frustumCulled = false; for (let i = 0; i < S.lados; i++) palos.setColorAt(i, Cl.palito); g.add(palos, nudos);
    const F = new T.Matrix4(), q2 = new T.Quaternion(), p2 = v3(), q3 = new T.Quaternion(), arr = v3(0, 1, 0), plano = new T.Quaternion().setFromAxisAngle(v3(1, 0, 0), -PI / 2), uno = v3(1, 1, 1), medios = S.as.map(() => v3()), centros = caras.map(() => v3()); let clave = '';
    const W = { g, S, orden, pares: S.as.length, medio: i => medios[i], cara: i => centros[i],
      mueve(q) {
        const todos = S.as.length, pega = q.pega === undefined ? todos : q.pega, ab = q.abre || 0, gi = q.gira || 0, esc = o.escala || 1, cu = typeof q.cuenta === 'function' ? caras.map(C => q.cuenta(C.i)) : caras.map(C => lim((q.cuenta || 0) - C.n0, 0, C.pl.length)); uL.value = .08 + .75 * (q.luz || 0); mt.opacity = q.papel === undefined ? 1 : q.papel; mt.depthWrite = mt.opacity > .85;
        const pa = S.as.map((_, i) => (q.palo ? q.palo(i) : 0)), ca = caras.map(C => (q.cara ? q.cara(C.i) : 0)), ll = [pega, ab, gi, ...cu, ...pa, ...ca, ...(q.reja || [])].map(x => (+x).toFixed(4)).join(); if (ll === clave) return; clave = ll;
        // Cuánto se cerró: primero cada cara corre hasta la base y se pega; después suben todas y se pegan entre ellas.
        const sube = b === undefined ? 1 : su(lim((pega - pet) / .62, 0, 1)), junto = a => { if (b === undefined) return lim(1 - Math.max(...S.as[a].caras.map(i => llega(i))) * 25, 0, 1); const j = lug[a]; return j < pet ? lim((pega - j - .7) / .3, 0, 1) : j === pet ? lim((pega - j - .66) / .3, 0, 1) : lim((pega - j - .15) / .7, 0, 1); }, llega = i => su(lim(ab * 1.7 - .7 * i / (n - 1), 0, 1)), fus = S.as.map((_, i) => junto(i));
        q3.setFromAxisAngle(arr, gi);
        for (const C of caras) {
          p2.copy(C.m); q2.copy(C.q); const f = lim(sube, 0, 1);
          if (C.M) { const ap = 1 - su(lim((pega - C.pet) / .74, 0, 1)); q2.setFromAxisAngle(C.eje, C.phi * (f - 1)); p2.sub(C.M).applyQuaternion(q2).add(C.M).addScaledVector(C.fu, .062 * ap); p2.y += .0035 + .028 * Math.sin(PI * ap); q2.multiply(C.q); } else if (b !== undefined) p2.y += .0035;
          if (b === undefined) { p2.applyQuaternion(q3); q2.premultiply(q3); if (ab > 0) { const u = llega(C.i), R = q.reja, L2 = o.L, co = C.i % 5, fi = C.i / 5 | 0, D2 = v3(R[0] + (co - 2) * (L2 + .034), R[1] + .005, R[2] + (fi - 1.5) * (L2 * .866 + .034) + L2 * .144); p2.lerp(D2, u); p2.y += .16 * Math.sin(PI * u); p2.x += .07 * Math.sin(2 * PI * u); q2.slerp(plano, u); } } else if (gi) { p2.applyQuaternion(q3); q2.premultiply(q3); }
          F.compose(p2, q2, uno); centros[C.i].copy(p2).multiplyScalar(esc); const mf = C.lados.reduce((s, a) => s + fus[a], 0) / C.lados.length, e = 1 - D / C.inr * (1 - .9 * mf); O.matrix.copy(F).scale(v3(e, e, 1)); if (esc !== 1) O.matrix.premultiply(new T.Matrix4().makeScale(esc, esc, esc)); C.hoja.setMatrixAt(C.h, O.matrix); c.copy(C.col).lerp(blanco, .5 * ca[C.i]).multiplyScalar(1 + .75 * ca[C.i]); C.hoja.setColorAt(C.h, c);
          C.pl.forEach((A, k2) => { const a = C.lados[k2], u = fus[a], z = 1 - D / C.inr * (1 - u), B = C.pl[(k2 + 1) % C.pl.length], P0 = v3(A[0] * z, A[1] * z, .002).applyMatrix4(F), P1 = v3(B[0] * z, B[1] * z, .002).applyMatrix4(F), otro = S.as[a].lados[0][0] !== C.i, vi = lim(cu[C.i] - k2, 0, 1), gr = RO * (1 + .3 * u + .7 * pa[a] + .55 * Math.sin(PI * vi)) * (otro && u > .985 ? 1e-3 : 1); if (esc !== 1) { P0.multiplyScalar(esc); P1.multiplyScalar(esc); } if (!otro || u < .5) medios[a].copy(P0).add(P1).multiplyScalar(.5);
            palos.setMatrixAt(C.n0 + k2, K.entre(P0.toArray(), P1.toArray(), gr * esc)); c.copy(Cl.suelto).lerp(Cl.lado, vi).lerp(Cl.palito, u); if (pa[a] > 0) c.lerp(viva, .75 * pa[a]); palos.setColorAt(C.n0 + k2, c); });
        }
        S.vs.forEach((_, i) => { let u = 1; S.as.forEach((e, k2) => { if (e.a === i || e.z === i) u = Math.min(u, fus[k2]); }); const p = pt(i); if (gi) p.applyQuaternion(q3); O.matrix.makeScale(...[1, 1, 1].map(() => Math.max(1e-4, u) * esc)); O.matrix.setPosition(p.multiplyScalar(esc)); nudos.setMatrixAt(i, O.matrix); });
        for (const m of [...tipos, palos, nudos]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
      } };
    return W;
  }
  return { farol };
}
return { abrir, ordenDe, COLOR };
});
