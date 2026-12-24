"""Cuts the PraniMedix logo into layers (ring + one per animal) and makes the web-size brand images.
Run again only when a logo file changes:  python tools/make_brand_images.py "../LOGO" public/img"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd

src, out = sys.argv[1:3]
full = Image.open(os.path.join(src, 'PraniMedix.png')).convert('RGBA')
logo = full.resize((1024, 1024), Image.LANCZOS)  # half size keeps this quick and is still sharper than the page needs
a = np.array(logo).astype(int)
r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
solid = al > 40
rows = np.where(solid.any(1))[0]
# the gap between emblem and lettering
gap = next(y for y in range(700, 900) if not solid[y].any())
word_top = next(y for y in range(gap, 1024) if solid[y].any())
emblem = np.zeros_like(solid); emblem[:gap] = solid[:gap]
ys, xs = np.where(emblem)
side = max(np.ptp(xs), np.ptp(ys)) + 30
cx, cy = (xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2
box = (cx - side // 2, cy - side // 2, cx - side // 2 + side, cy - side // 2 + side)

def seeds(mask, pick):
    lab, n = nd.label(mask & emblem)
    size = np.bincount(lab.ravel())
    parts = [(int(size[i]), nd.center_of_mass(lab == i), i) for i in range(1, n + 1) if size[i] > 1000]
    m = np.zeros_like(mask)
    for s, (y, x), i in parts:
        if pick(x, y): m |= lab == i
    return m, [(s, int(x), int(y)) for s, (y, x), i in parts]

orange, p1 = seeds((r > 180) & (g < 150) & (b < 90), lambda x, y: True)
dark, p2 = seeds((r < 60) & (g < 110) & (b < 90) & (g > b), lambda x, y: True)
light, p3 = seeds((abs(r - 107) < 30) & (abs(g - 158) < 30) & (abs(b - 90) < 34), lambda x, y: x < 400)
blue, p4 = seeds((r < 90) & (g > 100) & (g < 170) & (b > 150), lambda x, y: y > 500 and x < 800)
print('orange', p1, 'dark', p2, 'light', p3, 'blue', p4)
# the dark animals touch the dark ring and the swoosh of the logo: cut them apart there
yy, xx = np.mgrid[0:1024, 0:1024]
gy, gx = np.where((g > 150) & (r < 170) & (b < 90) & solid & (abs(xx - 512) < 110) & (abs(yy - 560) < 110))
ccx, ccy = (gx.min() + gx.max()) / 2, (gy.min() + gy.max()) / 2
from_centre = np.hypot(xx - ccx, yy - ccy)
print('centre', ccx, ccy, 'dark ring', [int(v) for v in np.where(dark[int(ccy), int(ccx):])[0][[0, -1]]])
RING = 162
dark &= (xx < 536) & ((from_centre > RING) | (yy > ccy + 45))
layers = {'livestock': orange, 'pet': dark, 'poultry': light, 'fish': blue}
rest = emblem.copy()
owner = np.zeros(solid.shape, int)
for i, m in enumerate(layers.values(), 1): owner[nd.binary_fill_holes(m)] = i
# every animal also takes its own white outline: pixels near it that are white or blended with white
dist = [nd.distance_transform_edt(owner != i) for i in range(1, 5)]
near = np.argmin(dist, 0) + 1; d = np.min(dist, 0)
whiteish = (r > 200) & (g > 200) & (b > 200)
owner = np.where((owner == 0) & (d < 14) & (whiteish | (d < 2)), near, owner)

def save(mask, name, size=900):
    px = a.copy(); px[..., 3] = np.where(mask, al, 0)
    im = Image.fromarray(px.astype('uint8'), 'RGBA').crop(box).resize((size, size), Image.LANCZOS)
    im.save(os.path.join(out, name + '.webp'), quality=88, method=4); return im
ims = {n: save(emblem & (owner == i), 'ring-' + n) for i, n in enumerate(layers, 1)}
ims['base'] = save(emblem & (owner == 0), 'ring-base')
save(emblem, 'ring-all')  # shown until an animal is chosen, so no cut line is ever visible
whole = save(emblem, 'emblem', 480)
whole.resize((192, 192), Image.LANCZOS).save(os.path.join(out, 'icon-192.png'))
whole.resize((48, 48), Image.LANCZOS).save(os.path.join(out, 'favicon.png'))
touch = Image.new('RGB', (180, 180), 'white'); t = whole.resize((164, 164), Image.LANCZOS); touch.paste(t, (8, 8), t); touch.save(os.path.join(out, 'apple-touch-icon.png'))

# lettering, plus a copy whose dark green reads on dark backgrounds
def word(im, name):
    A = np.array(im.convert('RGBA')); m = A[..., 3] > 40
    y0 = word_top * 2 - 6; ys, xs = np.where(m[y0:]); c = im.crop((xs.min(), y0 + ys.min(), xs.max() + 1, y0 + ys.max() + 1))
    h = 72; c = c.resize((round(c.width * h / c.height), h), Image.LANCZOS); c.save(os.path.join(out, 'word-' + name + '.webp'), quality=92, method=4)
    B = np.array(c.convert('RGBA')).astype(int); gm = B[..., 0] < B[..., 1] + 10
    B[gm, :3] = (238, 243, 232); Image.fromarray(B.astype('uint8'), 'RGBA').save(os.path.join(out, 'word-' + name + '-dark.webp'), quality=92, method=4); return c.size
print('word', word(full, 'pranimedix'))
for n, f in {'livestock': 'LivestockMedix.png', 'pet': 'PetMedix.png', 'fish': 'FishMedix.png'}.items():
    im = Image.open(os.path.join(src, f)).convert('RGBA'); al2 = np.array(im)[..., 3]
    m = al2 > 60
    cut = next((y for y in range(1540, 1760) if not m[y].any()), 1640)
    ys, xs = np.where(m[:cut]); s = max(np.ptp(xs), np.ptp(ys)) + 20; x, y = (xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2
    A = np.array(im); A[cut:] = 0; e = Image.fromarray(A, 'RGBA').crop((x - s // 2, y - s // 2, x + s // 2, y + s // 2)).resize((560, 560), Image.LANCZOS); e.save(os.path.join(out, 'app-' + n + '.webp'), quality=88, method=4); print(n, cut)
