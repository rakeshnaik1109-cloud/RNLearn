#!/usr/bin/env python3
"""Paste figure screenshots from smoke.js into contact sheets: sheet.py DIR WIDTH out.png slug [slug …]  (needs Pillow)"""
import glob, os, sys
from PIL import Image
d, width, out, slugs = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
im = [Image.open(f).convert('RGB') for s in slugs for f in sorted(glob.glob(os.path.join(d, f'{width}-{s}-*.png')))]
cols = 2 if int(width) > 800 else 4
rows = [im[i:i + cols] for i in range(0, len(im), cols)]
W = max(i.width for i in im) + 8
S = Image.new('RGB', (W * cols, sum(max(i.height for i in r) + 8 for r in rows)), (90, 90, 90))
y = 0
for r in rows:
    for k, i in enumerate(r):
        S.paste(i, (k * W, y))
    y += max(i.height for i in r) + 8
S.save(out)
