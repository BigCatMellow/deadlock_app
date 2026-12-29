"""Rebuild art/banners/<hero>.webp, the wide pictures on the Heroes page, and art/faces/<hero>.webp,
the same close-up without its scene, for the banner you point at (needs Pillow).

Run: python3 tools/hero_banners.py <deadlock repo>
Each one is the hero's scene with a close-up of their head on the right, like the full site's hero picker.
Where each head is comes from HEADS in the full site's src/features/hero-intro.js.
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image

APP = Path(__file__).resolve().parent.parent
SCALE = 2
WIDTH, HEIGHT = 314 * SCALE, 116 * SCALE  # the widest and tallest a banner gets on the page
ROW = 90 * SCALE  # row height on a 1080x1920 monitor: a head is 78% of it across
CLOSEUP = int(ROW * 2.1)


def banner(art, hero, head):
    x, y, across = head
    scene = Image.open(art / f'hero-intros/{hero}/intro-background.webp').convert('RGBA')
    zoom = max(WIDTH / scene.width, HEIGHT / scene.height)
    scene = scene.resize((round(scene.width * zoom), round(scene.height * zoom)), Image.LANCZOS)
    left, top = (scene.width - WIDTH) // 2, int((scene.height - HEIGHT) * 0.35)
    scene = scene.crop((left, top, left + WIDTH, top + HEIGHT))

    folder = art / f'hero-renders/{hero}'
    cutout = folder / 'cutout.webp'
    figure = Image.open(cutout if cutout.exists() else folder / 'render.webp').convert('RGBA')
    size = round(ROW * 78 / across)
    figure = figure.resize((size, round(figure.height * size / figure.width)), Image.LANCZOS)
    layer = Image.new('RGBA', (WIDTH, HEIGHT))
    layer.paste(figure, (round(WIDTH - CLOSEUP * 0.45 - figure.width * x / 100), round(HEIGHT / 2 - figure.height * y / 100)))

    # Fade the close-up in from the left so it never ends in a hard edge behind the name.
    start, fade = WIDTH - CLOSEUP, CLOSEUP * 0.3
    row = Image.new('L', (WIDTH, 1))
    row.putdata([round(255 * min(1, max(0, (i - start) / fade))) for i in range(WIDTH)])
    clear = Image.new('RGBA', layer.size)
    face = Image.composite(layer, clear, row.resize(layer.size))
    scene.alpha_composite(face)
    # Scenes are see-through in places; without a ground those turn black with ragged edges.
    ground = Image.new('RGBA', scene.size, '#222222')
    ground.alpha_composite(scene)
    return ground.convert('RGB'), face


def main():
    site = Path(sys.argv[1])
    code = (site / 'src/features/hero-intro.js').read_text()
    heads = {k: json.loads(v) for k, v in re.findall(r'(\w+): (\[[\d., ]+\])', re.search(r'const HEADS = \{(.*?)\};', code, re.S)[1])}
    text = (APP / 'data/data.js').read_text()
    heroes = json.loads(text[text.index('{') : text.rindex('}') + 1])['heroes']
    out = APP / 'art/banners'
    faces = APP / 'art/faces'
    out.mkdir(exist_ok=True)
    faces.mkdir(exist_ok=True)
    for hero in (h['id'] for h in heroes):
        picture, face = banner(site / 'docs/wiki/art', hero, heads[re.sub('[^a-z0-9]', '', hero)])
        picture.save(out / f'{hero}.webp', quality=86, method=6)
        face.save(faces / f'{hero}.webp', quality=84, method=6)
    print(len(heroes), 'banners')


if __name__ == '__main__':
    main()
