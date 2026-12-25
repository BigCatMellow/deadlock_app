"""Rebuild art/items.webp from the full site's shop pictures (needs Pillow and numpy).

Run: python3 tools/item_icons.py <deadlock repo>/docs/wiki/art/game/shop-items
About a third of the game's shop pictures come out of its files still packed (YCoCg-DXT5): brightness sits in the
alpha channel and colour in red and green, so shown as they are they look dark, orange and blocky. This unpacks them.
Items with no picture in that folder keep the one already on the sheet.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

CELL, COLUMNS, ROWS = 200, 12, 15
APP = Path(__file__).resolve().parent.parent
SHEET = APP / 'art/items.webp'


def unpack(picture):
    """The real colours of a packed picture, or None when it is an ordinary one."""
    red, green, blue, alpha = np.moveaxis(np.asarray(picture.convert('RGBA')).astype(float), -1, 0)
    if blue.max() > 24 or alpha.min() == 255:
        return None
    scale = blue / 8 + 1
    orange, lime = (red - 128) / scale, (green - 128) / scale
    colours = np.stack([alpha + orange - lime, alpha + lime, alpha - orange - lime], -1)
    return Image.fromarray(np.clip(colours, 0, 255).round().astype('uint8'))


def main():
    source = Path(sys.argv[1])
    text = (APP / 'data/data.js').read_text()
    items = json.loads(text[text.index('{') : text.rindex('}') + 1])['items']
    size = (COLUMNS * CELL, ROWS * CELL)
    sheet = Image.open(SHEET).convert('RGB').resize(size, Image.LANCZOS)
    fixed = kept = 0
    for i, item in enumerate(items):
        file = source / f"{item['id']}.png"
        if not file.exists():
            kept += 1
            continue
        picture = Image.open(file)
        plain = unpack(picture)
        fixed += plain is not None
        if plain is None:
            picture = picture.convert('RGBA')
            plain = Image.new('RGBA', picture.size, '#171512')
            plain.alpha_composite(picture)
        plain = plain.convert('RGB').resize((CELL, CELL), Image.LANCZOS)
        sheet.paste(plain, (i % COLUMNS * CELL, i // COLUMNS * CELL))
    sheet.save(SHEET, quality=88, method=6)
    print(f'{len(items)} items, {fixed} unpacked, {kept} kept from the old sheet')


main()
