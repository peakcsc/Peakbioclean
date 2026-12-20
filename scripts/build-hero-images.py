#!/usr/bin/env python3
"""Builds the homepage hero slideshow images (desktop 16:9 + mobile portrait crops) and fixes the
orientation of the sideways equipment photos. Run from the repo root: python3 scripts/build-hero-images.py
Requires Pillow. Outputs to assets/photos/hero/ and refreshes affected thumbnails."""
import os
from PIL import Image, ImageOps, ImageDraw, ImageFilter

P = 'assets/photos/'
OUT = P + 'hero/'
os.makedirs(OUT, exist_ok=True)

def load(rel):
    return ImageOps.exif_transpose(Image.open(P + rel)).convert('RGB')

# 1) Fix sideways equipment photos in place (idempotent: only rotates portrait-oriented originals).
for rel in ['equipment/kit-flatlay-1.webp', 'equipment/kit-flatlay-2.webp']:
    im = load(rel)
    if im.height > im.width:
        im.rotate(90, expand=True).save(P + rel, 'WEBP', quality=88, method=6)
        print('rotated', rel)
    t = P + 'thumbs/' + rel
    ImageOps.fit(load(rel), (640, 480), Image.LANCZOS).save(t, 'WEBP', quality=74, method=6)

def crop_to(im, aspect, cx=0.5, cy=0.5):
    w, h = im.size
    if w / h > aspect:
        nw = int(h * aspect); x = int((w - nw) * cx); return im.crop((x, 0, x + nw, h))
    nh = int(w / aspect); y = int((h - nh) * cy); return im.crop((0, y, w, y + nh))

def save_set(name, desktop, mobile):
    for w, q in [(1920, 60), (1280, 62)]:
        desktop.resize((w, int(w * 9 / 16)), Image.LANCZOS).save(f'{OUT}{name}-d{w}.webp', 'WEBP', quality=q, method=6)
    for w, q in [(1080, 58), (640, 62)]:
        mobile.resize((w, int(w * 1.45)), Image.LANCZOS).save(f'{OUT}{name}-m{w}.webp', 'WEBP', quality=q, method=6)

D, M = 16 / 9, 1 / 1.45

kit = load('equipment/kit-flatlay-1.webp')                     # now landscape
save_set('equipment', crop_to(kit, D, cy=0.55), crop_to(kit, M, cx=0.5))

kit2 = load('equipment/kit-flatlay-2.webp')                    # now landscape
save_set('equipment2', crop_to(kit2, D, cy=0.55), crop_to(kit2, M, cx=0.5))

van = load('equipment/service-van-interior.webp')
save_set('van', crop_to(van, D, cy=0.5), crop_to(van, M, cy=0.6))

# Owner portrait: on desktop, extend the studio background so the subject sits on the right,
# leaving the left side clear for the headline.
por = load('technician-portrait-blue.jpg')
canvas = Image.new('RGB', (1920, 1080))
bg = por.crop((0, 0, 60, int(por.height * 0.6))).resize((1, 1), Image.LANCZOS).getpixel((0, 0))
canvas.paste(bg, (0, 0, 1920, 1080))
ph = por.resize((int(por.width * 1080 / por.height), 1080), Image.LANCZOS)
mask = Image.new('L', ph.size, 255)
d = ImageDraw.Draw(mask)
for x in range(160):
    d.line([(x, 0), (x, ph.height)], fill=int(255 * x / 160))
canvas.paste(ph, (1920 - ph.width - 140, 0), mask)
save_set('owner', canvas, crop_to(por, M, cy=0.35))

hoard = load('hoarding/property-b-7.webp')
save_set('hoarding', crop_to(hoard, D, cy=0.45), crop_to(hoard, M, cy=0.5))

for f in sorted(os.listdir(OUT)):
    print(f, os.path.getsize(OUT + f) // 1024, 'KB')
