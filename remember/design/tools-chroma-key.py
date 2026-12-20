import sys, numpy as np
from PIL import Image
src, dst, mode, size = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
im = Image.open(src).convert('RGB')
a = np.asarray(im).astype(np.float32) / 255.0
R, G, B = a[..., 0], a[..., 1], a[..., 2]
if mode == 'green':
    # sample key color from corners
    k = np.concatenate([a[:40, :40].reshape(-1, 3), a[-40:, -40:].reshape(-1, 3)]).mean(0)
    import os
    f = float(os.environ.get('FG', '-0.12'))
    raw = G - np.maximum(R, B)
    kspill = max(k[1] - max(k[0], k[2]), 1e-3)
    alpha = np.clip(1 - (raw - f) / (kspill - f), 0, 1)
    alpha = np.clip((alpha - 0.04) / 0.9, 0, 1)
    al = np.maximum(alpha, 1e-3)[..., None]
    rgb = (a - (1 - alpha)[..., None] * k) / al
    rgb = np.clip(rgb, 0, 1)
    # despill residual green
    rgb[..., 1] = np.minimum(rgb[..., 1], (rgb[..., 0] + rgb[..., 2]) / 2 + 0.04)
    # residual greenish semi-transparent haze: fade it further
    gx = np.clip(G - np.maximum(R, B), 0, 1) / kspill
    alpha = alpha * np.clip(1 - gx * 1.4, 0, 1) ** 0.6
else:  # black -> unpremultiply
    alpha = np.clip(a.max(-1), 0, 1)
    alpha = np.clip((alpha - 0.03) / 0.97, 0, 1)
    rgb = np.clip(a / np.maximum(a.max(-1), 1e-3)[..., None], 0, 1)
out = np.dstack([rgb, alpha]) * 255
img = Image.fromarray(out.astype(np.uint8), 'RGBA')
bbox = img.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
if bbox and mode != 'keepframe':
    x0, y0, x1, y1 = bbox; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; h = max(x1 - x0, y1 - y0) / 2 + 8
    if sys.argv[5:] and sys.argv[5] == 'square':
        img = img.crop((int(cx - h), int(cy - h), int(cx + h), int(cy + h)))
    else:
        img = img.crop((max(x0 - 8, 0), max(y0 - 8, 0), min(x1 + 8, img.width), min(y1 + 8, img.height)))
img.thumbnail((size, size), Image.LANCZOS)
img.save(dst, 'WEBP', quality=82, method=6)
print(dst, img.size)
