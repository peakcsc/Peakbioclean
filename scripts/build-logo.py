#!/usr/bin/env python3
"""Rebuilds the header/footer logo PNGs: biohazard icon + "Peak" over "Bio Clean" (title case).
Run from the repo root: python3 scripts/build-logo.py FONT_PATH
FONT_PATH: Outfit Bold (the font used for the existing wordmark)."""
import sys
from PIL import Image, ImageDraw, ImageFont

FONT = sys.argv[1]
S, W, H, ICON_W, TEXT_X, TEXT_MAX_W = 4, 520, 145, 184, 184, 330

def cap_box(size, ch):
    return ImageFont.truetype(FONT, size).getbbox(ch)

def size_for_cap(target, ch):
    lo, hi = 10, 2000
    while lo < hi:
        m = (lo + hi) // 2
        b = cap_box(m, ch)
        if b[3] - b[1] < target: lo = m + 1
        else: hi = m
    return lo

def build(variant, icon):
    c = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
    ib = icon.resize((ICON_W * S, H * S), Image.LANCZOS); c.paste(ib, (0, 0), ib)
    d = ImageDraw.Draw(c)
    ink = (255, 255, 255, 255) if variant == 'white' else (23, 23, 23, 255)
    red = (190, 4, 4, 255)
    # Largest "Bio Clean" that fits the text column; "Peak" cap height is 1.2x.
    bio_cap = 60
    while True:
        bf = ImageFont.truetype(FONT, size_for_cap(bio_cap * S, 'B'))
        bb = bf.getbbox('Bio Clean')
        if bb[2] - bb[0] <= TEXT_MAX_W * S or bio_cap < 20: break
        bio_cap -= 1
    peak_cap = min(int(bio_cap * 1.2), 62)
    pf = ImageFont.truetype(FONT, size_for_cap(peak_cap * S, 'P'))
    pb = pf.getbbox('Peak'); pcap = pf.getbbox('P'); bcap = bf.getbbox('B')
    gap = 9 * S
    block = peak_cap * S + gap + bio_cap * S
    top = (H * S - block) // 2
    bio_w = bb[2] - bb[0]; peak_w = pb[2] - pb[0]
    d.text((TEXT_X * S + (bio_w - peak_w) // 2 - pb[0], top - pcap[1]), 'Peak', font=pf, fill=ink)
    d.text((TEXT_X * S - bb[0], top + peak_cap * S + gap - bcap[1]), 'Bio Clean', font=bf, fill=red)
    c.resize((W, H), Image.LANCZOS).save(f'assets/logo/logo-{variant}-2.png', optimize=True)
    print(variant, 'bio cap', bio_cap, 'peak cap', peak_cap)

for v in ('color', 'white'):
    icon = Image.open(f'assets/logo/logo-{v}-2.png').convert('RGBA').crop((0, 0, ICON_W, H))
    build(v, icon)

# Social share image (1200x630): white-variant logo centred on the brand blue.
og = Image.open('og-image.png').convert('RGB')
bg = og.getpixel((20, 20))
canvas = Image.new('RGB', og.size, bg)
logo = Image.open('assets/logo/logo-white-2.png').convert('RGBA')
lw = 880; logo = logo.resize((lw, int(logo.height * lw / logo.width)), Image.LANCZOS)
canvas.paste(logo, ((og.width - lw) // 2, (og.height - logo.height) // 2), logo)
canvas.save('og-image.png', optimize=True)
print('og-image', og.size, bg)
