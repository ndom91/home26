# /// script
# requires-python = ">=3.12,<3.14"
# dependencies = ["numba==0.62.1", "numpy==2.3.4", "pillow==12.0.0", "scipy==1.16.3"]
# ///
"""Draw blog covers: gritty, lit 3D forms in the site's plum and rose.

    uv run scripts/covers/render.py <slug> [<slug> ...]   # or --all
    uv run scripts/covers/render.py --out /tmp/drafts <slug>

Writes cover.png (light theme) and cover.dark.png into content/blog/<slug>/, or
<slug>.png and <slug>.dark.png into --out. Scenes live in scenes.py. Keep the
subject within y 190-1010, because the social card crops to 1.91:1.
"""
import argparse
import sys
from pathlib import Path

sys.dont_write_bytecode = True

import numba as nb
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.special import ndtr

from scenes import COVERS

W, H = 1600, 1200
BLOG = Path(__file__).resolve().parents[2] / 'content/blog'

# Paper to deepest tone. On light paper the shadows are inked, on dark paper the light is.
RAMPS = {
    '': ('#e9dde3', '#dba9bc', '#b85d7f', '#4a2038'),
    '.dark': ('#1a1218', '#6a3450', '#c56a8c', '#f0dbe3'),
}


def to_linear(color):
    c = np.array([int(color[i : i + 2], 16) / 255 for i in (1, 3, 5)])
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def to_srgb(a):
    a = np.clip(a, 0, 1)
    return np.where(a <= 0.0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - 0.055)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def tracer(scene):
    """Compile a renderer for one scene: per pixel, whether it hit and how bright it is."""

    @nb.njit(fastmath=True, inline='always')
    def normal(x, y, z):
        h = 0.5
        nx = scene(x + h, y, z)[0] - scene(x - h, y, z)[0]
        ny = scene(x, y + h, z)[0] - scene(x, y - h, z)[0]
        nz = scene(x, y, z + h)[0] - scene(x, y, z - h)[0]
        k = 1 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-12)
        return nx * k, ny * k, nz * k

    @nb.njit(fastmath=True, inline='always')
    def unshadowed(x, y, z, light):
        """1 in full light, 0 in full shadow, soft in between."""
        lit, s = 1.0, 6.0
        for _ in range(80):
            d = scene(x + light[0] * s, y + light[1] * s, z + light[2] * s)[0]
            lit = min(lit, 9 * d / s)
            s += max(d * 0.9, 3.0)
            if lit < 0.01 or s > 1500:
                break
        return max(lit, 0.0)

    @nb.njit(parallel=True, fastmath=True)
    def trace(view, light, zoom, shift):
        out = np.zeros((H, W, 2))
        right, up, back = view[:, 0], view[:, 1], view[:, 2]
        for j in nb.prange(H):
            for i in range(W):
                a, b = (i + 0.5 - W / 2) * zoom, -(j + 0.5 + shift - H / 2) * zoom
                ox = right[0] * a + up[0] * b + back[0] * 1100
                oy = right[1] * a + up[1] * b + back[1] * 1100
                oz = right[2] * a + up[2] * b + back[2] * 1100

                t, albedo = 0.0, 1.0
                for _ in range(200):
                    d, albedo = scene(ox - back[0] * t, oy - back[1] * t, oz - back[2] * t)
                    if d < 0.15 or t > 2400:
                        break
                    t += d * 0.9
                if t > 2400:
                    continue

                x, y, z = ox - back[0] * t, oy - back[1] * t, oz - back[2] * t
                nx, ny, nz = normal(x, y, z)
                diffuse = max(nx * light[0] + ny * light[1] + nz * light[2], 0.0)
                diffuse *= unshadowed(x + nx * 2, y + ny * 2, z + nz * 2, light)
                rim = (1 - nx * back[0] - ny * back[1] - nz * back[2]) ** 3
                out[j, i, 0] = 1
                out[j, i, 1] = (diffuse * 0.92 + 0.07) * albedo + 0.16 * rim
        return out

    return trace


def rotation(yaw, pitch):
    a, b = np.deg2rad(yaw), np.deg2rad(pitch)
    around_y = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    around_x = np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]])
    return around_y @ around_x


def background_globe(cx, cy, r):
    """Shading and mask of the faint sphere that echoes the homepage globe."""
    y, x = np.mgrid[0:H, 0:W] + 0.5
    u, v = (x - cx) / r, (y - cy) / r
    z = np.sqrt(np.clip(1 - u * u - v * v, 0, 1))
    return np.where(z > 0, np.clip(-0.55 * u - 0.68 * v + 0.35 * z, 0, 1), 0), z > 0


def grain(size, seed):
    n = gaussian_filter(np.random.default_rng(seed).normal(size=(H, W)), size)
    return n / n.std()


def draw(slug):
    """Return {suffix: image} for the light and dark theme."""
    cover = COVERS[slug]
    view = rotation(cover.yaw, cover.pitch)
    light = view @ np.array([cover.light_x, 0.68, cover.light_z])
    img = tracer(cover.scene)(view, light / np.linalg.norm(light), cover.zoom, cover.shift)

    y, x = np.mgrid[0:H, 0:W]
    fade = 1 + cover.falloff * (0.45 - 1.1 * smooth(0.15, 1.05, x / W * 0.62 + y / H * 0.5))
    hit, tone = img[..., 0] > 0, np.clip(img[..., 1] * fade, 0, 1) ** 0.8
    globe, on = background_globe(*cover.globe)
    levels = {
        '': np.where(hit, 1 - 0.86 * tone, np.where(on, 0.03 + 0.16 * (1 - globe) ** 1.6, 0)),
        '.dark': np.where(hit, 0.16 + 0.84 * tone, np.where(on, 0.03 + 0.17 * globe**1.3, 0)),
    }

    # The same speckle in both themes, so the pair reads as one print.
    speckle = ndtr(grain(0.75, sum(map(ord, slug))))
    images = {}
    for suffix, level in levels.items():
        ramp = np.array([to_linear(c) for c in RAMPS[suffix]])
        f = np.clip(level, 0, 1) * 3
        step = np.minimum(np.floor(f), 2)
        k = step + np.clip((f - step - speckle) / 0.16 + 0.5, 0, 1)
        i = np.minimum(k.astype(int), 2)
        color = to_srgb(ramp[i] + (ramp[i + 1] - ramp[i]) * (k - i)[..., None])
        color = color + grain(0.6, 1)[..., None] * 0.006
        image = Image.fromarray((np.clip(color, 0, 1) * 255 + 0.5).astype('uint8'))
        # Grain makes full-color PNGs huge. 128 colors looks the same at under half the size.
        images[suffix] = image.quantize(
            128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE
        )
    return images


def main():
    parser = argparse.ArgumentParser(description='Draw blog covers.')
    parser.add_argument('slugs', nargs='*', metavar='slug')
    parser.add_argument('--all', action='store_true', help='draw every cover')
    parser.add_argument('--out', type=Path, help='write drafts here instead of content/blog')
    args = parser.parse_args()

    slugs = list(COVERS) if args.all else args.slugs
    if not slugs:
        parser.error('name at least one slug, or pass --all')
    if unknown := [s for s in slugs if s not in COVERS]:
        parser.error(f'no scene for: {", ".join(unknown)}')

    if args.out:
        args.out.mkdir(parents=True, exist_ok=True)
    for slug in slugs:
        base = args.out / slug if args.out else BLOG / slug / 'cover'
        for suffix, image in draw(slug).items():
            image.save(f'{base}{suffix}.png', optimize=True)


if __name__ == '__main__':
    main()
