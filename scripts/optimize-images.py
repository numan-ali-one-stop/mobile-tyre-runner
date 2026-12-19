"""Make the responsive AVIF/WebP copies of the site photos (and optionally recompress the JPEGs).

Usage (from the repo root; needs Python 3 with Pillow >= 11.2, which has AVIF and WebP built in):

    pip install --user "pillow>=11.2"
    python scripts/optimize-images.py            # writes images/<name>-<width>.avif / .webp
    python scripts/optimize-images.py --jpeg     # ALSO recompresses images/<name>.jpg in place (see below)

For every images/*.jpg it writes one AVIF and one WebP per width: 400, 800 (only when narrower than the
original) and the original width. Nothing is ever upscaled. _build/generate.js uses the same rule
(respWidths) to build the <picture> srcsets and stops with an error if a file is missing, so after adding or
replacing a photo: put the JPEG in images/, add its real size to IMG in _build/generate.js, run this script,
then run node _build/generate.js.

--jpeg recompresses the JPEG fallbacks at quality 78 (progressive, metadata stripped, same pixel size) and only
keeps the result when it is at least 10% smaller. Only use it on a NEW original photo: running it again on a
JPEG that was already recompressed just loses quality for little gain. (Dec 2026: the site's JPEGs were tried at
quality 78 and saved under 3%, so they were left untouched.)

Quality settings (AVIF 50, WebP 72) were checked by eye against the JPEGs at 100% zoom: no visible difference.
"""
import io
import os
import sys

from PIL import Image, ImageCms, ImageOps, features

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMAGES = os.path.join(ROOT, 'images')
WIDTHS = (400, 800)
AVIF_QUALITY = 50
WEBP_QUALITY = 72
JPEG_QUALITY = 78


def resp_widths(w):
    return [x for x in WIDTHS if x < w] + [w]


def load_srgb(path):
    im = Image.open(path)
    im = ImageOps.exif_transpose(im)  # bake in any EXIF rotation before metadata is dropped
    icc = im.info.get('icc_profile')
    if icc:
        src = ImageCms.ImageCmsProfile(io.BytesIO(icc))
        if 'srgb' not in ImageCms.getProfileDescription(src).lower():
            im = ImageCms.profileToProfile(im, src, ImageCms.createProfile('sRGB'), outputMode='RGB')
    return im.convert('RGB')


def main():
    if not (features.check('avif') and features.check('webp')):
        sys.exit('This Pillow build lacks AVIF or WebP support; install pillow>=11.2.')
    do_jpeg = '--jpeg' in sys.argv
    for name in sorted(os.listdir(IMAGES)):
        if not name.lower().endswith('.jpg'):
            continue
        path = os.path.join(IMAGES, name)
        base = name[:-4]
        im = load_srgb(path)
        w, h = im.size
        for rw in resp_widths(w):
            out = im if rw == w else im.resize((rw, round(h * rw / w)), Image.LANCZOS)
            out.save(os.path.join(IMAGES, f'{base}-{rw}.avif'), 'AVIF', quality=AVIF_QUALITY, speed=4)
            out.save(os.path.join(IMAGES, f'{base}-{rw}.webp'), 'WEBP', quality=WEBP_QUALITY, method=6)
        line = f'{name}: {w}x{h} -> {", ".join(str(x) for x in resp_widths(w))} (avif + webp)'
        if do_jpeg:
            before = os.path.getsize(path)
            buf = io.BytesIO()
            im.save(buf, 'JPEG', quality=JPEG_QUALITY, optimize=True, progressive=True, subsampling='4:2:0')
            if buf.tell() <= before * 0.9:
                with open(path, 'wb') as f:
                    f.write(buf.getvalue())
                line += f'; jpeg {before} -> {buf.tell()} bytes'
            else:
                line += f'; jpeg kept ({before} bytes, saving under 10%)'
        print(line)


if __name__ == '__main__':
    main()
