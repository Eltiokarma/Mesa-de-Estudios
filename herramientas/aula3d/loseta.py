"""La loseta del piso: tablillas de madera de 2 × 2 m que se repiten. Va normalizada (media 0,5): el tono lo pone la luz horneada."""
import sys, numpy as np
from PIL import Image, ImageFilter
N = 1024; r = np.random.default_rng(3); a = np.ones((N, N, 3), np.float32); fil = 28; hf = N / fil
yy = np.arange(N)
def veta(w, h):
    n = r.normal(size=(max(2, h), max(2, w // 40))); n = np.asarray(Image.fromarray(n.astype(np.float32)).resize((w, h), Image.BICUBIC)); m = r.normal(size=(max(2, h // 6), max(2, w // 120))); return n * .035 + np.asarray(Image.fromarray(m.astype(np.float32)).resize((w, h), Image.BICUBIC)) * .06
for i in range(fil):
    y0, y1 = round(i * hf), round((i + 1) * hf); x = -int(r.integers(0, 260))
    cortes = [x]
    while cortes[-1] < N: cortes.append(cortes[-1] + int(r.integers(230, 420)))
    cortes = [c for c in cortes[1:] if c < N - 60 and c > 60]; xs = [0] + cortes + [N]; tonos = [r.normal(1, .075) for _ in xs[:-1]]; tonos[-1] = tonos[0]   # empalma de lado a lado
    for j in range(len(xs) - 1):
        w, h = xs[j + 1] - xs[j], y1 - y0; t = tonos[j] + veta(w, h); c = np.array([1, 1 + .02 * r.normal(), 1 + .04 * r.normal()]); a[y0:y1, xs[j]:xs[j + 1]] = t[..., None] * c
        if j: a[y0:y1, xs[j] - 1:xs[j] + 1] *= .62
    a[y0:y0 + 1] *= .6; a[y1 - 1:y1] *= .8
a /= a.mean((0, 1)); Image.fromarray((np.clip(a * .5, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6)).save(sys.argv[1], quality=78, method=6)
